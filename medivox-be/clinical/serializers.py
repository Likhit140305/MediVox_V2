from rest_framework import serializers
from .models import (
    ClinicalEncounter, SymptomSummary, ClinicalNote,
    PatientHealthRecord, ClinicalAttachment
)
from patients.serializers import PatientSerializer
from doctors.serializers import DoctorSerializer
from appointments.serializers import AppointmentSerializer
from queue_mgmt.serializers import QueueTokenSerializer
from ai_agent.serializers import CallLogSerializer


class ClinicalEncounterSerializer(serializers.ModelSerializer):
    patient = PatientSerializer(read_only=True)
    doctor = DoctorSerializer(read_only=True)
    appointment = AppointmentSerializer(read_only=True)
    queue_token = QueueTokenSerializer(read_only=True)

    class Meta:
        model = ClinicalEncounter
        fields = [
            'id', 'patient', 'doctor', 'encounter_date',
            'appointment', 'queue_token', 'status',
            'chief_complaint', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class SymptomSummarySerializer(serializers.ModelSerializer):
    encounter = ClinicalEncounterSerializer(read_only=True)
    call_log = CallLogSerializer(read_only=True)
    reviewed_by = serializers.StringRelatedField(read_only=True)

    class Meta:
        model = SymptomSummary
        fields = [
            'id', 'encounter', 'call_log', 'summary_text',
            'ai_model', 'ai_version', 'confidence', 'status',
            'reviewed_by', 'reviewed_at', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class ClinicalNoteSerializer(serializers.ModelSerializer):
    encounter = ClinicalEncounterSerializer(read_only=True)
    author = serializers.StringRelatedField(read_only=True)

    class Meta:
        model = ClinicalNote
        fields = [
            'id', 'encounter', 'author', 'note_type',
            'content', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class PatientHealthRecordSerializer(serializers.ModelSerializer):
    patient = PatientSerializer(read_only=True)
    recorded_by = serializers.StringRelatedField(read_only=True)

    class Meta:
        model = PatientHealthRecord
        fields = [
            'id', 'patient', 'category', 'name', 'details',
            'start_date', 'end_date', 'recorded_by', 'recorded_at'
        ]
        read_only_fields = ['id', 'recorded_at']


class ClinicalAttachmentSerializer(serializers.ModelSerializer):
    encounter = ClinicalEncounterSerializer(read_only=True)
    patient = PatientSerializer(read_only=True)
    uploaded_by = serializers.StringRelatedField(read_only=True)

    class Meta:
        model = ClinicalAttachment
        fields = [
            'id', 'encounter', 'patient', 'file', 'filename',
            'file_size', 'mime_type', 'uploaded_by', 'uploaded_at'
        ]
        read_only_fields = ['id', 'uploaded_at']