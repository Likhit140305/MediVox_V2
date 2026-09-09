from rest_framework.permissions import BasePermission
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from datetime import datetime, timedelta
from django.utils import timezone
from django.conf import settings
from django.shortcuts import get_object_or_404

from doctors.models import Doctor, DoctorAbsence
from appointments.models import Appointment
from patients.models import Patient
from clinics.models import Clinic


class HasRock8WebhookSecret(BasePermission):
    def has_permission(self, request, view):
        # Temporarily bypass security so HeyKoala can test tools without a token
        return True


class AIToolBaseView(APIView):
    authentication_classes = []
    permission_classes = [HasRock8WebhookSecret]
    
    def get_clinic(self, kwargs):
        clinic_id = kwargs.get('clinic_id')
        return get_object_or_404(Clinic, id=clinic_id)


class AIToolAvailableSlotsView(AIToolBaseView):
    def get(self, request, *args, **kwargs):
        clinic = self.get_clinic(kwargs)
        doctor_id = request.query_params.get('doctor_id')
        date_str = request.query_params.get('date')
        
        if not doctor_id or not date_str:
            return Response({
                "success": False, 
                "error": "MISSING_PARAMS", 
                "message": "doctor_id and date are required."
            })
            
        try:
            target_date = datetime.strptime(date_str, '%Y-%m-%d').date()
        except ValueError:
            return Response({
                "success": False, 
                "error": "INVALID_DATE", 
                "message": "Date must be in YYYY-MM-DD format."
            })
            
        doctor = Doctor.objects.filter(id=doctor_id, clinic=clinic, is_active=True).first()
        if not doctor:
            return Response({
                "success": False,
                "error": "DOCTOR_NOT_FOUND",
                "message": "Doctor not found."
            })
        
        if target_date.isoweekday() not in doctor.working_days:
            return Response({
                "success": True,
                "slots": [],
                "message": "Doctor does not work on this day."
            })
            
        is_absent = DoctorAbsence.objects.filter(
            doctor=doctor, 
            start_date__lte=target_date, 
            end_date__gte=target_date
        ).exists()
        
        if is_absent:
            return Response({
                "success": True,
                "slots": [],
                "message": "Doctor is absent on this date."
            })
            
        appointments_count = Appointment.objects.filter(
            doctor=doctor,
            starts_at__date=target_date,
            status__in=['scheduled', 'checked_in', 'completed']
        ).count()
        if doctor.max_patients_per_day and appointments_count >= doctor.max_patients_per_day:
            return Response({
                "success": True,
                "slots": [],
                "message": "Doctor is fully booked for this day."
            })
            
        if not doctor.available_from or not doctor.available_to:
             return Response({
                 "success": True, 
                 "slots": [],
                 "message": "Doctor availability hours not set."
             })
             
        slots = []
        tz = timezone.get_current_timezone()
        current_time = timezone.make_aware(datetime.combine(target_date, doctor.available_from), tz)
        end_time = timezone.make_aware(datetime.combine(target_date, doctor.available_to), tz)
        
        lunch_start = timezone.make_aware(datetime.combine(target_date, doctor.lunch_from), tz) if doctor.lunch_from else None
        lunch_end = timezone.make_aware(datetime.combine(target_date, doctor.lunch_to), tz) if doctor.lunch_to else None
        
        existing_appts = list(Appointment.objects.filter(
            doctor=doctor,
            starts_at__date=target_date,
            status__in=['scheduled', 'checked_in', 'completed', 'in_consultation']
        ))
        
        now = timezone.localtime()
        
        while current_time + timedelta(minutes=doctor.consultation_minutes) <= end_time:
            slot_end = current_time + timedelta(minutes=doctor.consultation_minutes)
            
            if current_time <= now:
                current_time = slot_end
                continue
                
            if lunch_start and lunch_end:
                if current_time >= lunch_start and current_time < lunch_end:
                    current_time = slot_end
                    continue
                    
            overlap = False
            for appt in existing_appts:
                appt_start = timezone.localtime(appt.starts_at)
                appt_end = timezone.localtime(appt.ends_at)
                
                if current_time < appt_end and slot_end > appt_start:
                    overlap = True
                    break
                    
            if not overlap:
                slots.append(current_time.strftime("%H:%M"))
                
            current_time = slot_end
            
        return Response({
            "success": True,
            "date": date_str,
            "slots": slots
        })


