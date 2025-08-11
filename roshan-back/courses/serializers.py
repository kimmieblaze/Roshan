from rest_framework import serializers
from .models import Course, Category, Review, Period
from accounts.serializers import UserSerializer
from django.utils.timezone import now


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id', 'name', 'description']


class PeriodSerializer(serializers.ModelSerializer):
    enrolled_count = serializers.ReadOnlyField()
    is_full = serializers.ReadOnlyField()

    class Meta:
        model = Period
        fields = ['id', 'name', 'start_time', 'end_time', 'days_of_week',
                 'max_students', 'enrolled_count', 'is_full']


class ReviewSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.full_name', read_only=True)

    class Meta:
        model = Review
        fields = ['id', 'rating', 'comment', 'created_at', 'student_name']


class CourseListSerializer(serializers.ModelSerializer):
    instructor_name = serializers.CharField(source='instructor.full_name', read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)
    # These will come from annotations in the view
    student_count = serializers.IntegerField(read_only=True)
    average_rating = serializers.FloatField(read_only=True)

    class Meta:
        model = Course
        fields = ['id', 'title', 'description', 'instructor_name', 'category_name',
                 'level', 'duration', 'price', 'image', 'image_upload', 'start_date', 'end_date',
                 'schedule', 'average_rating', 'student_count']


class CourseDetailSerializer(serializers.ModelSerializer):
    instructor = UserSerializer(read_only=True)
    category = CategorySerializer(read_only=True)
    student_count = serializers.IntegerField(read_only=True)
    average_rating = serializers.FloatField(read_only=True)
    prerequisites_list = serializers.ReadOnlyField()
    reviews = serializers.SerializerMethodField()
    periods = PeriodSerializer(many=True, read_only=True)

    class Meta:
        model = Course
        fields = ['id', 'title', 'description', 'instructor', 'category',
                 'level', 'duration', 'price', 'image', 'image_upload', 'start_date', 'end_date',
                 'schedule', 'prerequisites_list', 'average_rating', 'student_count',
                 'reviews', 'periods', 'created_at']

    def get_reviews(self, obj):
        approved_reviews = obj.reviews.filter(is_approved=True).order_by('-created_at')[:10]
        return ReviewSerializer(approved_reviews, many=True).data
