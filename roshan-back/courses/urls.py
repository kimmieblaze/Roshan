from django.urls import path
from . import views

urlpatterns = [
    path('', views.CourseListView.as_view(), name='course-list'),
    path('<int:pk>/', views.CourseDetailView.as_view(), name='course-detail'),
    path('<int:course_id>/enroll/', views.enroll_course, name='enroll-course'),
    path('<int:course_id>/periods/create/', views.create_period, name='create-period'),
    path('instructor/dashboard/', views.instructor_dashboard, name='instructor-dashboard'),
]
