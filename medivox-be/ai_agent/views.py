import django_filters
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters as rest_filters
from rest_framework.pagination import PageNumberPagination

from ai_agent.models import AgentConfiguration, CallLog
from ai_agent.serializers import AgentConfigurationSerializer, CallLogSerializer
from common.api import ClinicScopedModelViewSet
from accounts.permissions import IsClinicAdmin, IsDoctorOnly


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
    permission_classes = [IsDoctorOnly]
    filterset_class = CallLogFilter
    search_fields = ["agent_name", "outcome", "transcript"]
    ordering_fields = ["occurred_at", "duration_seconds", "created_at"]
    pagination_class = StandardResultsSetPagination
    filter_backends = [DjangoFilterBackend, rest_filters.SearchFilter, rest_filters.OrderingFilter]