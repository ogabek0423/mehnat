# Mehnat Bozori Statistika Tizimi

O'zbekiston mehnat bozori statistikasini boshqarish uchun to'liq web tizim.

---

## Texnologiyalar

| Qism | Texnologiya |
|------|-------------|
| Backend | Django 4.2 + DRF |
| Auth | Session-based |
| Database | PostgreSQL |
| Frontend | React 18 + Hooks + Context |
| Grafik | Chart.js |
| Export | openpyxl (Excel), reportlab (PDF), html2canvas (PNG) |

---

## Arxitektura

```
backend/
├── config/          → settings, urls, wsgi
├── apps/
│   ├── statistics/  → models, views, services, serializers
│   └── users/       → custom User model, auth views
├── core/            → permissions, pagination, utils
└── requirements.txt

frontend/src/
├── api/             → axios instance (CSRF ready)
├── context/         → AuthContext (session auth)
├── hooks/           → useStatistics, useDashboard, useExport
├── services/        → statisticsService (API calls + blob download)
├── components/
│   ├── charts/      → LineChart, BarChart (Chart.js)
│   └── export/      → ExportButtons (PDF + Excel + PNG)
├── pages/           → Dashboard, Statistics, AdminPanel, Login, Register
└── utils/           → formatters (so'm, %, sana)
```

---

## Ishga tushirish

### 1. Backend

```bash
cd backend

# Virtual muhit
python -m venv venv
source venv/bin/activate       # Windows: venv\Scripts\activate

# Kutubxonalar
pip install -r requirements.txt

# .env fayl
cp ../.env.example .env        # kerakli qiymatlarni to'ldiring

# PostgreSQL: mehnat_bozori_db bazasini yarating
createdb mehnat_bozori_db

# Migratsiyalar
python manage.py makemigrations
python manage.py migrate

# Superuser
python manage.py createsuperuser

# Ishga tushirish
python manage.py runserver
```

### 2. Frontend

```bash
cd frontend
npm install
npm start
```

Brauzer: http://localhost:3000

---

## API Endpointlar

### Auth
| Method | URL | Tavsif |
|--------|-----|--------|
| POST | `/api/v1/auth/register/` | Ro'yxatdan o'tish |
| POST | `/api/v1/auth/login/` | Kirish |
| POST | `/api/v1/auth/logout/` | Chiqish |
| GET | `/api/v1/auth/me/` | Joriy foydalanuvchi |
| PATCH | `/api/v1/auth/me/` | Profilni tahrirlash |
| POST | `/api/v1/auth/change-password/` | Parol o'zgartirish |

### Statistika
| Method | URL | Tavsif |
|--------|-----|--------|
| GET | `/api/v1/statistics/dashboard/` | Dashboard umumiy ko'rsatkich |
| GET | `/api/v1/statistics/annual/` | Yillik statistika ro'yxati |
| GET/PUT/PATCH/DELETE | `/api/v1/statistics/annual/<id>/` | Yillik statistika detali |
| GET | `/api/v1/statistics/quarterly/` | Choraklik statistika |
| POST | `/api/v1/statistics/update/` | Stat.uz dan yangilash (Admin) |
| GET | `/api/v1/statistics/update-logs/` | Yangilanish jurnali (Admin) |
| GET | `/api/v1/statistics/export/excel/` | Excel yuklab olish |
| GET | `/api/v1/statistics/export/pdf/` | PDF yuklab olish |

---

## Eksport imkoniyatlari

### Backend tomonidan
- **Excel** — `openpyxl`: rangli sarlavhalar, alternativ qatorlar, to'g'ri ustun kengliklari
- **PDF** — `reportlab`: A4 landscape, 2 ta varaq (yillik + choraklik)

### Frontend tomonidan
- **PNG rasm** — `html2canvas`: dashboard yoki jadval skrinshotini olish
- **Excel** — backenddan blob sifatida yuklab olish
- **PDF** — backenddan blob sifatida yuklab olish

---

## Foydalanuvchi rollari

| Rol | Imkoniyatlar |
|-----|-------------|
| `viewer` | Dashboard, statistika ko'rish, eksport |
| `admin` | Yuqoridagilar + stat.uz dan yangilash, CRUD amallar |

---

## Muhim fayllar

| Fayl | Maqsad |
|------|--------|
| `apps/statistics/services.py` | Stat.uz API integratsiyasi + Excel/PDF eksport |
| `apps/statistics/views.py` | Barcha API viewlar |
| `frontend/src/hooks/useStatistics.js` | Ma'lumot olish hooklari |
| `frontend/src/components/export/ExportButtons.js` | 3 ta eksport tugmasi |
| `frontend/src/services/statisticsService.js` | Blob yuklab olish logikasi |
