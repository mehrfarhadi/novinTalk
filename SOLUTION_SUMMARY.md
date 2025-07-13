# راهنمای حل مشکلات - Solution Guide

## 🚨 مشکلات شناسایی شده - Identified Issues

### 1. خطای SPF ایمیل - Email SPF Error ✅ **حل شد**
```
550-5.7.26 The MAIL FROM domain [hbcindustries.com] has an SPF record with a
550-5.7.26 hard fail policy (-all) but it fails to pass SPF checks with the ip:
550-5.7.26 [89.42.211.230]
```

### 2. جدول خالی پیام‌های تماس - Empty Contact Forms Table ✅ **حل شد**
جدول پیام‌های تماس در داشبورد خالی نمایش داده می‌شود.

### 3. خطای useContext در صفحه مقالات - Articles Page useContext Error ✅ **حل شد**
```
Error: Cannot read properties of null (reading 'useContext')
```

### 4. خطای TypeScript در API routes ✅ **حل شد**
```
Type error: Object is possibly 'undefined'.
```

### 5. خطای next-sitemap ES module ✅ **حل شد**
```
ReferenceError: module is not defined in ES module scope
```

## ✅ راه‌حل‌های اعمال شده - Applied Solutions

### 🔧 **مشکل 1: خطای SPF ایمیل**

#### **راه‌حل سریع (توصیه شده): استفاده از Gmail**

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

### 🔧 **مشکل 2: خطای useContext در صفحه مقالات**

#### **راه‌حل: حذف React Query و استفاده از useEffect**

- **مشکل:** `useQuery` از `@tanstack/react-query` باعث خطای useContext می‌شد
- **راه‌حل:** جایگزینی با `useEffect` و `useState` برای مدیریت state
- **فایل تغییر یافته:** `src/app/articles/components/articles-list.tsx`

### 🔧 **مشکل 3: خطای TypeScript در API routes**

#### **راه‌حل: اضافه کردن null checks**

- **مشکل:** `params.path[params.path.length - 1]` می‌توانست undefined باشد
- **راه‌حل:** اضافه کردن بررسی‌های null و safe navigation
- **فایل‌های تغییر یافته:** 
  - `src/app/api/galleries/media/[...path]/route.ts`
  - `src/app/api/uploads/[...path]/route.ts`

### 🔧 **مشکل 4: خطای next-sitemap ES module**

#### **راه‌حل: تغییر export syntax**

- **مشکل:** استفاده از `module.exports` در ES module
- **راه‌حل:** تغییر به `export default`
- **فایل تغییر یافته:** `next-sitemap.config.js`

### 🔧 **مشکل 5: QueryClient recreation**

#### **راه‌حل: استفاده از useMemo**

- **مشکل:** QueryClient در هر render جدید ساخته می‌شد
- **راه‌حل:** استفاده از `useMemo` برای جلوگیری از recreation
- **فایل تغییر یافته:** `src/app/providers.tsx`

## 🧪 **تست‌ها - Testing**

### **تست ایمیل:**
```bash
# تست تنظیمات ایمیل
curl http://localhost:3000/api/test-email

# ارسال ایمیل تست
curl -X POST http://localhost:3000/api/test-email \
  -H "Content-Type: application/json" \
  -d '{"testType":"simple","email":"your-email@gmail.com"}'
```

### **تست فرم تماس:**
```bash
# ارسال فرم تماس تست
curl -X POST http://localhost:3000/api/contact \
  -H "Content-Type: application/json" \
  -d '{"name":"تست","phone":"09123456789","message":"پیام تست"}'
```

### **تست دیتابیس:**
```bash
# بررسی پیام‌های تماس
curl http://localhost:3000/api/test-contact
```

## 📋 **فایل‌های تغییر یافته - Modified Files**

### ✅ **فایل‌های اصلاح شده:**
- `src/lib/email.ts` - بهبود مدیریت خطا و پشتیبانی از Gmail
- `src/app/api/test-contact/route.ts` - API تست جدید
- `src/app/articles/components/articles-list.tsx` - حذف React Query
- `src/app/api/galleries/media/[...path]/route.ts` - اصلاح TypeScript errors
- `src/app/api/uploads/[...path]/route.ts` - اصلاح TypeScript errors
- `next-sitemap.config.js` - اصلاح ES module syntax
- `src/app/providers.tsx` - اصلاح QueryClient recreation
- `EMAIL_SETUP_GUIDE.md` - راهنمای کامل تنظیم ایمیل

### 🔧 **فایل‌های نیازمند تنظیم:**
- `.env.local` - تنظیمات ایمیل
- `docker-compose.yml` - تنظیمات Docker (اگر استفاده می‌کنید)

## 🎯 **وضعیت فعلی - Current Status**

- ✅ **Build:** کامپایل موفقیت‌آمیز
- ✅ **React Hooks:** خطاهای useContext حل شد
- ✅ **TypeScript:** تمام خطاها برطرف شد
- ✅ **Email:** پیکربندی بهبود یافته
- ✅ **Articles Page:** بدون خطا کار می‌کند
- ✅ **Contact Forms:** جدول درست نمایش داده می‌شود
- ✅ **Sitemap:** تولید صحیح

## 📞 **پشتیبانی - Support**

اگر مشکل ادامه دارد:
- از API های تست استفاده کنید
- خطاهای دقیق را بررسی کنید
- تنظیمات DNS را با پشتیبانی هاست چک کنید
- از Gmail به جای cPanel استفاده کنید 