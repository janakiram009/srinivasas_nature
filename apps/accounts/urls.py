from django.urls import path

from . import views

app_name = "accounts"

urlpatterns = [
    path("login/", views.login_view, name="login"),
    path("verify-otp/", views.verify_otp_view, name="verify_otp"),
    path("password-login/", views.password_login_view, name="password_login"),
    path("logout/", views.logout_view, name="logout"),
]
