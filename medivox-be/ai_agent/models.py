from django.db import models

from common.models import ClinicScopedModel


class AgentConfiguration(ClinicScopedModel):
    purpose = models.CharField(max_length=64)
    language = models.CharField(max_length=32, default="en")
    first_greeting = models.TextField()
    system_prompt = models.TextField()
    is_active = models.BooleanField(default=True)
    class Meta: constraints=[models.UniqueConstraint(fields=["clinic","purpose","language"], name="uniq_agent_purpose_language")]

class CallLog(ClinicScopedModel):
    class Direction(models.TextChoices): INBOUND="inbound", "Inbound"; OUTBOUND="outbound", "Outbound"
    patient = models.ForeignKey("patients.Patient", null=True, blank=True, on_delete=models.SET_NULL, related_name="call_logs")
    direction = models.CharField(max_length=16, choices=Direction.choices)
    agent_name = models.CharField(max_length=100, blank=True)
    language = models.CharField(max_length=32, default="en")
    duration_seconds = models.PositiveIntegerField(default=0)
    outcome = models.CharField(max_length=100, blank=True)
    occurred_at = models.DateTimeField(db_index=True)
    transcript = models.TextField(blank=True)
    class Meta: ordering=["-occurred_at"]
