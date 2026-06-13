from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.exceptions import TokenError

from core.permissions import IsAdminUser
from core.utils import success_response, error_response
from .models import User
from .serializers import (
    RegisterSerializer, LoginSerializer,
    UserSerializer, ChangePasswordSerializer
)


def get_tokens_for_user(user):
    """Foydalanuvchi uchun JWT access va refresh tokenlarni qaytaradi."""
    refresh = RefreshToken.for_user(user)
    return {
        'access': str(refresh.access_token),
        'refresh': str(refresh),
    }


class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            tokens = get_tokens_for_user(user)
            return success_response(
                data={'user': UserSerializer(user).data, 'tokens': tokens},
                message="Ro'yxatdan muvaffaqiyatli o'tdingiz.",
                status_code=status.HTTP_201_CREATED
            )
        return error_response(errors=serializer.errors)


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            user = serializer.validated_data['user']
            tokens = get_tokens_for_user(user)
            return success_response(
                data={'user': UserSerializer(user).data, 'tokens': tokens},
                message='Tizimga muvaffaqiyatli kirdingiz.'
            )
        return error_response(errors=serializer.errors, status_code=status.HTTP_401_UNAUTHORIZED)


class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        refresh_token = request.data.get('refresh')
        if not refresh_token:
            return error_response(message="Refresh token taqdim etilmadi.")
        try:
            token = RefreshToken(refresh_token)
            token.blacklist()
        except TokenError:
            return error_response(message="Token noto'g'ri yoki muddati o'tgan.")
        return success_response(message='Tizimdan muvaffaqiyatli chiqdingiz.')


class TokenRefreshView(APIView):
    """Yangi access token olish."""
    permission_classes = [AllowAny]

    def post(self, request):
        refresh_token = request.data.get('refresh')
        if not refresh_token:
            return error_response(message="Refresh token taqdim etilmadi.")
        try:
            token = RefreshToken(refresh_token)
            return success_response(data={
                'access': str(token.access_token),
                'refresh': str(token),
            })
        except TokenError:
            return error_response(
                message="Refresh token noto'g'ri yoki muddati o'tgan.",
                status_code=status.HTTP_401_UNAUTHORIZED
            )


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return success_response(data=UserSerializer(request.user).data)

    def patch(self, request):
        serializer = UserSerializer(request.user, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return success_response(data=serializer.data, message="Ma'lumotlar yangilandi.")
        return error_response(errors=serializer.errors)


class ChangePasswordView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            serializer.save()
            # Parol o'zgargach eski tokenlarni bekor qilish
            # Yangi tokenlar qaytariladi
            tokens = get_tokens_for_user(request.user)
            return success_response(
                data={'tokens': tokens},
                message="Parol muvaffaqiyatli o'zgartirildi. Yangi tokenlar bilan kiring."
            )
        return error_response(errors=serializer.errors)


class UserListView(APIView):
    """Faqat adminlar uchun — barcha foydalanuvchilar ro'yxati."""
    permission_classes = [IsAdminUser]

    def get(self, request):
        users = User.objects.all().order_by('-created_at')
        return success_response(data=UserSerializer(users, many=True).data)