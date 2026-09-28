from django.contrib import admin

from .models import LearningRequest, Session


@admin.register(LearningRequest)
class LearningRequestAdmin(admin.ModelAdmin):
    list_display = ("learner", "mentor", "skill", "status", "preferred_date", "created_at")
    list_filter = ("status",)
    search_fields = ("learner__username", "mentor__username", "skill__name")


@admin.register(Session)
class SessionAdmin(admin.ModelAdmin):
    list_display = ("request", "scheduled_date", "scheduled_time", "mode", "status")
    list_filter = ("mode", "status")
