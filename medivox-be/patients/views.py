import django_filters
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters as rest_filters
from rest_framework.pagination import PageNumberPagination

from common.api import ClinicScopedModelViewSet
from common.audit import log_data_change
from patients.models import Patient
from patients.serializers import PatientSerializer


class PatientFilter(django_filters.FilterSet):
    gender = django_filters.CharFilter(field_name="gender", lookup_expr="exact")
    is_active = django_filters.BooleanFilter(field_name="is_active")
    date_of_birth_after = django_filters.DateFilter(field_name="date_of_birth", lookup_expr="gte")
    date_of_birth_before = django_filters.DateFilter(field_name="date_of_birth", lookup_expr="lte")
    created_at_after = django_filters.DateTimeFilter(field_name="created_at", lookup_expr="gte")
    created_at_before = django_filters.DateTimeFilter(field_name="created_at", lookup_expr="lte")
    preferred_language = django_filters.CharFilter(field_name="preferred_language", lookup_expr="exact")
    disease = django_filters.CharFilter(method='filter_by_disease')
    last_visit_after = django_filters.DateFilter(method='filter_by_last_visit_after')
    last_visit_before = django_filters.DateFilter(method='filter_by_last_visit_before')

    def filter_by_disease(self, queryset, name, value):
        return queryset.filter(
            health_records__category='condition',
            health_records__name__icontains=value
        ).distinct()

    def filter_by_last_visit_after(self, queryset, name, value):
        return queryset.filter(
            clinicalencounter__encounter_date__gte=value,
            clinicalencounter__status='completed'
        ).distinct()

    def filter_by_last_visit_before(self, queryset, name, value):
        return queryset.filter(
            clinicalencounter__encounter_date__lte=value,
            clinicalencounter__status='completed'
        ).distinct()

    class Meta:
        model = Patient
        fields = ["gender", "is_active", "preferred_language"]


class StandardResultsSetPagination(PageNumberPagination):
    page_size = 20
    page_size_query_param = 'page_size'
    max_page_size = 100


class PatientViewSet(ClinicScopedModelViewSet):
    queryset = Patient.objects.filter(is_active=True)
    serializer_class = PatientSerializer
    filterset_class = PatientFilter
    search_fields = ["full_name", "phone", #"abha_number", 
    "email"]
    ordering_fields = ["full_name", "created_at", "date_of_birth"]
    pagination_class = StandardResultsSetPagination
    filter_backends = [DjangoFilterBackend, rest_filters.SearchFilter, rest_filters.OrderingFilter]

    def get_queryset(self):
        queryset = super().get_queryset()
        # If the user is a doctor, restrict to patients they have encountered
        if self.request.user.role == 'doctor':
            doctor = getattr(self.request.user, 'doctor_profile', None)
            if not doctor:
                return queryset.none()
            # Import ClinicalEncounter here to avoid circular import
            from clinical.models import ClinicalEncounter
            # Get patient IDs from encounters where this doctor was involved
            patient_ids = ClinicalEncounter.objects.filter(
                doctor=doctor
            ).values_list('patient_id', flat=True)
            return queryset.filter(id__in=patient_ids)
        return queryset

    def perform_destroy(self, instance):
        # Soft delete: set is_active=False instead of hard delete
        instance.is_active = False
        instance.save()
        # Log the soft delete as a deletion action
        log_data_change(instance, "delete", request=self.request)