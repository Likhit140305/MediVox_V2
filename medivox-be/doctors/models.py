from __future__ import annotations

from django.db import models

from common.models import ClinicScopedModel


class Doctor(ClinicScopedModel):
    user = models.OneToOneField(
        "accounts.User",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="doctor_profile",
    )
    full_name = models.CharField(max_length=255)
    specialty = models.CharField(max_length=120, default="General Practice")
    consultation_minutes = models.PositiveSmallIntegerField(default=15)
    max_patients_per_day = models.PositiveSmallIntegerField(null=True, blank=True)
    available_from = models.TimeField(null=True, blank=True)
    available_to = models.TimeField(null=True, blank=True)
    lunch_from = models.TimeField(null=True, blank=True)
    lunch_to = models.TimeField(null=True, blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["full_name"]

    def __str__(self) -> str:
        return f"Dr. {self.full_name}"
