from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from . import views

urlpatterns = [
    path('register/', views.RegisterView.as_view(), name='register'),
    path('login/', views.LoginView.as_view(), name='login'),
    path('logout/', views.logout, name='logout'),
    path('profile/', views.profile, name='profile'),
    path('profile/update/', views.update_profile, name='update_profile'),
    path('instructors/', views.instructors_list, name='instructors-list'),
    path('instructor/<int:instructor_id>/', views.instructor_profile, name='instructor-profile'),
    path("instructors/", views.instructors_list, name="instructors-list"),
    path("instructors/me/", views.instructor_me, name="instructor-me"),
    path("instructors/invite/", views.InviteInstructorView.as_view(), name="invite-instructor"),
    path("instructors/verify-invite/<uuid:token>/", views.verify_invite, name="verify-invite"),
    path("instructors/accept-invite/<uuid:token>/", views.AcceptInviteView.as_view(), name="accept-invite"),
    path("instructor/messages/", views.instructor_messages, name="instructor-messages"),
    path("instructor/students/", views.instructor_students, name="instructor-students"),
    path("instructor/schedule/", views.instructor_schedule, name="instructor-schedule"),
    path("instructor/settings/", views.instructor_settings, name="instructor-settings"),
    path("upload-avatar/", views.upload_avatar, name="upload-avatar"),
    path('instructor/messages/send/', views.send_instructor_message, name='send-message'),
    path('student/messages/', views.student_messages, name='student-messages'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('instructor/courses/', views.instructor_courses, name='instructor-courses'),
]
