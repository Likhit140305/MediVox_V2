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
    max_page_size = 100


class AppointmentViewSet(ClinicScopedModelViewSet):
    queryset = Appointment.objects.filter(is_active=True).select_related("patient", "doctor")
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