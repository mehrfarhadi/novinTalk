import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Wrench,
  Zap,
  Settings,
  Cog,
  Shield,
  Clock,
  Phone,
  CheckCircle2,
  ArrowRight,
  Lightbulb,
  Users,
  Award,
  HeartHandshake
} from 'lucide-react';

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
      <section className="relative overflow-hidden py-24 md:py-32">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-primary/5 to-background" />
        <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]" />

        <div className="container relative mx-auto px-4">
          <div className="mx-auto max-w-4xl text-center">
            <Badge className="mb-6 text-sm" variant="outline">
              <Wrench className="ml-2 h-3 w-3" />
              خدمات تخصصی تعمیر و نگهداری
            </Badge>

            <h1 className="mb-6 text-4xl font-bold leading-tight md:text-6xl lg:text-7xl">
              تعمیرات تخصصی دستگاه‌های
              <span className="bg-gradient-to-l from-primary to-primary/60 bg-clip-text text-transparent"> لیزر</span>
            </h1>

            <p className="mb-10 text-lg text-muted-foreground md:text-xl">
              تیم متخصص ما با بیش از ۱۰ سال تجربه، آماده ارائه خدمات تعمیر و نگهداری تخصصی انواع دستگاه‌های لیزر است
            </p>

            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Button size="lg" className="group" asChild>
                <Link href="/contact">
                  درخواست تعمیر
                  <ArrowRight className="mr-2 h-4 w-4 transition-transform group-hover:-translate-x-1" />
                </Link>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <Link href="tel:02144238530">
                  <Phone className="ml-2 h-4 w-4" />
                  تماس فوری: ۰۲۱-۴۴۲۳۸۵۳۰
                </Link>
              </Button>
            </div>

            <div className="mt-12 grid grid-cols-2 gap-6 md:grid-cols-4">
              <div className="text-center">
                <div className="mb-2 text-3xl font-bold text-primary">+۱۰</div>
                <div className="text-sm text-muted-foreground">سال تجربه</div>
              </div>
              <div className="text-center">
                <div className="mb-2 text-3xl font-bold text-primary">۱۰۰۰+</div>
                <div className="text-sm text-muted-foreground">دستگاه تعمیر شده</div>
              </div>
              <div className="text-center">
                <div className="mb-2 text-3xl font-bold text-primary">۹۵٪</div>
                <div className="text-sm text-muted-foreground">رضایت مشتریان</div>
              </div>
              <div className="text-center">
                <div className="mb-2 text-3xl font-bold text-primary">۲۴/۷</div>
                <div className="text-sm text-muted-foreground">پشتیبانی</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="mb-16 text-center">
            <Badge className="mb-4" variant="secondary">
              <Settings className="ml-2 h-3 w-3" />
              خدمات تخصصی
            </Badge>
            <h2 className="mb-4 text-3xl font-bold md:text-4xl">
              خدمات تعمیرات ما
            </h2>
            <p className="mx-auto max-w-2xl text-muted-foreground">
              ارائه کامل‌ترین خدمات تعمیر و نگهداری با استفاده از تجهیزات پیشرفته و قطعات اورجینال
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Card className="group border-2 transition-all duration-300 hover:border-primary hover:shadow-lg">
              <CardHeader>
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-blue-500/10 text-blue-500 transition-transform group-hover:scale-110">
                  <Zap className="h-6 w-6" />
                </div>
                <CardTitle>تعمیر سورس لیزر</CardTitle>
                <CardDescription>
                  عیب‌یابی و تعمیر تخصصی سورس‌های لیزر فایبر، CO2 و دیود
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-center">
                    <CheckCircle2 className="ml-2 h-4 w-4 text-primary" />
                    تست و کالیبراسیون دقیق
                  </li>
                  <li className="flex items-center">
                    <CheckCircle2 className="ml-2 h-4 w-4 text-primary" />
                    تعویض قطعات اصلی
                  </li>
                  <li className="flex items-center">
                    <CheckCircle2 className="ml-2 h-4 w-4 text-primary" />
                    گارانتی ۶ ماهه
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="group border-2 transition-all duration-300 hover:border-primary hover:shadow-lg">
              <CardHeader>
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-green-500/10 text-green-500 transition-transform group-hover:scale-110">
                  <Lightbulb className="h-6 w-6" />
                </div>
                <CardTitle>تعمیر فیبر نوری</CardTitle>
                <CardDescription>
                  تعمیر و جایگزینی فیبرهای نوری و سیستم انتقال نور
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-center">
                    <CheckCircle2 className="ml-2 h-4 w-4 text-primary" />
                    بازسازی فیبر آسیب دیده
                  </li>
                  <li className="flex items-center">
                    <CheckCircle2 className="ml-2 h-4 w-4 text-primary" />
                    کانکتورسازی تخصصی
                  </li>
                  <li className="flex items-center">
                    <CheckCircle2 className="ml-2 h-4 w-4 text-primary" />
                    تست کیفیت نور
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="group border-2 transition-all duration-300 hover:border-primary hover:shadow-lg">
              <CardHeader>
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-purple-500/10 text-purple-500 transition-transform group-hover:scale-110">
                  <Wrench className="h-6 w-6" />
                </div>
                <CardTitle>تعمیر گان و هد</CardTitle>
                <CardDescription>
                  تنظیم و تعمیر سیستم‌های گان و هد لیزر
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-center">
                    <CheckCircle2 className="ml-2 h-4 w-4 text-primary" />
                    تنظیم دقیق فوکوس
                  </li>
                  <li className="flex items-center">
                    <CheckCircle2 className="ml-2 h-4 w-4 text-primary" />
                    تعویض لنز و آینه
                  </li>
                  <li className="flex items-center">
                    <CheckCircle2 className="ml-2 h-4 w-4 text-primary" />
                    کالیبراسیون کامل
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="group border-2 transition-all duration-300 hover:border-primary hover:shadow-lg">
              <CardHeader>
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-orange-500/10 text-orange-500 transition-transform group-hover:scale-110">
                  <Settings className="h-6 w-6" />
                </div>
                <CardTitle>تعمیر سیستم کنترل</CardTitle>
                <CardDescription>
                  برنامه‌ریزی و تعمیر سیستم‌های کنترل و نرم‌افزار
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-center">
                    <CheckCircle2 className="ml-2 h-4 w-4 text-primary" />
                    به‌روزرسانی نرم‌افزار
                  </li>
                  <li className="flex items-center">
                    <CheckCircle2 className="ml-2 h-4 w-4 text-primary" />
                    رفع خطاهای سیستمی
                  </li>
                  <li className="flex items-center">
                    <CheckCircle2 className="ml-2 h-4 w-4 text-primary" />
                    تنظیم پارامترها
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="group border-2 transition-all duration-300 hover:border-primary hover:shadow-lg">
              <CardHeader>
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-red-500/10 text-red-500 transition-transform group-hover:scale-110">
                  <Cog className="h-6 w-6" />
                </div>
                <CardTitle>تعمیر مکانیکی</CardTitle>
                <CardDescription>
                  تعمیر قطعات مکانیکی و سیستم‌های حرکتی
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-center">
                    <CheckCircle2 className="ml-2 h-4 w-4 text-primary" />
                    تعمیر موتورها
                  </li>
                  <li className="flex items-center">
                    <CheckCircle2 className="ml-2 h-4 w-4 text-primary" />
                    تعویض بلبرینگ
                  </li>
                  <li className="flex items-center">
                    <CheckCircle2 className="ml-2 h-4 w-4 text-primary" />
                    تنظیم ریل و قفسه
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="group border-2 transition-all duration-300 hover:border-primary hover:shadow-lg">
              <CardHeader>
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-teal-500/10 text-teal-500 transition-transform group-hover:scale-110">
                  <Shield className="h-6 w-6" />
                </div>
                <CardTitle>نگهداری پیشگیرانه</CardTitle>
                <CardDescription>
                  سرویس دوره‌ای برای افزایش عمر دستگاه
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-center">
                    <CheckCircle2 className="ml-2 h-4 w-4 text-primary" />
                    بازدید دوره‌ای
                  </li>
                  <li className="flex items-center">
                    <CheckCircle2 className="ml-2 h-4 w-4 text-primary" />
                    تمیز کاری اپتیک‌ها
                  </li>
                  <li className="flex items-center">
                    <CheckCircle2 className="ml-2 h-4 w-4 text-primary" />
                    گزارش کامل وضعیت
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="relative overflow-hidden bg-muted/30 py-20">
        <div className="container relative mx-auto px-4">
          <div className="mb-16 text-center">
            <Badge className="mb-4" variant="secondary">
              <Award className="ml-2 h-3 w-3" />
              مزایای ما
            </Badge>
            <h2 className="mb-4 text-3xl font-bold md:text-4xl">
              چرا دیجی لیزر را انتخاب کنید؟
            </h2>
            <p className="mx-auto max-w-2xl text-muted-foreground">
              تعهد ما به کیفیت و رضایت مشتری در هر مرحله از خدمات
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            <Card className="border-none bg-background/50 backdrop-blur-sm transition-all hover:shadow-lg">
              <CardContent className="pt-6 text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blue-500/10">
                  <Users className="h-8 w-8 text-blue-500" />
                </div>
                <h3 className="mb-2 text-lg font-semibold">متخصصان مجرب</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  تیم متخصص با بیش از ۱۰ سال تجربه در تعمیر دستگاه‌های لیزر
                </p>
              </CardContent>
            </Card>

            <Card className="border-none bg-background/50 backdrop-blur-sm transition-all hover:shadow-lg">
              <CardContent className="pt-6 text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-500/10">
                  <Shield className="h-8 w-8 text-green-500" />
                </div>
                <h3 className="mb-2 text-lg font-semibold">گارانتی معتبر</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  ارائه گارانتی ۶ ماهه برای تمام قطعات و خدمات تعمیر
                </p>
              </CardContent>
            </Card>

            <Card className="border-none bg-background/50 backdrop-blur-sm transition-all hover:shadow-lg">
              <CardContent className="pt-6 text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-purple-500/10">
                  <Clock className="h-8 w-8 text-purple-500" />
                </div>
                <h3 className="mb-2 text-lg font-semibold">خدمات سریع</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  ارائه خدمات اورژانسی و تعمیر در کمترین زمان ممکن
                </p>
              </CardContent>
            </Card>

            <Card className="border-none bg-background/50 backdrop-blur-sm transition-all hover:shadow-lg">
              <CardContent className="pt-6 text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-orange-500/10">
                  <HeartHandshake className="h-8 w-8 text-orange-500" />
                </div>
                <h3 className="mb-2 text-lg font-semibold">قیمت مناسب</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  ارائه قیمت‌های منصفانه و رقابتی با بهترین کیفیت
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary to-primary/80 py-20 text-white">
        <div className="absolute inset-0 bg-grid-white/10 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))]" />

        <div className="container relative mx-auto px-4 text-center">
          <div className="mx-auto max-w-3xl">
            <Badge className="mb-6 border-white/20 bg-white/10 text-white" variant="outline">
              <Phone className="ml-2 h-3 w-3" />
              تماس فوری
            </Badge>

            <h2 className="mb-6 text-3xl font-bold md:text-4xl lg:text-5xl">
              آماده ارائه خدمات تعمیر هستیم
            </h2>

            <p className="mb-10 text-lg text-white/90 md:text-xl">
              برای دریافت مشاوره رایگان و درخواست خدمات تعمیر، همین حالا با ما تماس بگیرید
            </p>

            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Button size="lg" variant="secondary" className="group" asChild>
                <Link href="/contact">
                  <Phone className="ml-2 h-5 w-5" />
                  درخواست تعمیر
                  <ArrowRight className="mr-2 h-4 w-4 transition-transform group-hover:-translate-x-1" />
                </Link>
              </Button>

              <Button size="lg" variant="outline" className="border-white/20 bg-white/10 text-white hover:bg-white/20" asChild>
                <Link href="/services/laser-consultation">
                  <Lightbulb className="ml-2 h-5 w-5" />
                  مشاوره رایگان
                </Link>
              </Button>
            </div>

            <div className="mt-12 flex flex-wrap items-center justify-center gap-8 border-t border-white/20 pt-8">
              <div className="flex items-center gap-2">
                <Phone className="h-5 w-5" />
                <a href="tel:02144238530" className="text-lg font-semibold hover:underline">
                  ۰۲۱-۴۴۲۳۸۵۳۰
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                <span className="text-sm">پاسخگویی ۲۴ ساعته</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
} 
