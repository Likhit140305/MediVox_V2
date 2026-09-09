import django_filters
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters as rest_filters
from rest_framework.pagination import PageNumberPagination

from ai_agent.models import AgentConfiguration, CallLog
from ai_agent.serializers import AgentConfigurationSerializer, CallLogSerializer
from common.api import ClinicScopedModelViewSet
from accounts.permissions import IsClinicAdmin, IsAdminOrDoctor
from django.conf import settings
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.exceptions import AuthenticationFailed
from rest_framework.permissions import AllowAny
from rest_framework import status

from django.shortcuts import get_object_or_404
from clinics.models import Clinic

class Rock8WebhookView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]
    
    def post(self, request, *args, **kwargs):
        # token = request.META.get('HTTP_AUTHORIZATION') or request.query_params.get('token')
        # expected_token = getattr(settings, 'ROCK8_WEBHOOK_SECRET', '')
        
        # if not expected_token:
        #     raise AuthenticationFailed("Webhook secret is not configured on the server.")
            
        # if token and token.startswith('Bearer '):
        #     token = token.split(' ')[1]
            
        # if token != expected_token:
        #     raise AuthenticationFailed("Invalid or missing token.")

        clinic_id = kwargs.get('clinic_id')
        clinic = get_object_or_404(Clinic, id=clinic_id)
        clinic_name = clinic.name

        from django.utils import timezone
        current_date = timezone.now().strftime('%B %d, %Y (%A)')
        
        system_prompt = (
            f"You are a helpful medical receptionist for {clinic_name} handling incoming calls from patients. "
            f"CRITICAL CONTEXT: Today's date is {current_date}. Always base your date calculations (like 'tomorrow' or 'next week') on this exact date. "
            "Your main tasks are: "
            "1. Schedule, reschedule, or cancel appointments. "
            "2. If an appointment slot is unavailable or the doctor is away, suggest the next available slot. "
            "3. If there are multiple doctors, always ask the patient which doctor they want to book with. "
            "Use the provided tools to fetch available slots and manage appointments."
        )

        forwarded_host = request.headers.get('x-forwarded-host')
        if forwarded_host:
            base_url = f"https://{forwarded_host}"
        else:
            base_url = getattr(settings, 'BACKEND_URL', f"{request.scheme}://{request.get_host()}")
            
        print(f"DEBUG: Setting Tool base_url to: {base_url}")
        
        tools = [
            {
                "name": "get_available_slots",
                "description": "Fetch available time slots for a given doctor and date.",
                "method": "GET",
                "url": f"{base_url}/api/v1/ai/tools/rock8/{clinic_id}/slots/",
                "parameters": [
                    {"name": "doctor_id", "type": "string", "description": "The ID of the doctor", "location": "query", "required": True},
                    {"name": "date", "type": "string", "description": "The date in YYYY-MM-DD format", "location": "query", "required": True}
                ]
            },
            {
                "name": "book_appointment",
                "description": "Book a new appointment.",
                "method": "POST",
                "url": f"{base_url}/api/v1/ai/tools/rock8/{clinic_id}/book/",
                "parameters": [
                    {"name": "doctor_id", "type": "string", "description": "The ID of the doctor", "location": "body", "required": True},
                    {"name": "date", "type": "string", "description": "The date in YYYY-MM-DD", "location": "body", "required": True},
                    {"name": "time", "type": "string", "description": "The time of the appointment", "location": "body", "required": True},
                    {"name": "patient_phone", "type": "string", "description": "Patient's phone number", "location": "body", "required": True},
                    {"name": "patient_name", "type": "string", "description": "Patient's full name", "location": "body", "required": True}
                ]
            },
            {
                "name": "cancel_appointment",
                "description": "Cancel an existing appointment.",
                "method": "POST",
                "url": f"{base_url}/api/v1/ai/tools/rock8/{clinic_id}/cancel/",
                "parameters": [
                    {"name": "appointment_id", "type": "string", "description": "The ID of the appointment", "location": "body", "required": True}
                ]
            },
            {
                "name": "list_doctors",
                "description": "Get a list of all doctors in the clinic.",
                "method": "GET",
                "url": f"{base_url}/api/v1/ai/tools/rock8/{clinic_id}/doctors/",
                "parameters": []
            }
        ]

        payload = {
            "system_prompt": system_prompt,
            "first_message": f"Welcome to {clinic_name}. How can I help you today?",
            "model_type": "standard",
            "stt_config": {
                "config": {
                    "mode": "transcribe",
                    "model": "saaras:v3",
                    "language": "unknown"
                },
                "provider": "sarvam"
            },
            "llm_config": {
                "provider": "gemini",
                "config": {
                    "model": "gemini-3.1-flash-lite",
                    "temperature": 0.3
                }
            },
            "tts_config": {
                "provider": "sarvam",
                "config": {
                    "target_language_code": "en-IN",
                    "model": "bulbul:v3",
                    "speaker": "simran",
                    "pace": 1.1
                }
            },
            "tools": tools,
            "thinking_sound": True,
            "max_silence_seconds": 1200,
            "background_sound": False,
            "vad_config": {
                "min_silence_duration": 0.45,
                "activation_threshold": 0.4,
                "min_speech_duration": 0.05
            }
        }

        return Response(payload)


