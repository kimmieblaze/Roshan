from rest_framework import permissions

class IsInstructorOrReadOnly(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return request.user.is_authenticated and request.user.can_instruct

class IsOwnerOrInstructorOrReadOnly(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        # Read permissions for any request
        if request.method in permissions.SAFE_METHODS:
            return True

        # Write permissions only to the owner or instructor
        if hasattr(obj, 'user_can_modify'):
            return obj.user_can_modify(request.user)

        return obj.instructor == request.user or request.user.is_staff
