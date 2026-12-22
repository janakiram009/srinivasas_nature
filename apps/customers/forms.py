from django import forms

from .models import Customer


class CustomerForm(forms.ModelForm):

    class Meta:
        model = Customer

        fields = [
            "name",
            "email",
            "phone",
        ]

        widgets = {
            "name": forms.TextInput(
                attrs={
                    "placeholder": "Enter customer name",
                }
            ),
            "email": forms.EmailInput(
                attrs={
                    "placeholder": "Enter email address",
                }
            ),
            "phone": forms.TextInput(
                attrs={
                    "placeholder": "Enter phone number",
                }
            ),
        }
