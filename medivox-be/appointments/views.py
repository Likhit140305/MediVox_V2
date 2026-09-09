import django_filters
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters as rest_filters
from rest_framework.pagination import PageNumberPagination

from appointments.models import Appointment
from appointments.serializers import AppointmentSerializer
from common.api import ClinicScopedModelViewSet
from rest_framework.decorators import action
from rest_framework.response import Response


class AppointmentFilter(django_filters.FilterSet):
    status = django_filters.CharFilter(field_name="status", lookup_expr="exact")
    source = django_filters.CharFilter(field_name="source", lookup_expr="exact")
    starts_at_after = django_filters.DateTimeFilter(field_name="starts_at", lookup_expr="gte")
    starts_at_before = django_filters.DateTimeFilter(field_name="starts_at", lookup_expr="lte")
    ends_at_after = django_filters.DateTimeFilter(field_name="ends_at", lookup_expr="gte")
    ends_at_before = django_filters.DateTimeFilter(field_name="ends_at", lookup_expr="lte")
    patient = django_filters.NumberFilter(field_name="patient_id")
    doctor = django_filters.NumberFilter(field_name="doctor_id")

    class Meta:
        model = Appointment
        fields = ["status", "source", "patient", "doctor"]


class StandardResultsSetPagination(PageNumberPagination):
    page_size = 20
    page_size_query_param = 'page_size'
    max_page_size = 5000


class AppointmentViewSet(ClinicScopedModelViewSet):
    queryset = Appointment.objects.filter(is_active=True).select_related("patient", "doctor", "doctor__user")
    serializer_class = AppointmentSerializer
    filterset_class = AppointmentFilter
    search_fields = ["patient__full_name", "doctor__full_name", "reason"]
    ordering_fields = ["starts_at", "status", "created_at"]
    pagination_class = StandardResultsSetPagination
    filter_backends = [DjangoFilterBackend, rest_filters.SearchFilter, rest_filters.OrderingFilter]

    def get_queryset(self):
        queryset = super().get_queryset()
        # If the user is a doctor, restrict to their own appointments
        if self.request.user.role == 'doctor':
            doctor = getattr(self.request.user, 'doctor_profile', None)
            if not doctor:
                return queryset.none()
            return queryset.filter(doctor=doctor)
        return queryset

    @action(detail=True, methods=["post"])
    def check_in(self, request, pk=None):
        appointment = self.get_object()
        if appointment.status != 'scheduled':
            return Response({"detail": "Only scheduled appointments can be checked in."}, status=400)
        
        from queue_mgmt.models import QueueToken
        from datetime import date
        
        latest_token = QueueToken.objects.filter(
            clinic=appointment.clinic,
            doctor=appointment.doctor,
            service_date=date.today()
        ).order_by("-token_number").first()
        next_number = (latest_token.token_number + 1) if latest_token else 1
        
        token = QueueToken.objects.create(
            clinic=appointment.clinic,
            appointment=appointment,
            patient=appointment.patient,
            doctor=appointment.doctor,
            service_date=date.today(),
            token_number=next_number,
            status=QueueToken.Status.WAITING
        )
        
        appointment.status = 'checked_in'
        appointment.save(update_fields=['status', 'updated_at'])
        
        return Response({"detail": "Checked in successfully."})

    @action(detail=True, methods=["post"])
    def complete(self, request, pk=None):
        appointment = self.get_object()
        appointment.status = 'completed'
        appointment.save(update_fields=['status', 'updated_at'])
        
        notes = request.data.get('notes', '')
        if notes:
            from clinical.models import ClinicalEncounter
            ClinicalEncounter.objects.create(
                clinic=appointment.clinic,
                patient=appointment.patient,
                doctor=appointment.doctor,
                appointment=appointment,
                chief_complaint=notes,
                status=ClinicalEncounter.EncounterStatus.COMPLETED
            )
            
        return Response({"detail": "Appointment marked over and details saved."})

    @action(detail=False, methods=["post"], url_path="walkin/suggest")
    def suggest_walkin(self, request):
        doctor_id = request.data.get("doctor")
        starts_at_str = request.data.get("starts_at")
        duration_minutes = int(request.data.get("duration_minutes", 15))

        if not doctor_id or not starts_at_str:
            return Response({"error": "doctor and starts_at are required."}, status=400)

        from django.utils import timezone
        from doctors.models import Doctor
        from appointments.services import suggest_walkin_shifts

        doctor = Doctor.objects.filter(id=doctor_id, clinic=request.user.clinic).first()
        if not doctor:
            return Response({"error": "Doctor not found."}, status=404)

        starts_at = timezone.datetime.fromisoformat(starts_at_str)
        shifts = suggest_walkin_shifts(doctor, starts_at, duration_minutes)
        return Response({"shifts": shifts})

    @action(detail=False, methods=["post"], url_path="walkin/confirm")
    def confirm_walkin(self, request):
        doctor_id = request.data.get("doctor")
        patient_id = request.data.get("patient")
        starts_at_str = request.data.get("starts_at")
        duration_minutes = int(request.data.get("duration_minutes", 15))
        reason = request.data.get("reason", "")
        priority = request.data.get("priority", "normal")
        confirmed_shifts = request.data.get("confirmed_shifts", [])

        if not doctor_id or not patient_id or not starts_at_str:
            return Response({"error": "doctor, patient, and starts_at are required."}, status=400)

        from django.utils import timezone
        from doctors.models import Doctor
        from patients.models import Patient
        from appointments.services import execute_walkin_and_shifts
        from queue_mgmt.views import broadcast_queue_update

        doctor = Doctor.objects.filter(id=doctor_id, clinic=request.user.clinic).first()
        patient = Patient.objects.filter(id=patient_id, clinic=request.user.clinic).first()
        if not doctor or not patient:
            return Response({"error": "Doctor or Patient not found."}, status=404)

        starts_at = timezone.datetime.fromisoformat(starts_at_str)
        walkin, shifted_appts = execute_walkin_and_shifts(
            clinic=request.user.clinic,
            doctor=doctor,
            patient=patient,
            starts_at=starts_at,
            duration_minutes=duration_minutes,
            reason=reason,
            priority=priority,
            confirmed_shifts=confirmed_shifts
        )

        walkin_data = self.get_serializer(walkin).data
        broadcast_queue_update(doctor.id, "appointment.created", walkin_data)

        for appt in shifted_appts:
            appt_data = self.get_serializer(appt).data
            broadcast_queue_update(doctor.id, "appointment.shifted", appt_data)

        return Response({
            "walkin": walkin_data,
            "shifted_count": len(shifted_appts)
        })