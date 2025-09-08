from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Enrollment, Achievement, InstructorCertificate
from .serializers import EnrollmentSerializer, AchievementSerializer, InstructorCertificateSerializer


class EnrollmentViewSet(viewsets.ModelViewSet):
    serializer_class = EnrollmentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        # enrollment → period → course (we need both for schedule)
        return (
            Enrollment.objects.filter(student=self.request.user)
            .select_related('period', 'period__course')
        )

    @action(detail=False, methods=['get'])
    def schedule(self, request):
        """Get enrollment schedule with expanded course and period data"""
        enrollments = self.get_queryset().filter(status__in=['active', 'completed'])

        schedule_data = []
        for enrollment in enrollments:
            course = enrollment.period.course
            period = enrollment.period

            schedule_data.append({
                'id': enrollment.id,
                'status': enrollment.status,
                'date_enrolled': enrollment.date_enrolled,
                'course': {
                    'id': course.id,
                    'title': course.title,
                    'description': course.description,
                    'duration': getattr(course, "duration", None),
                    'image': getattr(course, "image", None),
                    'price': getattr(course, "price", None),
                    'level': getattr(course, "level", None),
                    'instructor': {
                        "id": course.instructor.id if course.instructor else None,
                        "name": f"{course.instructor.first_name} {course.instructor.last_name}"
                        if course.instructor else None,
                    },
                },
                'period': {
                    'id': period.id,
                    'title': period.title,
                    'venue': period.venue,
                    'start_date': period.start_date,
                    'end_date': period.end_date,
                }
            })

        return Response(schedule_data)


class AchievementViewSet(viewsets.ModelViewSet):
    serializer_class = AchievementSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Achievement.objects.filter(student=self.request.user)


class InstructorCertificateViewSet(viewsets.ModelViewSet):
    serializer_class = InstructorCertificateSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return InstructorCertificate.objects.filter(enrollment__student=self.request.user)
