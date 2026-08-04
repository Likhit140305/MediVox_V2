from __future__ import annotations

from django.db.models import Count
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.models import User
from accounts.permissions import IsClinicAdmin
from accounts.services import get_or_create_clinic_entitlement, log_auth_event
from audit.models import AuthEvent
from clinics.models import Clinic
from common.audit import log_data_change
from subscriptions.models import ClinicEntitlement, SubscriptionPlan


class SubscriptionSummaryView(APIView):
	permission_classes = [IsClinicAdmin]

	def get(self, request):
		clinic = request.user.clinic
		entitlement = get_or_create_clinic_entitlement(clinic)
		active_counts = (
			User.objects.filter(clinic=clinic, is_active=True, membership_status=User.MembershipStatus.ACTIVE)
			.values("role")
			.annotate(total=Count("id"))
		)
		counts_by_role = {row["role"]: row["total"] for row in active_counts}
		return Response(
			{
				"clinic_name": clinic.name,
				"subscription_status": clinic.subscription_status,
				"trial_ends_at": clinic.trial_ends_at,
				"plan": entitlement.plan.name,
				"feature_flags": entitlement.get_feature_flags(),
				"limits": {
					role_value: entitlement.get_limit(role_value)
					for role_value, _ in User.Role.choices
				},
				"usage": {
					role_value: counts_by_role.get(role_value, 0)
					for role_value, _ in User.Role.choices
				},
				"plan_options": [
					{
						"value": plan_value,
						"label": SubscriptionPlan.PlanType(plan_value).label,
					}
					for plan_value, _ in SubscriptionPlan.PlanType.choices
				],
			}
		)


class SubscriptionUpgradeView(APIView):
	permission_classes = [IsClinicAdmin]

	def post(self, request):
		try:
			plan_value = request.data.get("plan")
			if plan_value not in SubscriptionPlan.PlanType.values:
				return Response({"detail": "A valid plan is required."}, status=status.HTTP_400_BAD_REQUEST)

			clinic = request.user.clinic
			entitlement = get_or_create_clinic_entitlement(clinic)
			entitlement.plan = SubscriptionPlan.get_default_plan(plan_value)
			entitlement.save(update_fields=["plan", "updated_at"])
			clinic.subscription_status = Clinic.SubscriptionStatus.ACTIVE
			clinic.save(update_fields=["subscription_status", "updated_at"])

			log_data_change(entitlement, "update", request=request, metadata={"plan": plan_value})
			log_auth_event(
				request,
				AuthEvent.EventType.DATA_EXPORTED,
				user=request.user,
				email=request.user.email,
				metadata={"event": "subscription_upgrade", "plan": plan_value},
			)
			return Response(
				{
					"detail": "Subscription upgraded.",
					"plan": entitlement.plan.name,
					"subscription_status": clinic.subscription_status,
				}
			)
		except Exception as e:
			import traceback
			traceback.print_exc()
			return Response({"detail": str(e)}, status=status.HTTP_400_BAD_REQUEST)
