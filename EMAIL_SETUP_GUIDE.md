# راهنمای تنظیم ایمیل - Email Setup Guide

## 🚨 مشکل فعلی - Current Issue

خطای SMTP که دریافت کردید:
```
Error: Client network socket disconnected before secure TLS connection was established
```

این خطا نشان می‌دهد که سرور SMTP در آدرس `198.18.0.4:465` قابل دسترسی نیست.

## ✅ راه‌حل سریع - Quick Solution (توصیه شده)

### استفاده از Gmail

1. **ایجاد App Password در Gmail:**
   - وارد تنظیمات Google Account شوید
   - به `Security → 2-Step Verification` بروید
   - به پایین اسکرول کنید و `App passwords` را پیدا کنید
   - یک App Password جدید برای "Mail" ایجاد کنید

2. **تنظیمات `.env.local`:**
```env
# Gmail Configuration (RECOMMENDED)
EMAIL_HOST="smtp.gmail.com"
EMAIL_PORT="587"
EMAIL_SECURE="false"
EMAIL_USER="your-gmail@gmail.com"
EMAIL_PASS="your-gmail-app-password"
ADMIN_EMAIL="your-gmail@gmail.com"
```

## 🔧 تنظیمات Docker

اگر از Docker استفاده می‌کنید، در `docker-compose.yml`:

```yaml
services:
  novintalk:
    environment:
      - EMAIL_HOST=smtp.gmail.com
      - EMAIL_PORT=587
      - EMAIL_SECURE=false
      - EMAIL_USER=your-gmail@gmail.com
      - EMAIL_PASS=your-gmail-app-password
      - ADMIN_EMAIL=your-gmail@gmail.com
```

## 🧪 تست تنظیمات

پس از تنظیم، از صفحه تست ایمیل استفاده کنید:
- `http://localhost:3000/dashboard/email-test`

## 📧 تنظیمات مختلف

### Gmail Configuration (Recommended)
```env
EMAIL_HOST="smtp.gmail.com"
EMAIL_PORT="587"
EMAIL_SECURE="false"
EMAIL_USER="your-gmail@gmail.com"
EMAIL_PASS="your-gmail-app-password"
ADMIN_EMAIL="your-gmail@gmail.com"
```

### cPanel Configuration (Alternative)
```env
EMAIL_HOST="cp121.mihanvps.com"
EMAIL_PORT="465"
EMAIL_SECURE="true"
EMAIL_USER="testhbclaser@hbcindustries.com"
EMAIL_PASS="your-cpanel-password"
ADMIN_EMAIL="testhbclaser@hbcindustries.com"
```

## 🎯 نکات مهم

1. **Gmail بهترین گزینه است** چون SPF مشکل ندارد
2. **App Password** برای Gmail ضروری است (نه پسورد اصلی)
3. **ADMIN_EMAIL** باید آدرس معتبری باشد که ایمیل‌ها را دریافت کند
4. **پوشه Spam** را حتماً بررسی کنید

## 🔍 عیب‌یابی

### اگر ایمیل ارسال نمی‌شود:
1. تنظیمات را دوباره بررسی کنید
2. App Password را مجدداً ایجاد کنید
3. پوشه Spam را بررسی کنید
4. از صفحه تست استفاده کنید

### اگر خطای SMTP می‌دهد:
1. از Gmail استفاده کنید (سریع‌ترین راه‌حل)
2. پورت و تنظیمات امنیتی را بررسی کنید

## 📞 پشتیبانی

اگر مشکل ادامه دارد:
- از صفحه تست ایمیل استفاده کنید
- خطاهای دقیق را بررسی کنید
- تنظیمات DNS را با پشتیبانی هاست چک کنید 