import django_filters
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters as rest_filters
from rest_framework.pagination import PageNumberPagination

from common.api import ClinicScopedModelViewSet
from doctors.models import Doctor
from doctors.serializers import DoctorSerializer


class DoctorFilter(django_filters.FilterSet):
    specialty = django_filters.CharFilter(field_name="specialty", lookup_expr="icontains")
    is_active = django_filters.BooleanFilter(field_name="is_active")
    consultation_minutes = django_filters.NumberFilter(field_name="consultation_minutes")
    consultation_minutes_gte = django_filters.NumberFilter(field_name="consultation_minutes", lookup_expr="gte")
    consultation_minutes_lte = django_filters.NumberFilter(field_name="consultation_minutes", lookup_expr="lte")

    class Meta:
        model = Doctor
        fields = ["specialty", "is_active", "consultation_minutes"]


class StandardResultsSetPagination(PageNumberPagination):
    page_size = 20
    page_size_query_param = 'page_size'
    max_page_size = 100


class DoctorViewSet(ClinicScopedModelViewSet):
    queryset = Doctor.objects.filter(is_active=True).select_related("user")
    serializer_class = DoctorSerializer
    filterset_class = DoctorFilter
    search_fields = ["full_name", "specialty"]
    ordering_fields = ["full_name", "specialty", "created_at", "consultation_minutes"]
    pagination_class = StandardResultsSetPagination
    filter_backends = [DjangoFilterBackend, rest_filters.SearchFilter, rest_filters.OrderingFilter]

    def perform_update(self, serializer):
        user = self.request.user
        doctor = self.get_object()
        if user.role != "clinic_admin" and doctor.user_id != user.id:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied("You do not have permission to edit this doctor's settings.")
        super().perform_update(serializer)