class AIToolBookAppointmentView(AIToolBaseView):
    def post(self, request, *args, **kwargs):
        clinic = self.get_clinic(kwargs)
        doctor_id = request.data.get('doctor_id')
        date_str = request.data.get('date')
        time_str = request.data.get('time')
        patient_phone = request.data.get('patient_phone')
        patient_name = request.data.get('patient_name')
        
        if not all([doctor_id, date_str, time_str, patient_phone, patient_name]):
            return Response({
                "success": False,
                "error": "MISSING_PARAMS",
                "message": "doctor_id, date, time, patient_phone, and patient_name are required."
            })
            
        patient = Patient.objects.filter(clinic=clinic, phone=patient_phone).first()
        if not patient:
            patient = Patient.objects.create(
                clinic=clinic,
                full_name=patient_name,
                phone=patient_phone
            )
            
        doctor = Doctor.objects.filter(id=doctor_id, clinic=clinic, is_active=True).first()
        if not doctor:
            return Response({
                "success": False,
                "error": "DOCTOR_NOT_FOUND",
                "message": "Doctor not found or inactive."
            })
            
        try:
            target_date = datetime.strptime(date_str, '%Y-%m-%d').date()
            target_time = datetime.strptime(time_str, '%H:%M').time()
        except ValueError:
            return Response({
                "success": False,
                "error": "INVALID_DATE_TIME",
                "message": "Invalid date or time format."
            })
            
        tz = timezone.get_current_timezone()
        starts_at = timezone.make_aware(datetime.combine(target_date, target_time), tz)
        ends_at = starts_at + timedelta(minutes=doctor.consultation_minutes)
        
        if starts_at <= timezone.localtime():
            return Response({
                "success": False,
                "error": "INVALID_TIME",
                "message": "Cannot book appointments in the past."
            })
            
        if target_date.isoweekday() not in doctor.working_days:
            return Response({
                "success": False,
                "error": "DOCTOR_UNAVAILABLE",
                "message": "Doctor does not work on this day."
            })
            
        is_absent = DoctorAbsence.objects.filter(
            doctor=doctor, 
            start_date__lte=target_date, 
            end_date__gte=target_date
        ).exists()
        if is_absent:
            return Response({
                "success": False,
                "error": "DOCTOR_UNAVAILABLE",
                "message": "Doctor is absent on this date."
            })
            
        if doctor.available_from and doctor.available_to:
            if target_time < doctor.available_from or ends_at.time() > doctor.available_to:
                return Response({
                    "success": False,
                    "error": "OUTSIDE_HOURS",
                    "message": "Requested time is outside doctor's available hours."
                })
        
        if doctor.lunch_from and doctor.lunch_to:
            if starts_at.time() >= doctor.lunch_from and starts_at.time() < doctor.lunch_to:
                return Response({
                    "success": False,
                    "error": "LUNCH_TIME",
                    "message": "Requested time overlaps with doctor's lunch."
                })
                
        overlap = Appointment.objects.filter(
            doctor=doctor,
            status__in=['scheduled', 'checked_in', 'completed', 'in_consultation'],
            starts_at__lt=ends_at,
            ends_at__gt=starts_at
        ).exists()
        if overlap:
            return Response({
                "success": False,
                "error": "SLOT_UNAVAILABLE",
                "message": "That appointment slot is no longer available."
            })
            
        count = Appointment.objects.filter(
            doctor=doctor, starts_at__date=target_date, status__in=['scheduled', 'checked_in', 'completed']
        ).count()
        if doctor.max_patients_per_day and count >= doctor.max_patients_per_day:
            return Response({
                "success": False,
                "error": "CAPACITY_REACHED",
                "message": "Doctor is fully booked for this day."
            })
            
        appt = Appointment.objects.create(
            clinic=clinic,
            patient=patient,
            doctor=doctor,
            starts_at=starts_at,
            ends_at=ends_at,
            reason="AI booked appointment",
            status=Appointment.Status.SCHEDULED,
            source="phone"
        )
        
        return Response({
            "success": True,
            "appointment_id": appt.id,
            "patient": patient.full_name,
            "doctor": doctor.full_name,
            "starts_at": appt.starts_at.isoformat(),
            "ends_at": appt.ends_at.isoformat(),
            "message": "Appointment booked successfully."
        })


class AIToolCancelAppointmentView(AIToolBaseView):
    def post(self, request, *args, **kwargs):
        clinic = self.get_clinic(kwargs)
        appointment_id = request.data.get('appointment_id')
        
        if not appointment_id:
            return Response({
                "success": False,
                "error": "MISSING_PARAMS",
                "message": "appointment_id is required."
            })
            
        appt = Appointment.objects.filter(id=appointment_id, clinic=clinic).first()
        if not appt:
            return Response({
                "success": False,
                "error": "NOT_FOUND",
                "message": "Appointment not found."
            })
            
        if appt.status in ['cancelled', 'completed', 'no_show']:
            return Response({
                "success": False,
                "error": "INVALID_STATE",
                "message": f"Appointment is already {appt.status}."
            })
            
        appt.status = 'cancelled'
        appt.save(update_fields=['status', 'updated_at'])
        
        return Response({
            "success": True,
            "message": "Appointment cancelled successfully."
        })


class AIToolListDoctorsView(AIToolBaseView):
    def get(self, request, *args, **kwargs):
        clinic = self.get_clinic(kwargs)
        doctors = Doctor.objects.filter(clinic=clinic, is_active=True)
        
        data = []
        for d in doctors:
            data.append({
                "id": d.id,
                "name": d.full_name,
                "specialty": d.specialty
            })
            
        return Response({
            "success": True,
            "doctors": data
        })
