from django.contrib.auth.models import AbstractUser
from django.db import models
from django.conf import settings
from django.utils.crypto import get_random_string
from django.core.mail import send_mail
import uuid
from django.db.models.signals import post_save
from django.dispatch import receiver

class User(AbstractUser):
    email = models.EmailField(unique=True)
    first_name = models.CharField(max_length=30)
    last_name = models.CharField(max_length=30)
    username = models.CharField(max_length=50, unique=True)
    avatar = models.ImageField(upload_to="avatars/", blank=True, null=True)
    bio = models.TextField(blank=True)
    github_url = models.URLField(blank=True, null=True)
    linkedin_url = models.URLField(blank=True, null=True)
    phone = models.CharField(max_length=15, blank=True)
    date_joined = models.DateTimeField(auto_now_add=True)
    years_experience = models.IntegerField(default=0)
    instructor_specialties = models.TextField(blank=True)
    is_instructor = models.BooleanField(default=False)
    is_instructor_approved = models.BooleanField(default=False)

    USERNAME_FIELD = 'username'
    REQUIRED_FIELDS = ['email', 'first_name', 'last_name']

    def __str__(self):
        return f"{self.full_name} ({self.email})"

    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}".strip()

    @property
    def can_instruct(self):
        return self.is_instructor and self.is_instructor_approved

    def save(self, *args, **kwargs):
        if not self.avatar:
            self.avatar = f"https://api.dicebear.com/7.x/avataaars/svg?seed={self.email}"
        super().save(*args, **kwargs)


class Instructor(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="instructor_profile")
    specialties = models.TextField(blank=True, help_text="Comma-separated specialties")
    years_experience = models.PositiveIntegerField(null=True, blank=True)
    venue_address = models.TextField(blank=True, help_text="Teaching venue address")
    venue_coordinates = models.CharField(max_length=50, blank=True, help_text="Latitude,Longitude")

    def __str__(self):
        return f"Instructor Profile: {self.user.full_name}"


class Student(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="student_profile")
    enrolled_courses = models.ManyToManyField("courses.Course", blank=True, related_name="students")

    def __str__(self):
        return f"Student Profile: {self.user.full_name}"


class InstructorInvite(models.Model):
    email = models.EmailField(unique=True)
    token = models.UUIDField(default=uuid.uuid4, editable=False, unique=True)
    invited_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="sent_invites"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    accepted = models.BooleanField(default=False)

    def __str__(self):
        return f"Invite for {self.email}"


@receiver(post_save, sender=User)
def create_profiles(sender, instance, created, **kwargs):
    if created:
        if instance.is_instructor:
            Instructor.objects.get_or_create(user=instance)
        else:
            Student.objects.get_or_create(user=instance)

class InstructorMessage(models.Model):
    """Messages from instructors to students"""
    instructor = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='sent_messages')
    course = models.ForeignKey("courses.Course", on_delete=models.CASCADE, related_name='messages')
    period = models.ForeignKey("courses.Period", on_delete=models.CASCADE, related_name='messages', null=True, blank=True)
    title = models.CharField(max_length=200)
    message = models.TextField()
    is_urgent = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.instructor.full_name} - {self.title}"
