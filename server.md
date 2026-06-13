# Serverga o'rnatish qo'llanmasi
## mehnatbozori.olimovich.uz

### 1. Server tayyorlash (Ubuntu 22.04)
```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y python3.11 python3.11-venv python3-pip nginx nodejs npm git
```

### 2. Loyihani serverga ko'chirish
```bash
sudo mkdir -p /var/www/mehnat_bozori
sudo chown $USER:$USER /var/www/mehnat_bozori
cd /var/www/mehnat_bozori
git clone <your-repo-url> .
# YOKI scp/rsync bilan zip ko'chirish
```

### 3. Backend virtual environment
```bash
cd /var/www/mehnat_bozori
python3.11 -m venv venv
source venv/bin/activate
pip install -r backend/requirements.txt
```

### 4. Backend .env fayl yaratish
```bash
cp .env.example backend/.env
nano backend/.env
# Quyidagilarni to'ldiring:
# SECRET_KEY=<yangi kuchli kalit>
# DEBUG=False
# ALLOWED_HOSTS=mehnatbozori.olimovich.uz
```

### 5. Migratsiya va static fayllar
```bash
cd /var/www/mehnat_bozori/backend
source ../venv/bin/activate
python manage.py migrate
python manage.py collectstatic --no-input
python manage.py createsuperuser
```

### 6. Gunicorn service o'rnatish
```bash
sudo cp deploy/gunicorn.service /etc/systemd/system/gunicorn.service
sudo mkdir -p /var/log/mehnat_bozori
sudo chown www-data:www-data /var/log/mehnat_bozori
sudo systemctl daemon-reload
sudo systemctl enable gunicorn
sudo systemctl start gunicorn
```

### 7. Frontend build
```bash
cd /var/www/mehnat_bozori/frontend
npm install
npm run build
```

### 8. Nginx konfiguratsiya
```bash
sudo cp deploy/nginx.conf /etc/nginx/sites-available/mehnat_bozori
sudo ln -s /etc/nginx/sites-available/mehnat_bozori /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 9. SSL sertifikat (Let's Encrypt)
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d mehnatbozori.olimovich.uz
```

### Keyingi deploy uchun
```bash
cd /var/www/mehnat_bozori
bash deploy/deploy.sh
```