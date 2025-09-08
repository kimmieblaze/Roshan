from rest_framework import serializers
from .models import Enrollment, Achievement, InstructorCertificate
from courses.models import Period
from courses.serializers import PeriodSerializer, CourseListSerializer


class CourseBasicSerializer(serializers.Serializer):
    id = serializers.CharField()
    title = serializers.CharField()
    description = serializers.CharField()
    instructor_name = serializers.CharField()
    duration = serializers.CharField()
    image = serializers.URLField()
    start_date = serializers.DateField()
    end_date = serializers.DateField()
    price = serializers.DecimalField(max_digits=8, decimal_places=2)
    level = serializers.CharField()



class EnrollmentSerializer(serializers.ModelSerializer):
    period = PeriodSerializer(read_only=True)   # single Period, not many
    course = serializers.SerializerMethodField()  # derive from period.course

    class Meta:
        model = Enrollment
        fields = ["id", "student", "status", "date_enrolled", "period", "course"]

    def get_course(self, obj):
        if obj.period and obj.period.course:
            return CourseBasicSerializer(obj.period.course).data
        return None

class AchievementSerializer(serializers.ModelSerializer):
    class Meta:
        model = Achievement
        fields = '__all__'


class InstructorCertificateSerializer(serializers.ModelSerializer):
    class Meta:
        model = InstructorCertificate
        fields = '__all__'
