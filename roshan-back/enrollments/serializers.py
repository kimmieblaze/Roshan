from rest_framework import serializers
from .models import Enrollment, Achievement, Certificate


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


class PeriodBasicSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    name = serializers.CharField()
    start_time = serializers.TimeField()
    end_time = serializers.TimeField()
    days_of_week = serializers.CharField()
    max_students = serializers.IntegerField()
    enrolled_count = serializers.IntegerField()


class EnrollmentSerializer(serializers.ModelSerializer):
    course = CourseBasicSerializer(read_only=True)
    period = PeriodBasicSerializer(read_only=True)

    class Meta:
        model = Enrollment
        fields = ['id', 'status', 'enrolled_at', 'progress', 'course', 'period']


class AchievementSerializer(serializers.ModelSerializer):
    class Meta:
        model = Achievement
        fields = '__all__'


class CertificateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Certificate
        fields = '__all__'
