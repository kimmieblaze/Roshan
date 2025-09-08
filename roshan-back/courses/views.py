from rest_framework import generics, filters, status
from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, IsAuthenticatedOrReadOnly, AllowAny
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Q, Avg, Count, Case, When, FloatField, Prefetch
from django.shortcuts import get_object_or_404
from django.core.cache import cache
from .models import Course, Period, Review
from .models import Course
from enrollments.models import Enrollment   # adjust this path to match your project
from .serializers import (
    CourseListSerializer, CourseDetailSerializer,
    PeriodSerializer, PeriodCreateSerializer, ReviewSerializer
)
from monitoring.models import UserActivity
import logging

logger = logging.getLogger(__name__)


class CourseListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = CourseListSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]

    # ✅ remove 'instructor' since Course has no direct instructor field
    filterset_fields = ['level', 'periods__instructor']

    search_fields = [
        'title',
        'description',
        'periods__instructor__first_name',
        'periods__instructor__last_name'
    ]

    ordering_fields = ['title', 'price', 'average_rating', 'created_at', 'student_count']
    ordering = ['-created_at']

    def get_queryset(self):
        # Use cache for 5 minutes
        cache_key = f"courses_list_{hash(str(self.request.GET))}"
        cached_data = cache.get(cache_key)

        if cached_data is not None:
            return cached_data

        queryset = (
            Course.objects.filter(is_active=True)
            .prefetch_related(
                'reviews',
                'periods__instructor'  # ✅ make instructor info fast
            )
            .annotate(
                student_count=Count("students", distinct=True),
                average_rating=Case(
                    When(reviews__is_approved=True, then=Avg('reviews__rating')),
                    default=0.0,
                    output_field=FloatField(),
                ),
            )
        )

        # Level filtering
        level = self.request.query_params.get('level')
        if level and level != 'all':
            queryset = queryset.filter(level__iexact=level)

        # Price filtering
        min_price = self.request.query_params.get('min_price')
        max_price = self.request.query_params.get('max_price')
        if min_price:
            try:
                queryset = queryset.filter(price__gte=float(min_price))
            except ValueError:
                pass
        if max_price:
            try:
                queryset = queryset.filter(price__lte=float(max_price))
            except ValueError:
                pass

        # Rating filtering
        min_rating = self.request.query_params.get('min_rating')
        if min_rating:
            try:
                queryset = queryset.filter(average_rating__gte=float(min_rating))
            except ValueError:
                pass

        # ✅ Instructor filtering (works with ?instructor=5 in URL)
        instructor_id = self.request.query_params.get('instructor')
        if instructor_id:
            queryset = queryset.filter(periods__instructor__id=instructor_id).distinct()

        # Cache queryset
        cache.set(cache_key, queryset, 300)  # 5 minutes
        return queryset

    def list(self, request, *args, **kwargs):
        # Log search activity
        search_query = request.query_params.get('search')
        if search_query and request.user.is_authenticated:
            try:
                UserActivity.objects.create(
                    user=request.user,
                    action='search',
                    details={'query': search_query},
                    ip_address=self.get_client_ip(request),
                    user_agent=request.META.get('HTTP_USER_AGENT', '')
                )
            except Exception:
                pass

        return super().list(request, *args, **kwargs)

    def get_client_ip(self, request):
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            ip = x_forwarded_for.split(',')[0]
        else:
            ip = request.META.get('REMOTE_ADDR')
        return ip


