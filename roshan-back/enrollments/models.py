from django.db import models
from django.contrib.auth.models import User
from django.core.validators import MinValueValidator, MaxValueValidator
from django.utils import timezone
from django.conf import settings
from datetime import datetime
import uuid

class Achievement(models.Model):
    student = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="achievements")
    course = models.ForeignKey("courses.Course", on_delete=models.CASCADE, related_name="achievements", null=True)
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    awarded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-awarded_at"]

    def __str__(self):
        return f"{self.title} - {self.student}"


class Enrollment(models.Model):
    STATUS_CHOICES = [
        ("active", "Active"),
        ("completed", "Completed"),
        ("dropped", "Dropped"),
    ]

    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="enrollments"
    )
    period = models.ForeignKey(
        "courses.Period",
        on_delete=models.CASCADE,
        related_name="enrollments"
    )
    date_enrolled = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="active")
    progress = models.PositiveIntegerField(
        default=0,
        help_text="Progress percentage (0–100)"
    )

    class Meta:
        unique_together = ("student", "period")
        ordering = ["-date_enrolled"]

    def __str__(self):
        return f"{self.student} enrolled in {self.period} ({self.progress}%)"

class Category(models.Model):
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name_plural = "Categories"
        ordering = ['name']

    def __str__(self):
        return self.name



class InstructorCertificate(models.Model):
    """Certificates awarded by instructors to students"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    student = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='instructor_certificates')
    instructor = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='awarded_certificates')
    course = models.ForeignKey("courses.Course", on_delete=models.CASCADE)
    enrollment = models.OneToOneField('enrollments.Enrollment', on_delete=models.CASCADE)
    certificate_text = models.TextField(help_text="Custom certificate text")
    issued_at = models.DateTimeField(auto_now_add=True)
    is_verified = models.BooleanField(default=True)

    class Meta:
        unique_together = ['student', 'course', 'instructor']

    def __str__(self):
        return f"Certificate for {self.student.full_name} - {self.course.title}"



