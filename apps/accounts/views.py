from django.contrib import messages
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.decorators import login_required
from django.db import IntegrityError, transaction
from django.shortcuts import render, redirect

from .forms import (
    PhoneNumberForm,
    OTPVerificationForm,
    PasswordLoginForm,
)
from .models import User
from .services.otp import generate_otp, verify_otp, create_otp


def login_view(request):
    if request.user.is_authenticated:
        print(
            "User is authenticated, redirecting to account page.",
        )
        return redirect("customers:account")

    form = PhoneNumberForm(request.POST or None)

    if request.method == "POST" and form.is_valid():
        phone = form.cleaned_data["phone_number"]
        print("Form is valid, generating OTP.", phone)

        try:
            otp = create_otp(phone=phone)
            print(f"OTP generated and sent for phone: {otp}")
        except Exception:
            messages.error(request, "Unable to send OTP. Please try again later.")
        else:
            print(f"OTP generated and sent for phone: {phone}")
            request.session["pending_phone"] = phone
            return redirect("accounts:verify_otp")

    return render(
        request,
        "accounts/login.html",
        {
            "form": form,
        },
    )


def verify_otp_view(request):
    if request.user.is_authenticated:
        return redirect("customers:account")

    phone = request.session.get("pending_phone")
    print(f"Verifying OTP for phone: {phone}")  # Debugging line
    if not phone:
        return redirect("accounts:login")

    form = OTPVerificationForm(request.POST or None)

    if request.method == "POST" and form.is_valid():
        otp = form.cleaned_data["otp"]
        if verify_otp(phone, otp):
            try:
                # Retrieve or create a customer account.
                user, created = get_or_create_customer(phone)
                if created:
                    if not user.is_active:
                        messages.error(request, "This account is currently inactive.")
                        return redirect("accounts:login")

                    user.phone_verified = True
                    user.save(update_fields=["phone_verified"])

                login(
                    request,
                    user,
                    backend="django.contrib.auth.backends.ModelBackend",
                )

                request.session.pop("pending_phone", None)

                return redirect("customers:account")

            except Exception:
                messages.error(request, "Unable to complete login. Please try again.")
                return redirect("accounts:login")
        else:
            form.add_error("otp", "Invalid OTP. Please try again.")

    return render(
        request,
        "accounts/verify_otp.html",
        {
            "form": form,
            "phone": phone,
        },
    )


def get_or_create_customer(phone):
    """
    Get an existing customer or create a new one.

    Uses create_user() so a new account receives an
    unusable password rather than an empty password.
    """

    try:
        return User.objects.get(phone_number=phone), False

    except User.DoesNotExist:
        try:
            with transaction.atomic():
                user = User.objects.create_user(
                    phone_number=phone,
                    phone_verified=True,
                )
                return user, True

        except IntegrityError:
            # Another request may have created the same user.
            return User.objects.get(phone_number=phone), False


def password_login_view(request):
    if request.user.is_authenticated:
        return redirect("customers:account")

    form = PasswordLoginForm(request.POST or None)

    if request.method == "POST" and form.is_valid():
        phone = form.cleaned_data["phone_number"]
        password = form.cleaned_data["password"]

        user = authenticate(
            request,
            phone_number=phone,
            password=password,
        )

        if user is not None and user.is_active:
            login(request, user)
            return redirect("customers:account")

        form.add_error(None, "Invalid mobile number or password.")

    return render(
        request,
        "accounts/password_login.html",
        {
            "form": form,
        },
    )


@login_required
def logout_view(request):
    # if request.method == "POST":
    logout(request)
    return redirect("accounts:login")