class StandardResultsSetPagination(PageNumberPagination):
    page_size = 20
    page_size_query_param = 'page_size'
    max_page_size = 100


class AgentConfigurationFilter(django_filters.FilterSet):
    purpose = django_filters.CharFilter(field_name="purpose", lookup_expr="icontains")
    language = django_filters.CharFilter(field_name="language", lookup_expr="exact")
    is_active = django_filters.BooleanFilter(field_name="is_active")

    class Meta:
        model = AgentConfiguration
        fields = ["purpose", "language", "is_active"]


class AgentConfigurationViewSet(ClinicScopedModelViewSet):
    queryset = AgentConfiguration.objects.all()
    serializer_class = AgentConfigurationSerializer
    permission_classes = [IsClinicAdmin]
    filterset_class = AgentConfigurationFilter
    search_fields = ["purpose", "first_greeting"]
    ordering_fields = ["purpose", "language", "created_at"]
    pagination_class = StandardResultsSetPagination
    filter_backends = [DjangoFilterBackend, rest_filters.SearchFilter, rest_filters.OrderingFilter]


class CallLogFilter(django_filters.FilterSet):
    direction = django_filters.CharFilter(field_name="direction", lookup_expr="exact")
    language = django_filters.CharFilter(field_name="language", lookup_expr="exact")
    occurred_at_after = django_filters.DateTimeFilter(field_name="occurred_at", lookup_expr="gte")
    occurred_at_before = django_filters.DateTimeFilter(field_name="occurred_at", lookup_expr="lte")
    patient = django_filters.NumberFilter(field_name="patient_id")

    class Meta:
        model = CallLog
        fields = ["direction", "language", "patient"]


class CallLogViewSet(ClinicScopedModelViewSet):
    queryset = CallLog.objects.select_related("patient")
    serializer_class = CallLogSerializer
    permission_classes = [IsAdminOrDoctor]
    filterset_class = CallLogFilter
    search_fields = ["agent_name", "outcome", "transcript"]
    ordering_fields = ["occurred_at", "duration_seconds", "created_at"]
    pagination_class = StandardResultsSetPagination
    filter_backends = [DjangoFilterBackend, rest_filters.SearchFilter, rest_filters.OrderingFilter]


import requests

class Rock8StartWebCallView(APIView):
    permission_classes = [IsAdminOrDoctor]
    
    def get(self, request, *args, **kwargs):
        api_key = getattr(settings, 'ROCK8_API_KEY', None)
        if not api_key:
            return Response({"error": "ROCK8_API_KEY is not configured."}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
            
        clinic = getattr(request.user, 'clinic', None)
        if not clinic:
            return Response({"error": "User does not belong to a clinic."}, status=status.HTTP_400_BAD_REQUEST)
            
        participant_name = request.query_params.get("participant_name", "Test User")
        participant_identity = request.query_params.get("participant_identity", "test_user_123")
        
        base_url = getattr(settings, 'BACKEND_URL', f"{request.scheme}://{request.get_host()}")
        
        # If frontend sends a base URL from ngrok/localtunnel, use it
        override_base_url = request.query_params.get("webhook_url", None)
        if override_base_url:
            # If they just pasted the domain (e.g. https://xxx.lhr.life)
            if not override_base_url.endswith("/api/v1/ai/webhooks/rock8/") and "webhooks" not in override_base_url:
                override_base_url = override_base_url.rstrip("/")
                webhook_url = f"{override_base_url}/api/v1/ai/webhooks/rock8/{clinic.id}/"
            else:
                webhook_url = override_base_url
        else:
            webhook_url = f"{base_url}/api/v1/ai/webhooks/rock8/{clinic.id}/"
            
        webhook_secret = getattr(settings, 'ROCK8_WEBHOOK_SECRET', '')
        if webhook_secret and "?token=" not in webhook_url:
            webhook_url += f"?token={webhook_secret}"
            
        print(f"DEBUG: Sending Webhook URL to HeyKoala: {webhook_url}")
        
        payload = {
            "participant_name": participant_name,
            "participant_identity": participant_identity,
            "webhook_url": webhook_url
        }
        
        headers = {
            "accept": "application/json",
            "X-API-Key": api_key,
            "Content-Type": "application/json"
        }
        
        try:
            response = requests.post("https://worker.heykoala.ai/webCall", json=payload, headers=headers)
            response.raise_for_status()
            return Response(response.json(), status=status.HTTP_200_OK)
        except requests.exceptions.RequestException as e:
            err_msg = str(e)
            if hasattr(e, 'response') and e.response is not None:
                err_msg = e.response.text
            return Response({"error": f"Failed to start web call: {err_msg}"}, status=status.HTTP_502_BAD_GATEWAY)