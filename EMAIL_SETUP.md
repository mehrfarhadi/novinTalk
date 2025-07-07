# راهنمای تنظیم ایمیل - Email Setup Guide

## 🚨 مشکل فعلی - Current Issue

خطای SPF که دریافت کردید:
```
550-5.7.26 The MAIL FROM domain [hbcindustries.com] has an SPF record with a hard fail policy (-all) but it fails to pass SPF checks with the ip: [89.42.211.230]
```

## ✅ راه‌حل سریع - Quick Solution (توصیه شده)

### استفاده از Gmail به جای cPanel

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

## 🔧 حل مشکل SPF برای cPanel

اگر می‌خواهید از cPanel استفاده کنید:

### 1. ورود به cPanel
- وارد cPanel خود شوید
- به بخش `Zone Editor` بروید
- دامنه `hbcindustries.com` را پیدا کنید

### 2. ویرایش SPF Record
رکورد TXT فعلی که شامل SPF است را پیدا کنید و تغییر دهید:

**قبل (مشکل‌دار):**
```
v=spf1 ... -all
```

**بعد (صحیح):**
```
v=spf1 ip4:89.42.211.230 include:cp121.mihanvps.com include:_spf.google.com ~all
```

### تغییرات مهم:
- `ip4:89.42.211.230` اضافه شد
- `-all` به `~all` تغییر کرد (از hard fail به soft fail)

### ⚠️ نکته مهم:
تغییرات DNS تا 24 ساعت طول می‌کشد تا کاملاً اعمال شود.

## 🧪 تست تنظیمات

پس از تنظیم، از صفحه تست ایمیل استفاده کنید:
- `http://localhost:3000/dashboard/email-test`

## 📧 تنظیمات مختلف

### cPanel Configuration
```env
EMAIL_HOST="cp121.mihanvps.com"
EMAIL_PORT="465"
EMAIL_SECURE="true"
EMAIL_USER="testhbclaser@hbcindustries.com"
EMAIL_PASS="your-cpanel-password"
ADMIN_EMAIL="testhbclaser@hbcindustries.com"
```

### Gmail Configuration (Recommended)
```env
EMAIL_HOST="smtp.gmail.com"
EMAIL_PORT="587"
EMAIL_SECURE="false"
EMAIL_USER="your-gmail@gmail.com"
EMAIL_PASS="your-app-password"
ADMIN_EMAIL="your-gmail@gmail.com"
```

## 🎯 نکات مهم

1. **Gmail بهترین گزینه است** چون SPF مشکل ندارد
2. **App Password** برای Gmail ضروری است (نه پسورد اصلی)
3. **ADMIN_EMAIL** باید آدرس معتبری باشد که ایمیل‌ها را دریافت کند
4. **تغییرات DNS** زمان می‌برد
5. **پوشه Spam** را حتماً بررسی کنید

## 🔍 عیب‌یابی

### اگر ایمیل ارسال نمی‌شود:
1. تنظیمات را دوباره بررسی کنید
2. App Password را مجدداً ایجاد کنید
3. پوشه Spam را بررسی کنید
4. از صفحه تست استفاده کنید

### اگر خطای SPF می‌دهد:
1. از Gmail استفاده کنید (سریع‌ترین راه‌حل)
2. یا SPF record را طبق راهنما تغییر دهید

## 📞 پشتیبانی

اگر مشکل ادامه دارد:
- از صفحه تست ایمیل استفاده کنید
- خطاهای دقیق را بررسی کنید
- تنظیمات DNS را با پشتیبانی هاست چک کنید 