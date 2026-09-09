from django.urls import path, include
from rest_framework.routers import DefaultRouter

from ai_agent.views import AgentConfigurationViewSet, CallLogViewSet, Rock8WebhookView, Rock8StartWebCallView
from ai_agent.tool_views import (
    AIToolAvailableSlotsView,
    AIToolBookAppointmentView,
    AIToolCancelAppointmentView,
    AIToolListDoctorsView
)

router = DefaultRouter()
router.register(r"agent-configurations", AgentConfigurationViewSet, basename="agentconfiguration")
router.register(r"call-logs", CallLogViewSet, basename="calllog")

urlpatterns = [
    path("web-call/start/", Rock8StartWebCallView.as_view(), name="rock8-start-web-call"),
    path("webhooks/rock8/<int:clinic_id>/", Rock8WebhookView.as_view(), name="rock8-webhook"),
    path("tools/rock8/<int:clinic_id>/slots/", AIToolAvailableSlotsView.as_view(), name="rock8-tool-slots"),
    path("tools/rock8/<int:clinic_id>/book/", AIToolBookAppointmentView.as_view(), name="rock8-tool-book"),
    path("tools/rock8/<int:clinic_id>/cancel/", AIToolCancelAppointmentView.as_view(), name="rock8-tool-cancel"),
    path("tools/rock8/<int:clinic_id>/doctors/", AIToolListDoctorsView.as_view(), name="rock8-tool-doctors"),
    path("", include(router.urls)),
]
