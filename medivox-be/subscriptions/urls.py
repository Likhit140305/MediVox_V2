from django.urls import path

from subscriptions.views import SubscriptionSummaryView, SubscriptionUpgradeView

urlpatterns = [
    path("summary/", SubscriptionSummaryView.as_view(), name="subscription-summary"),
    path("upgrade/", SubscriptionUpgradeView.as_view(), name="subscription-upgrade"),
]