from rest_framework.permissions import BasePermission


class IsAdminUser(BasePermission):
    """Faqat admin foydalanuvchilar uchun."""
    message = 'Bu amalni bajarish uchun admin huquqi talab etiladi.'

    def has_permission(self, request, view):
        return bool(
            request.user and
            request.user.is_authenticated and
            request.user.is_admin
        )


class IsAdminOrReadOnly(BasePermission):
    """O'qish — barcha autentifikatsiya qilingan, yozish — faqat adminlar."""
    message = 'Bu amalni bajarish uchun admin huquqi talab etiladi.'

    def has_permission(self, request, view):
        if request.method in ('GET', 'HEAD', 'OPTIONS'):
            return bool(request.user and request.user.is_authenticated)
        return bool(
            request.user and
            request.user.is_authenticated and
            request.user.is_admin
        )


class IsOwnerOrAdmin(BasePermission):
    """Foydalanuvchi o'z ma'lumotlarini yoki admin istalgan ma'lumotni ko'rishi mumkin."""

    def has_object_permission(self, request, view, obj):
        return obj == request.user or request.user.is_admin
