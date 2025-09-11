from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.contrib.auth.models import User
from django.utils.html import format_html
from django.urls import reverse
from django.utils.safestring import mark_safe
from .models import Course, Period, Review
from accounts.models import User
from django.contrib.admin.sites import NotRegistered
from enrollments.models import Enrollment

@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    list_display = (
        "id", "title", "level", "price",
        "student_count", "is_active", "created_at"
    )
    list_filter = ("level", "is_active", "created_at")
    search_fields = (
        "title", "description",
    )
    list_editable = ("is_active", "price")
    readonly_fields = ("student_count", "created_at", "updated_at")

    fieldsets = (
        ("Basic Information", {
            "fields": ("title", "description")
        }),
        ("Course Details", {
            "fields": ("level", "price", "prerequisites", "image", "image_upload")
        }),
        ("Status", {
            "fields": ("is_active",)
        }),
        ("Statistics", {
            "fields": ("student_count", "created_at", "updated_at"),
            "classes": ("collapse",)
        }),
    )



    def student_count(self, obj):
        # sum enrollments across all periods of this course
        return sum(period.enrollments.count() for period in obj.periods.all())
    student_count.short_description = "Total Students"

class PeriodInline(admin.TabularInline):
    model = Period
    extra = 1
    readonly_fields = ['enrolled_count']

@admin.register(Period)
class PeriodAdmin(admin.ModelAdmin):
    list_display = [
        'name', 'course', 'instructor_name',
        'start_date', 'end_date', 'duration_weeks',
        'start_time', 'end_time', 'days_of_week',
        'enrolled_count', 'max_students', 'is_full'
    ]
    readonly_fields = ['duration_weeks', 'enrolled_count', 'is_full']  # ✅ show in form too

    fieldsets = (
        ("Basic Info", {
            "fields": ("name", "course", "instructor")
        }),
        ("Schedule", {
            "fields": ("start_date", "end_date", "start_time", "end_time", "days_of_week", "duration_weeks")
        }),
        ("Capacity", {
            "fields": ("max_students", "is_full", "enrolled_count")
        }),
        ("Venue", {
            "fields": ("venue_name", "venue_address", "venue_coordinates")
        }),
    )

    def duration_weeks(self, obj):
        return obj.duration_weeks or "—"
    duration_weeks.short_description = "Duration (weeks)"

    def enrolled_count(self, obj):
        return obj.enrollments.count()
    enrolled_count.short_description = 'Enrolled'

    def is_full(self, obj):
        return obj.enrolled_count >= obj.max_students
    is_full.boolean = True
    is_full.short_description = 'Full'

@admin.register(Enrollment)
class EnrollmentAdmin(admin.ModelAdmin):
    list_display = ['student', 'get_course', 'period', 'date_enrolled', 'status', 'progress']
    list_filter = ['status', 'date_enrolled', 'period']
    search_fields = [
        'student__username',
        'student__email',
        'period__course__title',   # ✅ fixed (go through period)
    ]
    list_editable = ['status']
    date_hierarchy = 'date_enrolled'

    actions = ['mark_completed', 'mark_active', 'remove_enrollment']

    def get_course(self, obj):
        return obj.period.course.title if obj.period and obj.period.course else "—"
    get_course.short_description = "Course"

    def mark_completed(self, request, queryset):
        queryset.update(status='completed', progress=100)
        self.message_user(request, f"Marked {queryset.count()} enrollments as completed.")
    mark_completed.short_description = "Mark selected enrollments as completed"

    def mark_active(self, request, queryset):
        queryset.update(status='active')
        self.message_user(request, f"Marked {queryset.count()} enrollments as active.")
    mark_active.short_description = "Mark selected enrollments as active"

    def remove_enrollment(self, request, queryset):
        count = queryset.count()
        queryset.delete()
        self.message_user(request, f"Removed {count} enrollments.")
    remove_enrollment.short_description = "Remove selected enrollments"

@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ['course', 'student', 'created_at', 'is_approved']
    list_filter = ['is_approved', 'created_at']
    search_fields = ['course__title', 'student__username', 'comment']
    list_editable = ['is_approved']
    readonly_fields = ['created_at']

    actions = ['approve_reviews', 'disapprove_reviews']

    def approve_reviews(self, request, queryset):
        queryset.update(is_approved=True)
        self.message_user(request, f"Approved {queryset.count()} reviews.")
    approve_reviews.short_description = "Approve selected reviews"

    def disapprove_reviews(self, request, queryset):
        queryset.update(is_approved=False)
        self.message_user(request, f"Disapproved {queryset.count()} reviews.")
    disapprove_reviews.short_description = "Disapprove selected reviews"

# Enhanced User Admin
class UserProfileInline(admin.StackedInline):
    model = User
    can_delete = False
    verbose_name_plural = 'Profile'
    fields = ['phone', 'date_of_birth', 'bio']

class EnrollmentInline(admin.TabularInline):
    model = Enrollment
    extra = 0
    readonly_fields = ['enrollment_date', 'course', 'status', 'progress']

class UserAdmin(BaseUserAdmin):
    inlines = [EnrollmentInline]
    list_display = ['username', 'email', 'first_name', 'last_name', 'enrollment_count', 'is_staff', 'date_joined']

    def enrollment_count(self, obj):
        return obj.enrollments.count()
    enrollment_count.short_description = 'Enrollments'




# Customize admin site headers
admin.site.site_header = "Roshan Administration"
admin.site.site_title = "Roshan Admin"
admin.site.index_title = "Welcome to Roshan Administration"
