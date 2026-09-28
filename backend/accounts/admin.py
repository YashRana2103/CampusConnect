from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import Report, User


@admin.register(User)
class CampusConnectUserAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (
        ("CampusConnect Profile", {"fields": ("department", "academic_year", "bio", "avatar")}),
    )
    list_display = ("username", "email", "department", "academic_year", "is_staff")


@admin.register(Report)
class ReportAdmin(admin.ModelAdmin):
    list_display = ("reported_user", "reporter", "status", "created_at")
    list_filter = ("status",)
    search_fields = ("reported_user__username", "reporter__username")
