from django.contrib import admin
from .models import User


@admin.register(User)
class UserAdmin(admin.ModelAdmin):

    list_display = (
        "phone_number",
        "phone_verified",
        "is_active",
        "is_staff",
        "date_joined",
    )

    list_filter = (
        "phone_verified",
        "is_active",
        "is_staff",
    )

    search_fields = ("phone_number",)

    readonly_fields = ("last_login", "date_joined")
