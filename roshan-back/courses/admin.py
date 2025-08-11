from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.contrib.auth.models import User
from django.utils.html import format_html
from django.urls import reverse
from django.utils.safestring import mark_safe
from .models import Category, Course, Period, Enrollment, Review
from accounts.models import User
from django.contrib.admin.sites import NotRegistered
# admin.py
from django import forms


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'course_count', 'created_at']
    search_fields = ['name', 'description']
    list_filter = ['created_at']

    def course_count(self, obj):
        return obj.courses.count()
    course_count.short_description = 'Number of Courses'

@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    class Meta:
        model = Course
        fields = '__all__'

        def clean(self):
            cleaned_data = super().clean()
            image_upload = cleaned_data.get('image_upload')
            image_url = cleaned_data.get('image_url')

            # Ensure only one image source is provided
            if image_upload and image_url:
                raise forms.ValidationError(
                    "Use either image upload OR image URL, not both."
                    )
            return cleaned_data

    list_display = ['title', 'instructor', 'category', 'level', 'price', 'student_count', 'is_active', 'created_at', 'duration_weeks']
    list_filter = ['level', 'category', 'is_active', 'created_at', 'instructor']
    search_fields = ['title', 'description', 'instructor__username', 'instructor__first_name', 'instructor__last_name']
    list_editable = ['is_active', 'price']
    readonly_fields = ['student_count', 'created_at', 'updated_at']

    fieldsets = (
        ('Basic Information', {
            'fields': ('title', 'description', 'category', 'instructor')
        }),
        ('Course Details', {
            'fields': ('level', 'price', 'prerequisites', 'image', 'image_upload')
        }),
        ('Schedule', {
            'fields': ('start_date', 'end_date', 'schedule')
        }),
        ('Status', {
            'fields': ('is_active',)
        }),
        ('Statistics', {
            'fields': ('student_count', 'created_at', 'updated_at'),
            'classes': ('collapse',)
        })
    )

    def student_count(self, obj):
        return obj.enrollments.count()
    student_count.short_description = 'Enrolled Students'

    def duration_weeks(self, obj):
        return obj.duration
    duration_weeks.short_description = 'Duration (weeks)'

class PeriodInline(admin.TabularInline):
    model = Period
    extra = 1
    readonly_fields = ['enrolled_count']

@admin.register(Period)
class PeriodAdmin(admin.ModelAdmin):
    list_display = ['name', 'course', 'start_time', 'end_time', 'days_of_week', 'enrolled_count', 'max_students', 'is_full']
    list_filter = ['course', 'days_of_week']
    search_fields = ['name', 'course__title']

    def enrolled_count(self, obj):
        return obj.enrollments.count()
    enrolled_count.short_description = 'Enrolled'

    def is_full(self, obj):
        return obj.enrolled_count >= obj.max_students
    is_full.boolean = True
    is_full.short_description = 'Full'

@admin.register(Enrollment)
class EnrollmentAdmin(admin.ModelAdmin):
    list_display = ['student', 'course', 'period', 'enrolled_at', 'status', 'progress']
    list_filter = ['status', 'enrolled_at', 'course__category', 'period']
    search_fields = ['student__username', 'student__email', 'course__title']
    list_editable = ['status', 'progress']
    date_hierarchy = 'enrolled_at'

    actions = ['mark_completed', 'mark_active', 'remove_enrollment']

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
    list_filter = ['is_approved', 'created_at', 'course__category']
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
    list_filter = BaseUserAdmin.list_filter + ('enrollments__course__category',)

    def enrollment_count(self, obj):
        return obj.enrollments.count()
    enrollment_count.short_description = 'Enrollments'




# Customize admin site headers
admin.site.site_header = "Roshan Administration"
admin.site.site_title = "Roshan Admin"
admin.site.index_title = "Welcome to Roshan Administration"
