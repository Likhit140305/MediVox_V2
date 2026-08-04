from datetime import date

from django.db import transaction
from django.utils import timezone
import django_filters
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters as rest_filters
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.pagination import PageNumberPagination

from common.api import ClinicScopedModelViewSet
from accounts.permissions import IsDoctorOnly, IsDoctorOrReceptionistOnly, IsReceptionistOnly
from queue_mgmt.models import QueueToken
from queue_mgmt.serializers import QueueTokenSerializer


class QueueTokenFilter(django_filters.FilterSet):
    status = django_filters.CharFilter(field_name="status", lookup_expr="exact")
    service_date_after = django_filters.DateFilter(field_name="service_date", lookup_expr="gte")
    service_date_before = django_filters.DateFilter(field_name="service_date", lookup_expr="lte")
    patient = django_filters.NumberFilter(field_name="patient_id")
    doctor = django_filters.NumberFilter(field_name="doctor_id")
    is_active = django_filters.BooleanFilter(field_name="is_active")

    class Meta:
        model = QueueToken
        fields = ["status", "patient", "doctor", "is_active"]


class StandardResultsSetPagination(PageNumberPagination):
    page_size = 20
    page_size_query_param = 'page_size'
    max_page_size = 100


class QueueTokenViewSet(ClinicScopedModelViewSet):
    queryset = QueueToken.objects.select_related("patient", "doctor", "appointment")
    serializer_class = QueueTokenSerializer
    permission_classes = [IsDoctorOrReceptionistOnly]
    filterset_class = QueueTokenFilter
    search_fields = ["patient__full_name", "doctor__full_name"]
    ordering_fields = ["service_date", "token_number", "status", "created_at"]
    pagination_class = StandardResultsSetPagination
    filter_backends = [DjangoFilterBackend, rest_filters.SearchFilter, rest_filters.OrderingFilter]

    def get_permissions(self):
        if self.action in {"check_in", "call_next"}:
            return [IsReceptionistOnly()]
        if self.action == "mark_seen":
            return [IsDoctorOnly()]
        return super().get_permissions()

    def get_queryset(self):
        queryset = super().get_queryset()
        service_date = self.request.query_params.get("service_date")
        if service_date:
            queryset = queryset.filter(service_date=service_date)
        # If the user is a doctor, restrict to their own queue tokens
        if self.request.user.role == 'doctor':
            doctor = getattr(self.request.user, 'doctor_profile', None)
            if not doctor:
                return queryset.none()
            return queryset.filter(doctor=doctor)
        return queryset

    def perform_destroy(self, instance):
        # Soft delete: set is_active=False
        instance.is_active = False
        instance.save(update_fields=["is_active", "updated_at", "changed_by"])
        # Log the deletion
        from common.audit import log_data_change
        log_data_change(instance, "delete", request=self.request)

    @action(detail=True, methods=["post"])
    def check_in(self, request, pk=None):
        token = self.get_object()
        if token.status != QueueToken.Status.WAITING:
            return Response({"detail": "Only waiting tokens can be checked in."}, status=409)
        token.checked_in_at = timezone.now()
        token.save(update_fields=["checked_in_at", "updated_at", "changed_by"])
        return Response(self.get_serializer(token).data)

    @action(detail=True, methods=["post"])
    def mark_seen(self, request, pk=None):
        token = self.get_object()
        if token.status not in (QueueToken.Status.WAITING, QueueToken.Status.SERVING):
            return Response({"detail": "Only waiting or serving tokens can be completed."}, status=409)
        token.status, token.served_at = QueueToken.Status.SEEN, timezone.now()
        token.save(update_fields=["status", "served_at", "updated_at", "changed_by"])
        return Response(self.get_serializer(token).data)

    @action(detail=False, methods=["post"])
    def call_next(self, request):
        doctor_id = request.data.get("doctor")
        service_date = request.data.get("service_date", date.today().isoformat())
        if not doctor_id:
            return Response({"detail": "doctor is required."}, status=400)
        with transaction.atomic():
            queryset = self.get_queryset().select_for_update().filter(doctor_id=doctor_id, service_date=service_date)
            queryset.filter(status=QueueToken.Status.SERVING).update(status=QueueToken.Status.SEEN, served_at=timezone.now())
            next_token = queryset.filter(status=QueueToken.Status.WAITING).order_by("token_number").first()
            if next_token is None:
                return Response({"detail": "No waiting tokens."}, status=404)
            next_token.status = QueueToken.Status.SERVING
            next_token.save(update_fields=["status", "updated_at", "changed_by"])
        return Response(self.get_serializer(next_token).data)