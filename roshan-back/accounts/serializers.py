from rest_framework import serializers
from django.contrib.auth import get_user_model, authenticate
from django.contrib.auth.password_validation import validate_password
from .models import InstructorInvite, InstructorMessage
from enrollments.models import Enrollment
from courses.models import Course
from accounts.models import Student

User = get_user_model()

class UserSerializer(serializers.ModelSerializer):
    full_name = serializers.ReadOnlyField()

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name',
                 'full_name', 'avatar', 'bio', 'is_instructor', 'can_instruct']

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, validators=[validate_password])
    password_confirm = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ['username', 'email', 'first_name', 'last_name', 'password', 'password_confirm']

    def validate(self, attrs):
        if attrs['password'] != attrs['password_confirm']:
            raise serializers.ValidationError("Passwords don't match")

        # Check if username already exists
        if User.objects.filter(username=attrs['username']).exists():
            raise serializers.ValidationError({"username": "Username already exists"})

        # Check if email already exists
        if User.objects.filter(email=attrs['email']).exists():
            raise serializers.ValidationError({"email": "Email already exists"})

        return attrs

    def create(self, validated_data):
        validated_data.pop('password_confirm')
        user = User.objects.create_user(**validated_data)
        return user

class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        email = attrs.get('email')
        password = attrs.get('password')

        if email and password:
            # Try to find user by email first
            try:
                user_obj = User.objects.get(email=email)
                # Use username for authentication since that's the USERNAME_FIELD
                user = authenticate(username=user_obj.username, password=password)
            except User.DoesNotExist:
                user = None

            if not user:
                raise serializers.ValidationError('Invalid email or password')
            if not user.is_active:
                raise serializers.ValidationError('User account is disabled')

            attrs['user'] = user
            return attrs
        else:
            raise serializers.ValidationError('Must include email and password')

class InstructorInviteSerializer(serializers.ModelSerializer):
    class Meta:
        model = InstructorInvite
        fields = ['email']

    def validate_email(self, value):
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError("User with this email already exists")
        return value

class InstructorProfileSerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()
    course_count = serializers.SerializerMethodField()
    student_count = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'full_name',
                 'avatar', 'bio', 'github_url', 'linkedin_url', 'instructor_specialties',
                 'years_experience', 'course_count', 'student_count', 'date_joined']

    def get_full_name(self, obj):
        return obj.full_name

    def get_courses(self, obj):
        courses = Course.objects.filter(periods__instructor=obj).distinct()
        return [{'id': c.id, 'title': c.title, 'students': c.enrollments.count()} for c in courses]

    def get_course_count(self, obj):
        # Count distinct courses across all periods this instructor teaches
        return Course.objects.filter(periods__instructor=obj).distinct().count()

    def get_student_count(self, obj):
        # Count unique students across all courses taught by this instructor
        return Student.objects.filter(
            enrolled_courses__periods__instructor=obj
        ).distinct().count()

    def get_instructor_specialties(self, obj):
        if obj.instructor_specialties:
            # Convert string with line breaks into a list
            return [s.strip() for s in obj.instructor_specialties.splitlines() if s.strip()]
        return []

class InstructorMessageSerializer(serializers.ModelSerializer):
    instructor_name = serializers.CharField(source='instructor.full_name', read_only=True)
    course_title = serializers.CharField(source='course.title', read_only=True)
    period_name = serializers.CharField(source='period.name', read_only=True)

    class Meta:
        model = InstructorMessage
        fields = ['id', 'instructor_name', 'course_title', 'period_name', 'title',
                 'message', 'is_urgent', 'created_at']
