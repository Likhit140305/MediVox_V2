from __future__ import annotations

from rest_framework import generics
from rest_framework.response import Response

from clinics.models import Clinic, ClinicConfiguration
from clinics.permissions import IsClinicAdmin
from clinics.serializers import ClinicSerializer, ClinicConfigurationSerializer
from common.audit import log_data_change


class ClinicDetailView(generics.RetrieveUpdateAPIView):
    serializer_class = ClinicSerializer
    permission_classes = [IsClinicAdmin]

    def get_queryset(self):
        return Clinic.objects.filter(id=self.request.user.clinic_id)


class ClinicConfigurationView(generics.RetrieveUpdateAPIView):
    serializer_class = ClinicConfigurationSerializer
    permission_classes = [IsClinicAdmin]

    def get_queryset(self):
        return ClinicConfiguration.objects.filter(clinic_id=self.request.user.clinic_id)

    def get_object(self):
        # Get or create the configuration for the current user's clinic
        obj, created = ClinicConfiguration.objects.get_or_create(
            clinic_id=self.request.user.clinic_id
        )
        return obj

    def perform_create(self, serializer):
        # Set the clinic to the current user's clinic and log creation
        instance = serializer.save(clinic_id=self.request.user.clinic_id)
        log_data_change(instance, "create", request=self.request)
        return instance

    def perform_update(self, serializer):
        # Save and log the update
        instance = serializer.save()
        log_data_change(instance, "update", request=self.request)
        return instance