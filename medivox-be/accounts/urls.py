from django.urls import path

from accounts.views import (
    ForgotPasswordView,
    InviteAcceptView,
    InviteListCreateView,
    InvitePreviewView,
    LoginView,
    LogoutView,
    MeView,
    RefreshView,
    ResetPasswordView,
    SignupView,
    TeamView,
    UserDeactivateView,
    UserReactivateView,
    UserToggleAdminView,
    VerifyEmailView,
)

urlpatterns = [
    path("signup/", SignupView.as_view(), name="signup"),
    path("verify-email/", VerifyEmailView.as_view(), name="verify-email"),
    path("forgot-password/", ForgotPasswordView.as_view(), name="forgot-password"),
    path("reset-password/", ResetPasswordView.as_view(), name="reset-password"),
    path("login/", LoginView.as_view(), name="login"),
    path("logout/", LogoutView.as_view(), name="logout"),
    path("refresh/", RefreshView.as_view(), name="refresh"),
    path("me/", MeView.as_view(), name="me"),
    path("team/", TeamView.as_view(), name="team"),
    path("users/<int:user_id>/deactivate/", UserDeactivateView.as_view(), name="user-deactivate"),
    path("users/<int:user_id>/reactivate/", UserReactivateView.as_view(), name="user-reactivate"),
    path("users/<int:user_id>/toggle-admin/", UserToggleAdminView.as_view(), name="user-toggle-admin"),
    path("invites/", InviteListCreateView.as_view(), name="invite-list-create"),
    path("invites/preview/<str:token>/", InvitePreviewView.as_view(), name="invite-preview"),
    path("invites/accept/<str:token>/", InviteAcceptView.as_view(), name="invite-accept"),
]
