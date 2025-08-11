from rest_framework import generics, filters, status
from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, IsAuthenticatedOrReadOnly, AllowAny
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Q, Avg, Count, Case, When, FloatField
from .models import Course, Category, Period, Review
from enrollments.models import Enrollment
from .serializers import (
    CourseListSerializer, CourseDetailSerializer, CategorySerializer,
    PeriodSerializer, ReviewSerializer
)
from enrollments.serializers import EnrollmentSerializer
from monitoring.models import UserActivity


class CourseListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = CourseListSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['category__name', 'level', 'instructor']
    search_fields = ['title', 'description', 'instructor__username', 'instructor__first_name', 'instructor__last_name']
    ordering_fields = ['title', 'price', 'average_rating', 'created_at', 'student_count']
    ordering = ['-created_at']

    def get_queryset(self):
        queryset = Course.objects.filter(is_active=True).select_related('category', 'instructor').annotate(
            student_count=Count('enrollments'),
            average_rating=Case(
                When(reviews__is_approved=True, then=Avg('reviews__rating')),
                default=0.0,
                output_field=FloatField()
            )
        )

        # Custom filtering
        category = self.request.query_params.get('category', None)
        if category and category != 'all':
            queryset = queryset.filter(category__name__icontains=category)

        level = self.request.query_params.get('level', None)
        if level and level != 'all':
            queryset = queryset.filter(level__iexact=level)

        min_price = self.request.query_params.get('min_price', None)
        max_price = self.request.query_params.get('max_price', None)
        if min_price:
            queryset = queryset.filter(price__gte=min_price)
        if max_price:
            queryset = queryset.filter(price__lte=max_price)

        min_rating = self.request.query_params.get('min_rating', None)
        if min_rating:
            queryset = queryset.filter(average_rating__gte=min_rating)

        # Log search activity
        search_query = self.request.query_params.get('search', None)
        if search_query and self.request.user.is_authenticated:
            try:
                UserActivity.objects.create(
                    user=self.request.user,
                    action='search',
                    details={'query': search_query},
                    ip_address=self.get_client_ip(),
                    user_agent=self.request.META.get('HTTP_USER_AGENT', '')
                )
            except Exception as e:
                # Don't fail the request if logging fails
                pass

        return queryset

    def get_client_ip(self):
        x_forwarded_for = self.request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            ip = x_forwarded_for.split(',')[0]
        else:
            ip = self.request.META.get('REMOTE_ADDR')
        return ip


class CourseDetailView(generics.RetrieveAPIView):
    permission_classes = [AllowAny]
    serializer_class = CourseDetailSerializer

    def get_queryset(self):
        return Course.objects.filter(is_active=True).select_related('category', 'instructor').annotate(
            student_count=Count('enrollments'),
            average_rating=Case(
                When(reviews__is_approved=True, then=Avg('reviews__rating')),
                default=0.0,
                output_field=FloatField()
            )
        ).prefetch_related('periods', 'reviews')

    def retrieve(self, request, *args, **kwargs):
        response = super().retrieve(request, *args, **kwargs)

        # Log course view activity
        if request.user.is_authenticated:
            try:
                UserActivity.objects.create(
                    user=request.user,
                    action='course_view',
                    details={'course_id': kwargs.get('pk')},
                    ip_address=self.get_client_ip(),
                    user_agent=request.META.get('HTTP_USER_AGENT', '')
                )
            except Exception as e:
                # Don't fail the request if logging fails
                pass

        return response

    def get_client_ip(self):
        x_forwarded_for = self.request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            ip = x_forwarded_for.split(',')[0]
        else:
            ip = self.request.META.get('REMOTE_ADDR')
        return ip


class CategoryListView(generics.ListAPIView):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [AllowAny]


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def enroll_course(request, course_id):
    try:
        course = Course.objects.get(id=course_id, is_active=True)
        period_id = request.data.get('period_id')

        if not period_id:
            return Response({'error': 'Period ID is required'}, status=status.HTTP_400_BAD_REQUEST)

        period = Period.objects.get(id=period_id, course=course)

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
        except Exception as e:
            # Don't fail enrollment if logging fails
            pass

        return Response({
            'message': 'Successfully enrolled',
            'enrollment_id': enrollment.id
        }, status=status.HTTP_201_CREATED)

    except Course.DoesNotExist:
        return Response({'error': 'Course not found'}, status=status.HTTP_404_NOT_FOUND)
    except Period.DoesNotExist:
        return Response({'error': 'Period not found'}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def my_courses(request):
    enrollments = Enrollment.objects.filter(student=request.user).select_related('course', 'period')
    courses = []
    for enrollment in enrollments:
        course_data = CourseListSerializer(enrollment.course).data
        courses.append(course_data)
    return Response(courses)


def get_client_ip(request):
    x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
    if x_forwarded_for:
        ip = x_forwarded_for.split(',')[0]
    else:
        ip = request.META.get('REMOTE_ADDR')
    return ip
