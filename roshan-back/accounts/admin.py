from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User, InstructorInvite
from .models import User, Instructor, Student, InstructorInvite
from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User, InstructorInvite

@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ("email", "full_name", "is_instructor", "is_instructor_approved", "is_staff", "date_joined")
    list_filter = ("is_instructor", "is_instructor_approved", "is_staff", "is_superuser")
    search_fields = ("email", "first_name", "last_name")
    ordering = ("-date_joined",)
    actions = ["approve_instructors", "revoke_instructors"]

    readonly_fields = ("last_login", "date_joined")

    fieldsets = (
        (None, {"fields": ("email", "password")}),
        ("Personal info", {"fields": ("first_name", "last_name", "avatar", "bio", "phone")}),
        ("Socials", {"fields": ("github_url", "linkedin_url")}),
        ("Instructor Details", {"fields": ("is_instructor", "is_instructor_approved", "instructor_specialties", "years_experience")}),
        ("Permissions", {"fields": ("is_active", "is_staff", "is_superuser", "groups", "user_permissions")}),
        ("Important dates", {"fields": ("last_login", "date_joined")}),
    )
    add_fieldsets = (
        (None, {
            "classes": ("wide",),
            "fields": ("email", "first_name", "last_name", "password1", "password2", "is_instructor", "is_staff"),
        }),
    )

    def approve_instructors(self, request, queryset):
        """Mark selected users as approved instructors."""
        updated = queryset.filter(is_instructor=True, is_instructor_approved=False).update(is_instructor_approved=True)
        self.message_user(request, f"{updated} instructor(s) successfully approved.")

    approve_instructors.short_description = "Approve selected instructors"

    def revoke_instructors(self, request, queryset):
        """Revoke instructor approval."""
        updated = queryset.filter(is_instructor=True, is_instructor_approved=True).update(is_instructor_approved=False)
        self.message_user(request, f"{updated} instructor(s) approval revoked.")

    revoke_instructors.short_description = "Revoke instructor approval"

@admin.register(Instructor)
class InstructorProfileAdmin(admin.ModelAdmin):
    list_display = ("user", "specialties", "years_experience")
    search_fields = ("user__email", "user__username")


@admin.register(Student)
class StudentProfileAdmin(admin.ModelAdmin):
    list_display = ("user",)
    search_fields = ("user__email", "user__username")

@admin.register(InstructorInvite)
class InstructorInviteAdmin(admin.ModelAdmin):
    list_display = ("email", "token", "accepted", "invited_by", "created_at")
    list_filter = ("accepted", "created_at")
    search_fields = ("email", "invited_by__email")
