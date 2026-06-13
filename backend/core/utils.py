from rest_framework.response import Response
from rest_framework import status


def success_response(data=None, message='Muvaffaqiyatli', status_code=status.HTTP_200_OK):
    """Standart muvaffaqiyat javobi."""
    response = {'success': True, 'message': message}
    if data is not None:
        response['data'] = data
    return Response(response, status=status_code)


def error_response(message='Xatolik yuz berdi', errors=None, status_code=status.HTTP_400_BAD_REQUEST):
    """Standart xatolik javobi."""
    response = {'success': False, 'message': message}
    if errors is not None:
        response['errors'] = errors
    return Response(response, status=status_code)


def get_quarter(month: int) -> int:
    """Oy raqamidan chorak raqamini qaytaradi."""
    return (month - 1) // 3 + 1


def format_number(value, decimal_places=1) -> str:
    """Sonni formatlaydi."""
    if value is None:
        return '—'
    try:
        return f'{float(value):,.{decimal_places}f}'
    except (TypeError, ValueError):
        return str(value)
