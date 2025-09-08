from rest_framework import serializers
from .models import Course, Review, Period
from accounts.serializers import UserSerializer

class PeriodSerializer(serializers.ModelSerializer):
    enrolled_count = serializers.ReadOnlyField()
    is_full = serializers.ReadOnlyField()
    formatted_days = serializers.ReadOnlyField()
    instructor = UserSerializer(read_only=True)
    students = serializers.SerializerMethodField()  # NEW

    class Meta:
        model = Period
        fields = [
            'id', 'name', 'start_time', 'end_time', 'start_date',
            'end_date', 'days_of_week', 'formatted_days',
            'max_students', 'enrolled_count', 'is_full',
            'venue_name', 'venue_address', 'venue_coordinates',
            'instructor', 'students'   # NEW
        ]

    def get_students(self, obj):
        # select related to reduce queries
        qs = obj.enrollments.select_related("student").all()
        students = [enrollment.student for enrollment in qs]
        return UserSerializer(students, many=True).data

class PeriodInstructorSerializer(serializers.ModelSerializer):
    """Lightweight instructor serializer for listing under courses"""
    instructor_name = serializers.CharField(source="instructor.full_name", read_only=True)
    instructor_id = serializers.IntegerField(source="instructor.id", read_only=True)

    class Meta:
        model = Period
        fields = ["id", "instructor_id", "instructor_name"]


class CourseListSerializer(serializers.ModelSerializer):
    instructors = serializers.SerializerMethodField()
    student_count = serializers.IntegerField(read_only=True)
    average_rating = serializers.FloatField(read_only=True)
    image_upload = serializers.SerializerMethodField()

    class Meta:
        model = Course
        fields = [
            "id",
            "title",
            "description",
            "instructors",   # 👈 list of instructors instead of single instructor_name
            "level",
            "duration",
            "price",
            "image",
            "image_upload",
            "average_rating",
            "student_count",
        ]

    def get_instructors(self, obj):
        # Return distinct instructors from all periods of this course
        instructors = (
            obj.periods.select_related("instructor")
            .values("instructor__id", "instructor__first_name", "instructor__last_name")
            .distinct()
        )
        return [
            {
                "id": inst["instructor__id"],
                "name": f"{inst['instructor__first_name']} {inst['instructor__last_name']}".strip(),
            }
            for inst in instructors if inst["instructor__id"]
        ]

    def get_image_upload(self, obj):
        if obj.image_upload:
            request = self.context.get("request")
            if request:
                return request.build_absolute_uri(obj.image_upload.url)
            return obj.image_upload.url
        return obj.image


class CourseDetailSerializer(serializers.ModelSerializer):
    instructors = serializers.SerializerMethodField()
    student_count = serializers.IntegerField(read_only=True)
    average_rating = serializers.FloatField(read_only=True)
    prerequisites_list = serializers.ReadOnlyField()
    reviews = serializers.SerializerMethodField()
    periods = serializers.SerializerMethodField()
    image_upload = serializers.SerializerMethodField()

    class Meta:
        model = Course
        fields = [
            "id",
            "title",
            "description",
            "instructors",  # 👈 list of instructors
            "level",
            "duration",
            "price",
            "image",
            "image_upload",
            "prerequisites_list",
            "average_rating",
            "student_count",
            "reviews",
            "periods",
            "created_at",
        ]

    def get_instructors(self, obj):
        instructors = (
            obj.periods.select_related("instructor")
            .values("instructor__id", "instructor__first_name", "instructor__last_name")
            .distinct()
        )
        return [
            {
                "id": inst["instructor__id"],
                "name": f"{inst['instructor__first_name']} {inst['instructor__last_name']}".strip(),
            }
            for inst in instructors if inst["instructor__id"]
        ]

    def get_reviews(self, obj):
        approved_reviews = (
            obj.reviews.filter(is_approved=True)
            .select_related("student")
            .order_by("-created_at")[:10]
        )
        return ReviewSerializer(approved_reviews, many=True).data

    def get_periods(self, obj):
        periods = obj.periods.select_related("instructor").all()
        return [
            {
                "id": p.id,
                "name": p.name,
                "start_time": p.start_time,
                "end_time": p.end_time,
                "days_of_week": p.days_of_week,
                "max_students": p.max_students,
                "student_count": p.enrollments.count(),
                "instructor": {
                    "id": p.instructor.id,
                    "name": p.instructor.full_name,
                }
                if p.instructor else None,
            }
            for p in periods
        ]

    def get_image_upload(self, obj):
        if obj.image_upload:
            request = self.context.get("request")
            if request:
                return request.build_absolute_uri(obj.image_upload.url)
            return obj.image_upload.url
        return obj.image

class ReviewSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.full_name', read_only=True)

    class Meta:
        model = Review
        fields = ['id', 'rating', 'comment', 'created_at', 'student_name']

class PeriodCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Period
        fields = ['name', 'start_time', 'end_time', 'days_of_week', 'max_students',
                 'venue_name', 'venue_address', 'venue_coordinates']

    def validate(self, data):
        if data['start_time'] >= data['end_time']:
            raise serializers.ValidationError("End time must be after start time")

        # Validate days_of_week format
        valid_days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
        days = [day.strip() for day in data['days_of_week'].split(',')]
        for day in days:
            if day not in valid_days:
                raise serializers.ValidationError(f"Invalid day: {day}")

        return data
