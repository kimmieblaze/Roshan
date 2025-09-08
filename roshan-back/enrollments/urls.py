from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'enrollments', views.EnrollmentViewSet, basename='enrollment')
router.register(r'achievements', views.AchievementViewSet, basename='achievement')
router.register(r'certificates', views.InstructorCertificateViewSet, basename='certificate')

urlpatterns = [
    path('', include(router.urls)),
]
