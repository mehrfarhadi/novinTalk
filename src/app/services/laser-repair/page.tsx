import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export const metadata: Metadata = {
  title: 'تعمیرات دستگاه لیزر فایبر | خدمات تخصصی تعمیر لیزر | دیجی لیزر',
  description: 'تعمیرات تخصصی انواع دستگاه های لیزر فایبر، جوش لیزر، برش لیزر فلزات توسط متخصصان مجرب. تعمیر سورس لیزر، فیبر، گان و هد دستگاه لیزر با گارانتی.',
  keywords: [
    'تعمیر دستگاه لیزر',
    'تعمیر لیزر فایبر',
    'تعمیر سورس لیزر',
    'تعمیر فیبر لیزر',
    'تعمیر گان لیزر',
    'تعمیر هد لیزر',
    'خدمات تعمیر لیزر',
    'تعمیرات تخصصی لیزر',
    'دیجی لیزر'
  ],
};

export default function LaserRepairPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative py-20 bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-blue-950 dark:to-indigo-900">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6">
              تعمیرات تخصصی
              <span className="text-blue-600 dark:text-blue-400"> دستگاه لیزر</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
              خدمات تعمیر و نگهداری تخصصی انواع دستگاه‌های لیزر فایبر، CO2 و سایر انواع لیزر با بالاترین کیفیت و گارانتی معتبر
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" asChild>
                <Link href="/contact">
                  درخواست تعمیر
                </Link>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <Link href="/products">
                  مشاهده محصولات
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-foreground mb-4">
              خدمات تعمیرات ما
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              تیم متخصص ما آماده ارائه خدمات تعمیر و نگهداری برای انواع دستگاه‌های لیزر است
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Service Cards */}
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                    <span className="text-blue-600 dark:text-blue-400 font-bold">1</span>
                  </div>
                  تعمیر سورس لیزر
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  تعمیر و عیب‌یابی تخصصی سورس‌های لیزر فایبر، CO2 و سایر انواع
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
                    <span className="text-green-600 dark:text-green-400 font-bold">2</span>
                  </div>
                  تعمیر فیبر نوری
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  تعمیر و نگهداری فیبرهای نوری و کابل‌های انتقال لیزر
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center">
                    <span className="text-purple-600 dark:text-purple-400 font-bold">3</span>
                  </div>
                  تعمیر گان و هد
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  تعمیر و تنظیم گان‌ها و هدهای لیزر برای عملکرد بهینه
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-orange-100 dark:bg-orange-900 rounded-lg flex items-center justify-center">
                    <span className="text-orange-600 dark:text-orange-400 font-bold">4</span>
                  </div>
                  تعمیر سیستم کنترل
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  تعمیر و برنامه‌ریزی سیستم‌های کنترل و نرم‌افزار دستگاه
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-red-100 dark:bg-red-900 rounded-lg flex items-center justify-center">
                    <span className="text-red-600 dark:text-red-400 font-bold">5</span>
                  </div>
                  تعمیر مکانیکی
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  تعمیر قطعات مکانیکی، موتورها و سیستم‌های حرکتی
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-teal-100 dark:bg-teal-900 rounded-lg flex items-center justify-center">
                    <span className="text-teal-600 dark:text-teal-400 font-bold">6</span>
                  </div>
                  نگهداری پیشگیرانه
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  خدمات نگهداری دوره‌ای و پیشگیرانه برای جلوگیری از خرابی
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="py-16 bg-muted/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-foreground mb-4">
              چرا دیجی لیزر را انتخاب کنید؟
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">👨‍🔧</span>
              </div>
              <h3 className="font-semibold mb-2">متخصصان مجرب</h3>
              <p className="text-sm text-muted-foreground">
                تیم متخصص با سال‌ها تجربه در تعمیر دستگاه‌های لیزر
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🛡️</span>
              </div>
              <h3 className="font-semibold mb-2">گارانتی معتبر</h3>
              <p className="text-sm text-muted-foreground">
                ارائه گارانتی معتبر برای تمام خدمات تعمیر
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">⚡</span>
              </div>
              <h3 className="font-semibold mb-2">خدمات سریع</h3>
              <p className="text-sm text-muted-foreground">
                ارائه خدمات در کمترین زمان ممکن
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-orange-100 dark:bg-orange-900 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">💰</span>
              </div>
              <h3 className="font-semibold mb-2">قیمت مناسب</h3>
              <p className="text-sm text-muted-foreground">
                ارائه قیمت‌های منصفانه و رقابتی
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-foreground mb-4">
            آماده ارائه خدمات هستیم
          </h2>
          <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
            برای دریافت مشاوره رایگان و درخواست خدمات تعمیر، با ما تماس بگیرید
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" asChild>
              <Link href="/contact">
                تماس با ما
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link href="/services/laser-consultation">
                مشاوره رایگان
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
} 
