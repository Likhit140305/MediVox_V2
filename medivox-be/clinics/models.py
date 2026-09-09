from __future__ import annotations

from datetime import timedelta

from django.db import models
from django.utils import timezone

from common.models import TrackedModel


def default_trial_ends_at():
	return timezone.now() + timedelta(days=14)


class Clinic(TrackedModel):
	class SubscriptionStatus(models.TextChoices):
		TRIAL = "trial", "Trial"
		ACTIVE = "active", "Active"
		PAST_DUE = "past_due", "Past Due"
		CANCELED = "canceled", "Canceled"

	class ClinicType(models.TextChoices):
		SINGLE_DOCTOR = "single_doctor", "Single Doctor"
		MULTI_DOCTOR = "multi_doctor", "Multi Doctor"

	name = models.CharField(max_length=255, unique=True)
	address = models.TextField(blank=True)
	clinic_type = models.CharField(
		max_length=32, 
		choices=ClinicType.choices, 
		default=ClinicType.MULTI_DOCTOR
	)
	subscription_status = models.CharField(
		max_length=32,
		choices=SubscriptionStatus.choices,
		default=SubscriptionStatus.TRIAL,
	)
	trial_ends_at = models.DateTimeField(default=default_trial_ends_at)

	def __str__(self) -> str:
		return self.name


class ClinicConfiguration(TrackedModel):
	clinic = models.OneToOneField(Clinic, on_delete=models.CASCADE, related_name="configuration")
	
	# AI Settings
	ai_enabled = models.BooleanField(default=True)
	ai_default_language = models.CharField(max_length=32, default="en")
	ai_voice_enabled = models.BooleanField(default=True)
	ai_transcription_enabled = models.BooleanField(default=True)
	
	# Clinic Settings
	default_consultation_minutes = models.PositiveSmallIntegerField(default=15)
	timezone = models.CharField(max_length=64, default="UTC")
	working_hours_start = models.TimeField(default="09:00")
	working_hours_end = models.TimeField(default="17:00")
	
	# Notification Settings
	sms_enabled = models.BooleanField(default=True)
	email_enabled = models.BooleanField(default=True)
	whatsapp_enabled = models.BooleanField(default=False)
	
	# Queue Settings
	auto_generate_tokens = models.BooleanField(default=True)
	token_prefix = models.CharField(max_length=10, default="")
	
	class Meta:
		verbose_name = "Clinic Configuration"
		verbose_name_plural = "Clinic Configurations"

	def __str__(self) -> str:
		return f"{self.clinic.name} Configuration"
