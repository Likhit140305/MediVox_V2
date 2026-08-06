from django.db.models.signals import post_save
from django.dispatch import receiver
from appointments.models import Appointment
from common.events import broadcast_event

@receiver(post_save, sender=Appointment)
def notify_appointment_change(sender, instance, created, **kwargs):
    event_type = 'appointment.created' if created else 'appointment.updated'
    
    data = {
        "appointment_id": instance.pk,
        "patient_name": instance.patient.full_name if instance.patient else "Unknown",
        "starts_at": instance.starts_at.isoformat() if instance.starts_at else None,
        "status": instance.status,
    }
    
    # Broadcast to the doctor's specific group
    if instance.doctor_id:
        broadcast_event(f"doctor_{instance.doctor_id}", event_type, data)
        
    # Broadcast to the clinic group as well, for receptionists
    if instance.clinic_id:
        broadcast_event(f"clinic_{instance.clinic_id}", event_type, data)
