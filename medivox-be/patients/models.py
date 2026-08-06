from django.db import models

from common.models import ClinicScopedModel


class Patient(ClinicScopedModel):
    class Gender(models.TextChoices): MALE="male", "Male"; FEMALE="female", "Female"; OTHER="other", "Other"; UNSPECIFIED="unspecified", "Unspecified"
    full_name = models.CharField(max_length=255)
    date_of_birth = models.DateField(null=True, blank=True)
    gender = models.CharField(max_length=16, choices=Gender.choices, default=Gender.UNSPECIFIED)
    phone = models.CharField(max_length=32, db_index=True)
    email = models.EmailField(blank=True)
    preferred_language = models.CharField(max_length=32, default="en")
    abha_number = models.CharField(max_length=32, blank=True)
    notes = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    class Meta:
        ordering = ["full_name", "id"]
        constraints = [models.UniqueConstraint(fields=["clinic", "phone"], name="uniq_patient_phone_per_clinic")]
        indexes = [models.Index(fields=["clinic", "full_name"])]

class MessageLog(ClinicScopedModel):
    class Method(models.TextChoices): SMS="sms", "SMS"; WHATSAPP="whatsapp", "WhatsApp"; EMAIL="email", "Email"
    patient = models.ForeignKey(Patient, on_delete=models.CASCADE, related_name="messages")
    method = models.CharField(max_length=20, choices=Method.choices, default=Method.SMS)
    message_text = models.TextField()
    is_sent = models.BooleanField(default=True)
    class Meta:
        ordering = ["-created_at"]
