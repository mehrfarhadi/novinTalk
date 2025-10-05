# سیستم ردیابی بازدید مقالات

این مستندات نحوه عملکرد سیستم ردیابی بازدید مقالات را توضیح می‌دهد.

## معماری

سیستم از یک جدول Prisma برای ذخیره بازدیدها استفاده می‌کند:

### مدل دیتابیس (`ArticleView`)

```prisma
model ArticleView {
  id          Int      @id @default(autoincrement())
  articleId   Int      // Strapi article ID
  articleSlug String
  viewedAt    DateTime @default(now())
  ipAddress   String?
  userAgent   String?

  @@index([articleSlug])
  @@index([viewedAt])
  @@map("article_views")
}
```

## API Endpoints

### 1. ثبت بازدید مقاله

**POST** `/api/articles/[slug]/view`

**Request Body:**
```json
{
  "articleId": 123
}
```

**Response:**
```json
{
  "success": true
}
```

این endpoint اطلاعات زیر را به صورت خودکار ذخیره می‌کند:
- IP آدرس کاربر
- User Agent مرورگر
- زمان بازدید

### 2. دریافت آمار بازدید

**GET** `/api/articles/stats`

**Query Parameters:**
- `slug` (اختیاری): برای دریافت بازدید یک مقاله خاص

**بدون slug - دریافت کل آمار:**
```json
{
  "totalViews": 1523,
  "viewsByArticle": [
    {
      "slug": "article-slug",
      "articleId": 123,
      "viewCount": 45
    }
  ]
}
```

**با slug - دریافت بازدید یک مقاله:**
```json
{
  "slug": "article-slug",
  "viewCount": 45
}
```

## کامپوننت‌ها

### ViewTracker

کامپوننت client-side که به صورت خودکار بازدید را ثبت می‌کند:

```tsx
<ViewTracker articleId={article.id} slug={article.slug} />
```

**ویژگی‌ها:**
- ثبت بازدید با 3 ثانیه تاخیر (جلوگیری از bot ها)
- فقط یکبار در هر بارگذاری صفحه اجرا می‌شود
- خطاها را به صورت خاموش مدیریت می‌کند

## توابع Helper

### در `src/lib/api/articles.ts`:

#### `logArticleView(articleId, slug)`
ثبت یک بازدید جدید

#### `getArticleViewCount(slug)`
دریافت تعداد بازدید یک مقاله

#### `getAllArticleViews()`
دریافت کل آمار بازدیدها

### مثال استفاده:

```typescript
// ثبت بازدید
await logArticleView(123, 'my-article-slug');

// دریافت تعداد بازدید
const count = await getArticleViewCount('my-article-slug');

// دریافت کل آمار
const stats = await getAllArticleViews();
console.log(`Total: ${stats.totalViews}`);
```

## صفحه آمار ادمین

مسیر: `/articles-stats`

این صفحه شامل:
- کل بازدیدها
- تعداد مقالات با بازدید
- میانگین بازدید هر مقاله
- جدول پربازدیدترین مقالات

## یکپارچگی با Strapi

مقالات از Strapi دریافت می‌شوند اما بازدیدها در دیتابیس محلی Prisma ذخیره می‌شوند.

هنگام fetch کردن مقالات، تعداد بازدیدها به صورت خودکار از دیتابیس محلی گرفته شده و به هر مقاله اضافه می‌شود:

```typescript
const articles = await fetchArticles();
// هر article شامل viewCount است
```

## نکات امنیتی

1. **IP Tracking**: IP کاربران ذخیره می‌شود ولی نمایش داده نمی‌شود
2. **Rate Limiting**: تاخیر 3 ثانیه‌ای برای جلوگیری از spam
3. **خطاها**: تمام خطاها به صورت خاموش handle می‌شوند تا UX را خراب نکنند

## Migration

برای اعمال تغییرات دیتابیس:

```bash
npm run db:generate
```

Migration file: `20251004103937_add_article_views`