class CourseDetailView(generics.RetrieveAPIView):
    permission_classes = [AllowAny]
    serializer_class = CourseDetailSerializer

    def get_queryset(self):
        return Course.objects.filter(is_active=True).select_related(
            "created_by"
            ).prefetch_related(
                "periods__instructor",  # ✅ get instructors through periods
                Prefetch("reviews", queryset=Review.objects.filter(is_approved=True).select_related("student"))
        ).annotate(
            student_count=Count("students", distinct=True),
            average_rating=Case(
                When(reviews__is_approved=True, then=Avg('reviews__rating')),
                default=0.0,
                output_field=FloatField()
            )
        )

    def retrieve(self, request, *args, **kwargs):
        # Log course view activity
        if request.user.is_authenticated:
            try:
                UserActivity.objects.create(
                    user=request.user,
                    action='course_view',
                    details={'course_id': kwargs.get('pk')},
                    ip_address=self.get_client_ip(request),
                    user_agent=request.META.get('HTTP_USER_AGENT', '')
                )
            except Exception:
                pass

        return super().retrieve(request, *args, **kwargs)

    def get_client_ip(self, request):
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            ip = x_forwarded_for.split(',')[0]
        else:
            ip = request.META.get('REMOTE_ADDR')
        return ip

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def enroll_course(request, course_id):
    try:
        course = get_object_or_404(Course, id=course_id, is_active=True)
        period_id = request.data.get('period_id')

        if not period_id:
            return Response({'error': 'Period ID is required'}, status=status.HTTP_400_BAD_REQUEST)

        period = get_object_or_404(Period, id=period_id, course=course)

        # Check if already enrolled
        existing_enrollment = Enrollment.objects.filter(student=request.user, course=course).first()
        if existing_enrollment:
            return Response({'error': 'Already enrolled in this course'}, status=status.HTTP_400_BAD_REQUEST)

        # Check if period is full
        if period.enrollments.count() >= period.max_students:
            return Response({'error': 'This period is full'}, status=status.HTTP_400_BAD_REQUEST)

        # Create enrollment
        enrollment = Enrollment.objects.create(
            student=request.user,
            course=course,
            period=period,
            status='enrolled'
        )

        # Log enrollment activity
        try:
            UserActivity.objects.create(
                user=request.user,
                action='enrollment',
                details={'course_id': course_id, 'period_id': period_id},
                ip_address=get_client_ip(request),
                user_agent=request.META.get('HTTP_USER_AGENT', '')
            )
        except Exception:
            pass

        # Clear relevant caches
        cache.delete_many([
            f"courses_list_{hash(str(request.GET))}",
            f"user_enrollments_{request.user.id}"
        ])

        return Response({
            'message': 'Successfully enrolled',
            'enrollment_id': enrollment.id
        }, status=status.HTTP_201_CREATED)

    except Exception as e:
        logger.error(f"Enrollment error: {str(e)}")
        return Response({'error': 'Enrollment failed'}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_period(request, course_id):
    """Create new period for course - only by instructor"""
    course = get_object_or_404(Course, id=course_id)

    if not course.user_can_modify(request.user):
        return Response({'error': 'Permission denied'}, status=403)

    serializer = PeriodCreateSerializer(data=request.data)
    if serializer.is_valid():
        period = serializer.save(course=course)

        # Clear cache
        cache.delete_many([
            f"courses_list_{hash(str(request.GET))}",
            f"instructor_dashboard_{request.user.id}"
        ])

        return Response(PeriodSerializer(period).data, status=201)
    return Response(serializer.errors, status=400)

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def instructor_dashboard(request):
    user = request.user

    # Fetch only this instructor's courses
    courses = Course.objects.filter(periods__instructor=user).distinct().annotate(
    student_count=Count("periods__enrollments", distinct=True)
    )


    # Total courses taught by instructor
    total_courses = courses.count()

    total_students = Enrollment.objects.filter(period__instructor=user).values("student_id").distinct().count()

    completed_courses = Enrollment.objects.filter(
        period__instructor=user,
        status="completed"
        ).count()

    # Serialize course list for frontend
    course_list = [
        {
            "id": course.id,
            "title": course.title,
            "student_count": course.student_count,
            "level": course.level,
            "start_date": course.start_date,
            "end_date": course.end_date,
        }
        for course in courses
    ]

    return Response({
        "total_courses": total_courses,
        "total_students": total_students,
        "completed_courses": completed_courses,
        "courses": course_list,
    })






