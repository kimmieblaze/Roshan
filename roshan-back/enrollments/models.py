from django.db import models
from django.contrib.auth import get_user_model

User = get_user_model()


class Enrollment(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('enrolled', 'Enrolled'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
    ]

    student = models.ForeignKey(
        User, on_delete=models.CASCADE, related_name='enrollments'
    )
    course = models.ForeignKey(
        'courses.Course', on_delete=models.CASCADE, related_name='enrollments'
    )
    period = models.ForeignKey(
        'courses.Period', on_delete=models.CASCADE, related_name='enrollments'
    )
    status = models.CharField(
        max_length=20, choices=STATUS_CHOICES, default='enrolled'
    )
    enrolled_at = models.DateTimeField(auto_now_add=True)
    progress = models.PositiveIntegerField(
        default=0, help_text="Progress percentage (0-100)"
    )

    class Meta:
        unique_together = ['student', 'course']
        ordering = ['-enrolled_at']

    def __str__(self):
        return f"{self.student.get_full_name()} - {self.course.title}"


class Achievement(models.Model):
    ACHIEVEMENT_TYPES = [
        ('completion', 'Course Completion'),
        ('excellence', 'Excellence Award'),
        ('participation', 'Active Participation'),
        ('milestone', 'Milestone Achievement'),
    ]

    student = models.ForeignKey(
        User, on_delete=models.CASCADE, related_name='achievements'
    )
    enrollment = models.ForeignKey(
        Enrollment, on_delete=models.CASCADE, related_name='achievements'
    )
    type = models.CharField(max_length=20, choices=ACHIEVEMENT_TYPES)
    title = models.CharField(max_length=200)
    description = models.TextField()
    earned_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.student.get_full_name()} - {self.title}"


class Certificate(models.Model):
    enrollment = models.OneToOneField(
        Enrollment, on_delete=models.CASCADE, related_name='certificate'
    )
    certificate_id = models.CharField(max_length=100, unique=True)
    issued_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Certificate {self.certificate_id} - {self.enrollment.course.title}"

    def save(self, *args, **kwargs):
        if not self.certificate_id:
            import uuid
            self.certificate_id = str(uuid.uuid4())[:8].upper()
        super().save(*args, **kwargs)
