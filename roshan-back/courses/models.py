from django.db import models
from django.contrib.auth.models import User
from django.core.validators import MinValueValidator, MaxValueValidator
from django.utils import timezone
from django.conf import settings
from datetime import datetime
import uuid

class Course(models.Model):
    LEVEL_CHOICES = [
        ('beginner', 'Beginner'),
        ('intermediate', 'Intermediate'),
        ('advanced', 'Advanced'),
    ]

    title = models.CharField(max_length=200)
    description = models.TextField()
    duration = models.CharField(max_length=50, blank=True, null=True)
    level = models.CharField(max_length=20, choices=LEVEL_CHOICES)
    price = models.DecimalField(max_digits=8, decimal_places=2, validators=[MinValueValidator(0)])
    prerequisites = models.TextField(blank=True, help_text="Comma-separated list of prerequisites")
    image_upload = models.ImageField(upload_to='course_images/', blank=True, null=True, verbose_name="Upload Image")
    image = models.URLField(blank=True, default="https://images.unsplash.com/photo-1501594907352-04cda38ebc29?w=400&h=250&fit=crop")
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='created_courses', blank=True, null=True)

    def user_can_modify(self, user):
        """Check if user can modify this course"""
        return (
            user.is_staff or
            user == self.instructor or
            user == self.created_by or
            (user.can_instruct and self.instructor == user)
        )

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.title

    @property
    def image_src(self):
        """Return uploaded image URL if exists, otherwise return external URL."""
        if self.image_upload:
            return self.image_upload.url
        return self.image

    @property
    def prerequisites_list(self):
        if self.prerequisites:
            return [p.strip() for p in self.prerequisites.split(',') if p.strip()]
        return []



    def get_student_count(self):
        return self.enrollments.count()

    def get_average_rating(self):
        reviews = self.reviews.filter(is_approved=True)
        if reviews.exists():
            return round(reviews.aggregate(avg=models.Avg('rating'))['avg'], 1)
        return 0.0


from datetime import timedelta

class Period(models.Model):
    DAY_CHOICES = [
        ('Mon', 'Monday'),
        ('Tue', 'Tuesday'),
        ('Wed', 'Wednesday'),
        ('Thu', 'Thursday'),
        ('Fri', 'Friday'),
        ('Sat', 'Saturday'),
        ('Sun', 'Sunday'),
    ]

    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='periods')
    name = models.CharField(max_length=100, help_text="e.g., Morning Batch, Evening Session")
    instructor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        related_name='taught_courses',
        blank=True,
        null=True
    )
    start_date = models.DateField(null=True)   # ✅ new
    end_date = models.DateField(null=True)     # ✅ new
    start_time = models.TimeField()
    end_time = models.TimeField()
    days_of_week = models.CharField(max_length=50, help_text="e.g., Mon,Wed,Fri")
    max_students = models.PositiveIntegerField(default=30)
    venue_name = models.CharField(max_length=200, blank=True, help_text="e.g., Main Campus, Lab A")
    venue_address = models.TextField(blank=True)
    venue_coordinates = models.CharField(max_length=50, blank=True, help_text="lat,lng format")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ['course', 'name']
        ordering = ['start_date', 'start_time']

    def __str__(self):
        return f"{self.course.title} - {self.name}"

    @property
    def enrolled_count(self):
        return self.enrollments.count()

    @property
    def instructor_name(self):
        if self.instructor:
            full_name = f"{self.instructor.first_name} {self.instructor.last_name}".strip()
            return full_name if full_name else self.instructor.username
        return "—"

    @property
    def is_full(self):
        return self.enrolled_count >= self.max_students

    @property
    def formatted_days(self):
        """Return formatted days for display"""
        day_map = dict(self.DAY_CHOICES)
        days = [day.strip() for day in self.days_of_week.split(',')]
        return ', '.join([day_map.get(day, day) for day in days if day])

    @property
    def duration_weeks(self):
        """Calculate duration between start_date and end_date in weeks"""
        if self.start_date and self.end_date:
            delta = self.end_date - self.start_date
            return (delta.days // 7) or 1  # at least 1 week
        return None


class Review(models.Model):
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='reviews')
    student = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='reviews')
    rating = models.PositiveIntegerField(validators=[MinValueValidator(1), MaxValueValidator(5)])
    comment = models.TextField()
    is_approved = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ['course', 'student']
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.student.username} - {self.course.title} ({self.rating}⭐)"

    @property
    def student_name(self):
        return f"{self.student.first_name} {self.student.last_name}".strip() or self.student.username
