from rest_framework import serializers

from queue_mgmt.models import QueueToken


class QueueTokenSerializer(serializers.ModelSerializer):
    class Meta:
        model = QueueToken
        fields = ["id","appointment","patient","doctor","service_date","token_number","status","checked_in_at","served_at","is_active","created_at"]
        read_only_fields = ["id","token_number","status","created_at","is_active"]