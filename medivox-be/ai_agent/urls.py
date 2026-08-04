from django.urls import path, include
from rest_framework.routers import DefaultRouter

from ai_agent.views import AgentConfigurationViewSet, CallLogViewSet

router = DefaultRouter()
router.register(r"agent-configurations", AgentConfigurationViewSet, basename="agentconfiguration")
router.register(r"call-logs", CallLogViewSet, basename="calllog")

urlpatterns = [
    path("", include(router.urls)),
]
