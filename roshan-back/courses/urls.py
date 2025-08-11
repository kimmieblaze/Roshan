from django.urls import path
from . import views
from django.urls import path, include

urlpatterns = [
    path('', views.CourseListView.as_view(), name='course-list'),
    path('<int:pk>/', views.CourseDetailView.as_view(), name='course-detail'),
    path('<int:course_id>/enroll/', views.enroll_course, name='enroll-course'),
    path('my-courses/', views.my_courses, name='my-courses'),
    path('categories/', views.CategoryListView.as_view(), name='categories'),
]
