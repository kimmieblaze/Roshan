from django.db import models
from django.contrib.auth.models import User
from django.core.validators import MinValueValidator, MaxValueValidator
from django.utils import timezone
from django.conf import settings
from enrollments.models import Enrollment
from datetime import datetime



class Category(models.Model):
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name_plural = "Categories"
        ordering = ['name']

    def __str__(self):
        return self.name


class Course(models.Model):
    LEVEL_CHOICES = [
        ('beginner', 'Beginner'),
        ('intermediate', 'Intermediate'),
        ('advanced', 'Advanced'),
    ]

    title = models.CharField(max_length=200)
    description = models.TextField()
    category = models.ForeignKey(Category, on_delete=models.CASCADE, related_name='courses')
    instructor = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='taught_courses')
    level = models.CharField(max_length=20, choices=LEVEL_CHOICES)
    price = models.DecimalField(max_digits=8, decimal_places=2, validators=[MinValueValidator(0)])
    prerequisites = models.TextField(blank=True, help_text="Comma-separated list of prerequisites")
    image_upload = models.ImageField(upload_to='course_images/', blank=True, null=True, verbose_name="Upload Image")
    image = models.URLField(blank=True, default="https://images.unsplash.com/photo-1501594907352-04cda38ebc29?w=400&h=250&fit=crop")
    start_date = models.DateField()
    end_date = models.DateField()
    schedule = models.CharField(max_length=200)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    duration = models.IntegerField(blank=True, null=True)  # Add this to store in DB

    def save(self, *args, **kwargs):
        if self.start_date and self.end_date:
            days = abs((self.end_date - self.start_date).days)
            self.duration = days // 7
        super().save(*args, **kwargs)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.title

    # Keep these as properties (not annotated in queries)
    @property
    def image_src(self):
        """Return uploaded image URL if exists, otherwise return external URL."""
        if self.image_upload:
            return self.image_upload.url
        return self.image_url

    @property
    def prerequisites_list(self):
        if self.prerequisites:
            return [p.strip() for p in self.prerequisites.split(',') if p.strip()]
        return []

    @property
    def instructor_name(self):
        return f"{self.instructor.first_name} {self.instructor.last_name}".strip() or self.instructor.username

    @property
    def category_name(self):
        return self.category.name

    # Helper methods for when we need to compute these without annotations
    def get_student_count(self):
        return self.enrollments.count()

    def get_average_rating(self):
        reviews = self.reviews.filter(is_approved=True)
        if reviews.exists():
            return round(reviews.aggregate(avg=models.Avg('rating'))['avg'], 1)
        return 0.0


class Period(models.Model):
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='periods')
    name = models.CharField(max_length=100)
    start_time = models.TimeField()
    end_time = models.TimeField()
    days_of_week = models.CharField(max_length=50)
    max_students = models.PositiveIntegerField(default=30)

    class Meta:
        unique_together = ['course', 'name']

    def __str__(self):
        return f"{self.course.title} - {self.name}"

    @property
    def enrolled_count(self):
        return self.enrollments.count()

    @property
    def is_full(self):
        return self.enrolled_count >= self.max_students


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
