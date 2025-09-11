from django.shortcuts import render
from django.contrib.auth.models import User
from rest_framework import generics, status, permissions
from rest_framework.decorators import api_view, permission_classes, parser_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.token_blacklist.models import BlacklistedToken
from django.contrib.auth import get_user_model
from .serializers import UserSerializer, RegisterSerializer, LoginSerializer, InstructorInviteSerializer, InstructorProfileSerializer, InstructorMessageSerializer
from rest_framework.permissions import IsAdminUser
from django.core.mail import send_mail
from django.conf import settings
from .models import InstructorInvite
from django.core.mail import send_mail
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from django.views import View
import logging
from .models import InstructorMessage
from courses.serializers import CourseDetailSerializer
from courses.models import Course
from courses.serializers import CourseListSerializer
from rest_framework.parsers import MultiPartParser, FormParser
from .serializers import InstructorProfileSerializer



logger = logging.getLogger(__name__)
User = get_user_model()


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        # Generate tokens
        refresh = RefreshToken.for_user(user)

        return Response({
            'user': UserSerializer(user).data,
            'tokens': {
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            }
        }, status=status.HTTP_201_CREATED)


class LoginView(generics.GenericAPIView):
    serializer_class = LoginSerializer
    permission_classes = [AllowAny]

    def post(self, request, *args, **kwargs):
        try:
            serializer = self.get_serializer(data=request.data)
            serializer.is_valid(raise_exception=True)
            user = serializer.validated_data['user']

            # Generate tokens
            refresh = RefreshToken.for_user(user)

            return Response({
                'user': UserSerializer(user).data,
                'tokens': {
                    'refresh': str(refresh),
                    'access': str(refresh.access_token),
                }
            })
        except Exception as e:
            logger.error(f"Login error: {str(e)}")
            return Response(
                {'error': 'Login failed. Please check your credentials.'},
                status=status.HTTP_400_BAD_REQUEST
            )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def profile(request):
    serializer = UserSerializer(request.user)
    return Response(serializer.data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout(request):
    try:
        refresh_token = request.data.get("refresh")
        if refresh_token:
            token = RefreshToken(refresh_token)
            token.blacklist()
        return Response({'message': 'Successfully logged out'}, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({'error': 'Invalid token'}, status=status.HTTP_400_BAD_REQUEST)

@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def update_profile(request):
    """Update user profile with security checks"""
    serializer = UserSerializer(request.user, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=400)


class InviteInstructorView(generics.CreateAPIView):
    serializer_class = InstructorInviteSerializer
    permission_classes = [permissions.IsAdminUser]

    def perform_create(self, serializer):
        invite = serializer.save(invited_by=self.request.user)
        invite_link = f"{settings.FRONTEND_URL}/instructor/invite/{invite.token}/"

        # Send email
        send_mail(
            subject="Instructor Invitation - Roshan Data Training Institute",
            message=f"""
You have been invited to join Roshan Data Training Institute as an instructor.

Click the link below to accept your invitation and create your account:
{invite_link}

This invitation will expire in 7 days.

Best regards,
Roshan Team
            """.strip(),
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[invite.email],
            fail_silently=False,
        )
        return invite

    def create(self, request, *args, **kwargs):
        try:
            serializer = self.get_serializer(data=request.data)
            serializer.is_valid(raise_exception=True)
            invite = self.perform_create(serializer)
            return Response({"message": "Invitation sent successfully"}, status=status.HTTP_201_CREATED)
        except Exception as e:
            logger.error(f"Invite error: {str(e)}")
            return Response({"error": "Failed to send invitation"}, status=status.HTTP_400_BAD_REQUEST)


@method_decorator(csrf_exempt, name="dispatch")
class AcceptInviteView(View):
    def post(self, request, token):
        import json
        try:
            body = json.loads(request.body)
            invite = InstructorInvite.objects.get(token=token, accepted=False)

            # Create user with proper validation
            username = body.get("username")
            email = invite.email
            first_name = body.get("first_name")
            last_name = body.get("last_name")
            password = body.get("password")

            # Validate required fields
            if not all([username, first_name, last_name, password]):
                return JsonResponse({"error": "All fields are required"}, status=400)

            # Check if username already exists
            if User.objects.filter(username=username).exists():
                return JsonResponse({"error": "Username already exists"}, status=400)

            # Create the user
            user = User.objects.create_user(
                username=username,
                email=email,
                first_name=first_name,
                last_name=last_name,
                password=password,
                is_instructor=True,
                is_instructor_approved=True  # Auto-approve invited instructors
            )

            # Mark invite as accepted
            invite.accepted = True
            invite.save()

            logger.info(f"Instructor account created for {email}")

            return JsonResponse({
                "success": True,
                "message": "Instructor account created successfully! You can now log in with your credentials."
            }, status=201)

        except InstructorInvite.DoesNotExist:
            return JsonResponse({"error": "Invalid or expired invite"}, status=400)
        except Exception as e:
            logger.error(f"Accept invite error: {str(e)}")
            return JsonResponse({"error": "Failed to create account. Please try again."}, status=400)

@api_view(["GET"])
@permission_classes([AllowAny])
def verify_invite(request, token):
    try:
        invite = InstructorInvite.objects.get(token=token, accepted=False)
        return Response({
            "valid": True,
            "email": invite.email,
            "invited_by": invite.invited_by.email,
            "created_at": invite.created_at,
        })
    except InstructorInvite.DoesNotExist:
        return Response(
            {"valid": False, "error": "Invalid or expired invite"},
            status=status.HTTP_400_BAD_REQUEST
        )

@api_view(['GET'])
@permission_classes([AllowAny])
def instructors_list(request):
    """Get list of all approved instructors"""
    instructors = User.objects.filter(
        is_instructor=True,
        is_instructor_approved=True,
    ).select_related().prefetch_related('taught_courses')

    serializer = InstructorProfileSerializer(instructors, many=True)
    return Response(serializer.data)

@api_view(['GET'])
@permission_classes([AllowAny])
def instructor_profile(request, instructor_id):
    """Get specific instructor profile"""
    try:
        instructor = User.objects.get(
            id=instructor_id,
            is_instructor=True,
            is_instructor_approved=True,
        )
        serializer = InstructorProfileSerializer(instructor)
        return Response(serializer.data)
    except User.DoesNotExist:
        return Response({'error': 'Instructor not found'}, status=404)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def instructor_me(request):
    user = request.user
    if not user.is_instructor:
        return Response(
            {"detail": "You are not an instructor."},
            status=status.HTTP_403_FORBIDDEN
        )

    serializer = InstructorProfileSerializer(user)
    return Response(serializer.data)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def instructor_messages(request):
    """Return messages sent by this instructor"""
    if not request.user.can_instruct:
        return Response({"error": "Not authorized"}, status=403)

    messages = InstructorMessage.objects.filter(instructor=request.user)
    data = [{
        "id": m.id,
        "course": m.course.title,
        "period": m.period.name if m.period else None,
        "title": m.title,
        "message": m.message,
        "is_urgent": m.is_urgent,
        "created_at": m.created_at,
    } for m in messages]

    return Response(data)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def student_messages(request):
    """Get messages for student from instructors"""
    # Get enrollments for the student
    enrollments = Enrollment.objects.filter(
        student=request.user,
        status='enrolled'
    ).select_related('course', 'period')

    messages = InstructorMessage.objects.filter(
        course__in=[e.course for e in enrollments]
    ).select_related('instructor', 'course', 'period').order_by('-created_at')[:20]

    return Response(InstructorMessageSerializer(messages, many=True).data)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def instructor_courses(request):
    if not request.user.is_instructor:
        return Response({'error': 'Not an instructor'}, status=403)
    courses = Course.objects.filter(instructor=request.user)
    return Response(CourseListSerializer(courses, many=True).data)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def instructor_students(request):
    """List all students enrolled in this instructor’s courses"""
    if not request.user.can_instruct:
        return Response({"error": "Not authorized"}, status=403)

    courses = Course.objects.filter(instructor=request.user)
    students = set()
    for c in courses:
        for s in c.students.all():
            students.add(s)

    data = [{
        "id": s.user.id,
        "full_name": s.user.full_name,
        "email": s.user.email,
        "phone": s.user.phone,
        "enrolled_courses": [c.title for c in s.enrolled_courses.all()]
    } for s in students]

    return Response(data)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def instructor_schedule(request):
    """Return teaching schedule for this instructor"""
    if not request.user.can_instruct:
        return Response({"error": "Not authorized"}, status=403)

    periods = Period.objects.filter(course__instructor=request.user)
    data = [{
        "id": p.id,
        "course": p.course.title,
        "name": p.name,
        "start_date": p.start_date,
        "end_date": p.end_date,
        "days": p.days,  # e.g. "Mon-Fri"
        "time": f"{p.start_time} - {p.end_time}"
    } for p in periods]

    return Response(data)

@api_view(['GET', 'PUT'])
@permission_classes([IsAuthenticated])
def instructor_settings(request):
    """Get/update instructor settings (bio, avatar, specialties, etc.)"""
    if not request.user.can_instruct:
        return Response({"error": "Not authorized"}, status=403)

    if request.method == "GET":
        return Response({
            "full_name": request.user.full_name,
            "email": request.user.email,
            "bio": request.user.bio,
            "avatar": request.user.avatar,
            "specialties": request.user.instructor_profile.specialties,
            "years_experience": request.user.instructor_profile.years_experience,
        })

    elif request.method == "PUT":
        avatar = request.data.get("avatar")
        bio = request.data.get("bio")
        specialties = request.data.get("specialties")
        years_experience = request.data.get("years_experience")

        if avatar:
            request.user.avatar = avatar
        if bio:
            request.user.bio = bio
        request.user.save()

        profile = request.user.instructor_profile
        if specialties is not None:
            profile.specialties = specialties
        if years_experience is not None:
            profile.years_experience = years_experience
        profile.save()

        return Response({"success": "Profile updated"})

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def send_instructor_message(request):
    """Send message to students - instructor only"""
    if not request.user.can_instruct:
        return Response({'error': 'Only instructors can send messages'}, status=403)

    course_id = request.data.get('course_id')
    period_id = request.data.get('period_id')
    title = request.data.get('title')
    message_text = request.data.get('message')
    is_urgent = request.data.get('is_urgent', False)

    if not all([course_id, title, message_text]):
        return Response({'error': 'Course ID, title, and message are required'}, status=400)

    course = get_object_or_404(Course, id=course_id, instructor=request.user)
    period = None
    if period_id:
        period = get_object_or_404(Period, id=period_id, course=course)

    message = InstructorMessage.objects.create(
        instructor=request.user,
        course=course,
        period=period,
        title=title,
        message=message_text,
        is_urgent=is_urgent
    )

    return Response({
        'message': 'Message sent successfully',
        'message_id': message.id
    }, status=201)


def get_client_ip(request):
    x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
    if x_forwarded_for:
        ip = x_forwarded_for.split(',')[0]
    else:
        ip = request.META.get('REMOTE_ADDR')
    return ip



@api_view(['POST'])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser, FormParser])
def upload_avatar(request):
    """Upload/update user avatar (image file)"""
    file_obj = request.FILES.get("avatar")

    if not file_obj:
        return Response({"error": "No file uploaded"}, status=400)

    request.user.avatar = file_obj
    request.user.save()

    return Response({
        "success": True,
        "avatar": request.user.avatar.url
    })
