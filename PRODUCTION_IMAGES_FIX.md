# راهنمای حل مشکل نمایش تصاویر در Production

## 🚨 مشکل اصلی
تصاویر مقالات در development نمایش داده می‌شوند اما در production نمایش داده نمی‌شوند.

## ✅ راه‌حل‌های اعمال شده

### 1. **اصلاح next.config.js**
- اضافه کردن domain های اصلی به `domains`:
  ```js
  domains: [
    'localhost', 
    '127.0.0.1',
    'strapi.dglaser.ir',
    'dglaser.ir'
  ]
  ```
- اضافه کردن `remotePatterns` برای domain های اصلی:
  ```js
  {
    protocol: 'https',
    hostname: 'strapi.dglaser.ir',
    pathname: '/**',
  },
  {
    protocol: 'https',
    hostname: 'dglaser.ir',
    pathname: '/**',
  }
  ```

### 2. **بهبود getImageUrl Function**
در تمام کامپوننت‌ها:
- بررسی URL کامل (http/https)
- حذف slash اضافی برای جلوگیری از double slash
- ساخت URL صحیح با base URL

```ts
const getImageUrl = (article: Article): string => {
  if (article.cover?.url) {
    // If it's already a full URL, return it
    if (article.cover.url.startsWith('http')) {
      return article.cover.url;
    }
    
    // If it's a relative URL, construct the full URL
    const baseUrl = process.env.NEXT_PUBLIC_STRAPI_API_URL || 'https://strapi.dglaser.ir';
    const cleanUrl = article.cover.url.startsWith('/') ? article.cover.url.slice(1) : article.cover.url;
    return `${baseUrl}/${cleanUrl}`;
  }
  
  return "/placeholder-article.jpg";
};
```

### 3. **بهبود Image Component**
در تمام کامپوننت‌ها:
- اضافه کردن `unoptimized={process.env.NODE_ENV === 'production'}`
- بهبود error handling
- اضافه کردن console.error برای debugging

```tsx
<Image
  src={imageUrl}
  alt={article.title}
  fill
  className="object-cover"
  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
  priority={false}
  unoptimized={process.env.NODE_ENV === 'production'}
  onError={(e) => {
    console.error('Image failed to load:', imageUrl);
    const target = e.target as HTMLImageElement;
    target.src = "/placeholder-article.jpg";
  }}
/>
```

### 4. **فایل‌های تغییر یافته**

#### ✅ **کامپوننت‌های اصلی:**
- `src/app/articles/components/article-card.tsx` - کارت مقالات
- `src/app/articles/[slug]/components/article-content-server.tsx` - صفحه مقاله
- `src/components/block-renderer.tsx` - رندر بلاک‌های محتوا

#### ✅ **تنظیمات:**
- `next.config.js` - تنظیمات Next.js برای تصاویر

## 🧪 **تست‌ها**

### **تست 1: بررسی URL تصاویر**
```bash
# تست API Strapi
curl "https://strapi.dglaser.ir/api/articles?pagination[pageSize]=1&populate=*"
```

### **تست 2: بررسی تصاویر در مرورگر**
1. صفحه مقالات را باز کنید
2. Developer Tools را باز کنید
3. به تب Network بروید
4. تصاویر را بررسی کنید

### **تست 3: بررسی Console**
خطاهای مربوط به تصاویر را در console بررسی کنید.

## 🔧 **تنظیمات Environment Variables**

### **Development:**
```env
NEXT_PUBLIC_STRAPI_API_URL=https://strapi.dglaser.ir
```

### **Production:**
```env
NEXT_PUBLIC_STRAPI_API_URL=https://strapi.dglaser.ir
```

## 📋 **مراحل بعدی**

1. **Build و Deploy:**
   ```bash
   npm run build
   npm run start
   ```

2. **بررسی در Production:**
   - صفحه مقالات
   - صفحه مقاله تکی
   - بلاک‌های media و slider

3. **Debugging:**
   - بررسی Network tab
   - بررسی Console errors
   - بررسی Image URLs

## 🎯 **نتیجه مورد انتظار**

- ✅ تصاویر مقالات در production نمایش داده می‌شوند
- ✅ تصاویر در بلاک‌های media و slider کار می‌کنند
- ✅ تصاویر در modal ها نمایش داده می‌شوند
- ✅ Error handling مناسب برای تصاویر خراب

## 📞 **پشتیبانی**

اگر مشکل ادامه دارد:
1. بررسی Network tab در Developer Tools
2. بررسی Console برای خطاها
3. بررسی URL تصاویر در Strapi
4. بررسی CORS settings در Strapi 