import django_filters
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters as rest_filters
from rest_framework.pagination import PageNumberPagination
from rest_framework.decorators import action
from rest_framework.response import Response
from django.utils import timezone

from common.api import ClinicScopedModelViewSet
from doctors.models import Doctor
from doctors.serializers import DoctorSerializer


class DoctorFilter(django_filters.FilterSet):
    specialty = django_filters.CharFilter(field_name="specialty", lookup_expr="icontains")
    is_active = django_filters.BooleanFilter(field_name="is_active")
    consultation_minutes = django_filters.NumberFilter(field_name="consultation_minutes")
    consultation_minutes_gte = django_filters.NumberFilter(field_name="consultation_minutes", lookup_expr="gte")
    consultation_minutes_lte = django_filters.NumberFilter(field_name="consultation_minutes", lookup_expr="lte")

    class Meta:
        model = Doctor
        fields = ["specialty", "is_active", "consultation_minutes"]


class StandardResultsSetPagination(PageNumberPagination):
    page_size = 20
    page_size_query_param = 'page_size'
    max_page_size = 100


class DoctorViewSet(ClinicScopedModelViewSet):
    queryset = Doctor.objects.filter(is_active=True).select_related("user")
    serializer_class = DoctorSerializer
    filterset_class = DoctorFilter
    search_fields = ["full_name", "specialty"]
    ordering_fields = ["full_name", "specialty", "created_at", "consultation_minutes"]
    pagination_class = StandardResultsSetPagination
    filter_backends = [DjangoFilterBackend, rest_filters.SearchFilter, rest_filters.OrderingFilter]

    def perform_update(self, serializer):
        user = self.request.user
        doctor = self.get_object()
        if user.role != "clinic_admin" and getattr(user, "doctor_profile", None) != doctor:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied("Only the doctor or clinic admin can edit availability settings.")
        super().perform_update(serializer)

    @action(detail=False, methods=["get"])
    def dashboard(self, request):
        doctor = getattr(request.user, "doctor_profile", None)
        if not doctor:
            doctor_id = request.query_params.get("doctor")
            if doctor_id:
                doctor = Doctor.objects.filter(id=doctor_id).first()
            if not doctor:
                doctor = Doctor.objects.filter(is_active=True).first()
        if not doctor:
            return Response({
                "metrics": {"today_total": 0, "completed": 0, "remaining": 0, "next_patient": None},
                "appointments": []
            })
        
        now = timezone.now()
        start_of_day = now.replace(hour=0, minute=0, second=0, microsecond=0)
        end_of_day = start_of_day + timezone.timedelta(days=1)

        from appointments.models import Appointment
        appointments = Appointment.objects.filter(
            doctor=doctor,
            starts_at__gte=start_of_day,
            starts_at__lt=end_of_day,
            is_active=True
        ).select_related("patient").order_by("starts_at")

        data = []
        completed_count = 0
        remaining_count = 0
        next_patient = None

        for appt in appointments:
            if appt.status in ["completed", "cancelled", "no_show"]:
                completed_count += 1
            else:
                remaining_count += 1

        from queue_mgmt.models import QueueToken
        next_token = QueueToken.objects.filter(
            doctor=doctor,
            service_date=now.date(),
            status__in=["waiting", "checked_in", "called", "in_consultation"]
        ).order_by('token_number').first()
        next_patient = next_token.patient.full_name if next_token else None

        for appt in appointments:
            patient = appt.patient
            age = None
            if patient.date_of_birth:
                age = int((now.date() - patient.date_of_birth).days / 365.25)
            
            last_visit = Appointment.objects.filter(
                patient=patient,
                starts_at__lt=start_of_day,
                status="completed"
            ).order_by("-starts_at").first()

            data.append({
                "id": appt.id,
                "patient_id": patient.id,
                "patient_name": patient.full_name,
                "age": age,
                "gender": patient.gender,
                "starts_at": appt.starts_at,
                "ends_at": appt.ends_at,
                "reason": appt.reason,
                "status": appt.status,
                "last_visit": last_visit.starts_at if last_visit else None,
            })
        
        metrics = {
            "today_total": len(appointments),
            "completed": completed_count,
            "remaining": remaining_count,
            "next_patient": next_patient
        }

        return Response({
            "metrics": metrics,
            "appointments": data
        })

    @action(detail=True, methods=["post"], url_path="mark-absent")
    def mark_absent(self, request, pk=None):
        doctor = self.get_object()
        user = request.user
        
        if user.role != "clinic_admin" and getattr(user, "doctor_profile", None) != doctor:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied("Only the doctor or clinic admin can mark leave / absence.")
            
        start_date = request.data.get("start_date")
        end_date = request.data.get("end_date") or start_date
        reason = request.data.get("reason", "")
        
        if not start_date:
            return Response({"error": "start_date is required."}, status=400)
            
        import datetime
        from django.utils.dateparse import parse_date
        s_date = parse_date(start_date)
        e_date = parse_date(end_date)
        
        if not s_date or not e_date:
            return Response({"error": "Invalid date format. Use YYYY-MM-DD."}, status=400)
            
        from doctors.models import DoctorAbsence
        absence = DoctorAbsence.objects.create(
            doctor=doctor,
            start_date=s_date,
            end_date=e_date,
            reason=reason,
            clinic=doctor.clinic
        )
        
        from appointments.models import Appointment
        from patients.models import MessageLog
        
        affected = Appointment.objects.filter(
            doctor=doctor,
            status__in=['scheduled', 'checked_in'],
            starts_at__date__gte=s_date,
            starts_at__date__lte=e_date
        )
        
        count = affected.count()
        messages_created = 0
        
        for appt in affected:
            appt.status = 'needs_reschedule'
            appt.save(update_fields=['status'])
            
            # Suggest a dummy alternative slot (e.g. 7 days from the appointment)
            suggested_slot = appt.starts_at + timezone.timedelta(days=7)
            if doctor.working_days:
                from django.utils import timezone as django_timezone
                local_slot = django_timezone.localtime(suggested_slot)
                while local_slot.isoweekday() not in doctor.working_days:
                    suggested_slot += timezone.timedelta(days=1)
                    local_slot = django_timezone.localtime(suggested_slot)
            
            time_str = suggested_slot.strftime("%b %d, %Y at %I:%M %p")
            
            msg_text = f"Dear {appt.patient.full_name}, Dr. {doctor.full_name} is unavailable on your scheduled date. We suggest rescheduling to {time_str}. Please reply or call the clinic to confirm this new slot."
            
            MessageLog.objects.create(
                patient=appt.patient,
                clinic=doctor.clinic,
                method="sms",
                message_text=msg_text,
                is_sent=True
            )
            messages_created += 1
            
        return Response({
            "message": "Absence marked successfully.",
            "affected_appointments": count,
            "messages_sent": messages_created
        })