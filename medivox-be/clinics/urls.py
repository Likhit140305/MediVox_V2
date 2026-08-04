from django.urls import path

from clinics.views import ClinicDetailView, ClinicConfigurationView

urlpatterns = [
    path("<int:pk>/", ClinicDetailView.as_view(), name="clinic-detail"),
    path("configuration/", ClinicConfigurationView.as_view(), name="clinic-configuration"),
]
