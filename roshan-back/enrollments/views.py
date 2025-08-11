from django.shortcuts import render
from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Enrollment, Achievement, Certificate
from .serializers import EnrollmentSerializer, AchievementSerializer, CertificateSerializer


class EnrollmentViewSet(viewsets.ModelViewSet):
    serializer_class = EnrollmentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Enrollment.objects.filter(student=self.request.user).select_related('course', 'period')

    @action(detail=False, methods=['get'])
    def schedule(self, request):
        """Get enrollment schedule with expanded course and period data"""
        enrollments = self.get_queryset().filter(status__in=['enrolled', 'completed'])

        schedule_data = []
        for enrollment in enrollments:
            schedule_data.append({
                'id': enrollment.id,
                'status': enrollment.status,
                'enrolled_at': enrollment.enrolled_at,
                'progress': enrollment.progress,
                'course': {
                    'id': enrollment.course.id,
                    'title': enrollment.course.title,
                    'description': enrollment.course.description,
                    'instructor_name': enrollment.course.instructor_name,
                    'duration': enrollment.course.duration,
                    'image': enrollment.course.image,
                    'start_date': enrollment.course.start_date,
                    'end_date': enrollment.course.end_date,
                    'price': enrollment.course.price,
                    'level': enrollment.course.level,
                },
                'period': {
                    'id': enrollment.period.id,
                    'name': enrollment.period.name,
                    'start_time': enrollment.period.start_time,
                    'end_time': enrollment.period.end_time,
                    'days_of_week': enrollment.period.days_of_week,
                    'max_students': enrollment.period.max_students,
                    'enrolled_count': enrollment.period.enrolled_count,
                }
            })

        return Response(schedule_data)


class AchievementViewSet(viewsets.ModelViewSet):
    serializer_class = AchievementSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Achievement.objects.filter(student=self.request.user)


class CertificateViewSet(viewsets.ModelViewSet):
    serializer_class = CertificateSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Certificate.objects.filter(enrollment__student=self.request.user)
