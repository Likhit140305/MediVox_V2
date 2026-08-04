from django.urls import include, path
from rest_framework.routers import DefaultRouter
from .views import DashboardMetricsView, LiveQueueView, ReportTemplateViewSet, ReportExecutionViewSet

router = DefaultRouter()
router.register(r'templates', ReportTemplateViewSet, basename='report-template')
router.register(r'executions', ReportExecutionViewSet, basename='report-execution')

urlpatterns = [
    path('dashboard/', DashboardMetricsView.as_view(), name='dashboard-metrics'),
    path('live-queue/', LiveQueueView.as_view(), name='live-queue'),
    path('', include(router.urls)),
]
