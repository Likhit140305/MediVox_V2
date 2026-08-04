from rest_framework import serializers

from ai_agent.models import AgentConfiguration, CallLog


class AgentConfigurationSerializer(serializers.ModelSerializer):
    class Meta:
        model = AgentConfiguration
        fields = [
            "id",
            "purpose",
            "language",
            "first_greeting",
            "system_prompt",
            "is_active",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

    def validate(self, attrs):
        clinic_id = self.context["request"].user.clinic_id
        instance = getattr(self, "instance", None)
        
        # Check uniqueness constraint for purpose + language per clinic
        queryset = AgentConfiguration.objects.filter(
            clinic_id=clinic_id,
            purpose=attrs.get("purpose", instance.purpose if instance else ""),
            language=attrs.get("language", instance.language if instance else ""),
        )
        if instance:
            queryset = queryset.exclude(id=instance.id)
        
        if queryset.exists():
            raise serializers.ValidationError({
                "purpose": "Agent with this purpose and language already exists for your clinic."
            })
        
        return attrs


class CallLogSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source="patient.full_name", read_only=True)

    class Meta:
        model = CallLog
        fields = [
            "id",
            "patient",
            "patient_name",
            "direction",
            "agent_name",
            "language",
            "duration_seconds",
            "outcome",
            "occurred_at",
            "transcript",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

    def validate(self, attrs):
        clinic_id = self.context["request"].user.clinic_id
        patient = attrs.get("patient") or getattr(self.instance, "patient", None)
        if patient and patient.clinic_id != clinic_id:
            raise serializers.ValidationError({"patient": "Must belong to your clinic."})
        return attrs
