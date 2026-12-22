from django import forms
from django.core.validators import RegexValidator

phone_validator = RegexValidator(
    regex=r"^[6-9]\d{9}$",
    message="Enter a valid 10-digit Indian mobile number.",
)


class PhoneNumberForm(forms.Form):
    phone_number = forms.CharField(
        max_length=10,
        min_length=10,
        validators=[phone_validator],
        widget=forms.TextInput(
            attrs={
                "placeholder": "Enter mobile number",
                "inputmode": "numeric",
                "autocomplete": "tel-national",
            }
        ),
    )


class OTPVerificationForm(forms.Form):
    otp = forms.CharField(
        max_length=6,
        min_length=6,
        widget=forms.TextInput(
            attrs={
                "placeholder": "Enter 6-digit OTP",
                "inputmode": "numeric",
                "autocomplete": "one-time-code",
            }
        ),
    )

    def clean_otp(self):
        otp = self.cleaned_data["otp"]

        if not otp.isdigit():
            raise forms.ValidationError("Enter a valid 6-digit OTP.")

        return otp


class PasswordLoginForm(PhoneNumberForm):
    password = forms.CharField(
        widget=forms.PasswordInput(
            attrs={
                "placeholder": "Enter password",
                "autocomplete": "current-password",
            }
        ),
    )
