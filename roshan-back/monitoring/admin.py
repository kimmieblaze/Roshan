from django.contrib import admin
from django.utils.html import format_html
from django.db.models import Count, Q
from django.utils import timezone
from datetime import timedelta
import json
from .models import UserActivity, SystemMetrics, ErrorLog

@admin.register(UserActivity)
class UserActivityAdmin(admin.ModelAdmin):
    list_display = ['user', 'action', 'ip_address', 'timestamp', 'details_preview']
    list_filter = ['action', 'timestamp']
    search_fields = ['user__username', 'user__email', 'ip_address']
    readonly_fields = ['timestamp', 'details_formatted']
    date_hierarchy = 'timestamp'

    def details_preview(self, obj):
        if obj.details:
            return str(obj.details)[:50] + "..." if len(str(obj.details)) > 50 else str(obj.details)
        return "-"
    details_preview.short_description = 'Details'

    def details_formatted(self, obj):
        if obj.details:
            return format_html('<pre>{}</pre>', json.dumps(obj.details, indent=2))
        return "-"
    details_formatted.short_description = 'Details (Formatted)'

    def get_queryset(self, request):
        return super().get_queryset(request).select_related('user')

@admin.register(SystemMetrics)
class SystemMetricsAdmin(admin.ModelAdmin):
    list_display = ['date', 'total_users', 'active_users', 'new_enrollments', 'page_views', 'search_queries', 'revenue']
    list_filter = ['date']
    readonly_fields = ['date']
    date_hierarchy = 'date'

    def has_add_permission(self, request):
        return False  # Metrics are auto-generated

    def has_delete_permission(self, request, obj=None):
        return False  # Don't allow deletion of metrics

@admin.register(ErrorLog)
class ErrorLogAdmin(admin.ModelAdmin):
    list_display = ['severity', 'error_preview', 'user', 'url', 'resolved', 'timestamp']
    list_filter = ['severity', 'resolved', 'timestamp']
    search_fields = ['error_message', 'user__username', 'url']
    list_editable = ['resolved']
    readonly_fields = ['timestamp', 'stack_trace_formatted']

    actions = ['mark_resolved', 'mark_unresolved']

    def error_preview(self, obj):
        return obj.error_message[:100] + "..." if len(obj.error_message) > 100 else obj.error_message
    error_preview.short_description = 'Error Message'

    def stack_trace_formatted(self, obj):
        if obj.stack_trace:
            return format_html('<pre style="white-space: pre-wrap;">{}</pre>', obj.stack_trace)
        return "-"
    stack_trace_formatted.short_description = 'Stack Trace'

    def mark_resolved(self, request, queryset):
        queryset.update(resolved=True)
        self.message_user(request, f"Marked {queryset.count()} errors as resolved.")
    mark_resolved.short_description = "Mark selected errors as resolved"

    def mark_unresolved(self, request, queryset):
        queryset.update(resolved=False)
        self.message_user(request, f"Marked {queryset.count()} errors as unresolved.")
    mark_unresolved.short_description = "Mark selected errors as unresolved"

    def get_queryset(self, request):
        return super().get_queryset(request).select_related('user')

# Add custom admin views for analytics dashboard
class AnalyticsDashboard:
    def __init__(self):
        self.today = timezone.now().date()
        self.week_ago = self.today - timedelta(days=7)
        self.month_ago = self.today - timedelta(days=30)

    def get_context(self):
        return {
            'today_activities': UserActivity.objects.filter(timestamp__date=self.today).count(),
            'week_activities': UserActivity.objects.filter(timestamp__date__gte=self.week_ago).count(),
            'month_activities': UserActivity.objects.filter(timestamp__date__gte=self.month_ago).count(),
            'unresolved_errors': ErrorLog.objects.filter(resolved=False).count(),
            'critical_errors': ErrorLog.objects.filter(severity='critical', resolved=False).count(),
        }
