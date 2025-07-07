"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { 
  Settings, 
  MessageCircle, 
  ArrowRight, 
  Wrench,
  Phone,
  CheckCircle,
  Clock,
  Shield,
  Users,
  Award,
  Zap,
  Lightbulb
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const services = [
  {
    id: "laser-repair",
    title: "تعمیرات دستگاه لیزر",
    description: "خدمات تعمیر و نگهداری تخصصی دستگاه‌های لیزر با کیفیت بالا و گارانتی کامل",
    icon: Settings,
    href: "/services/laser-repair",
    image: "/laser-repair.jpg",
    color: "text-blue-600",
    bgGradient: "from-blue-50 to-blue-100 dark:from-blue-950/20 dark:to-blue-900/20",
    features: [
      "تعمیر انواع دستگاه‌های لیزر",
      "تعویض قطعات اصلی",
      "کالیبراسیون و تنظیمات",
      "خدمات اورژانسی ۲۴/۷",
      "گارانتی ۶ ماهه تعمیرات",
      "پشتیبانی فنی رایگان"
    ],
    stats: [
      { label: "تعمیر موفق", value: "۲۰۰۰+" },
      { label: "رضایت مشتری", value: "۹۸%" },
      { label: "زمان تعمیر", value: "۲۴ ساعت" }
    ]
  },
  {
    id: "laser-consultation",
    title: "مشاوره خرید دستگاه لیزر",
    description: "مشاوره تخصصی برای انتخاب بهترین دستگاه لیزر متناسب با نیازهای کسب و کار شما",
    icon: MessageCircle,
    href: "/services/laser-consultation",
    image: "/laser-consultation.jpg",
    color: "text-green-600",
    bgGradient: "from-green-50 to-green-100 dark:from-green-950/20 dark:to-green-900/20",
    features: [
      "بررسی نیازهای شما",
      "معرفی بهترین برندها",
      "مقایسه قیمت و کیفیت",
      "محاسبه بازگشت سرمایه",
      "آموزش و راه‌اندازی",
      "پشتیبانی پس از فروش"
    ],
    stats: [
      { label: "مشاوره ارائه شده", value: "۵۰۰+" },
      { label: "خرید موفق", value: "۹۵%" },
      { label: "صرفه‌جویی میانگین", value: "۳۰%" }
    ]
  }
];

export default function ServicesPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Hero Section */}
      <section className="py-20 lg:py-32 bg-gradient-to-r from-primary/10 to-primary/5">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center max-w-4xl mx-auto"
          >
            <div className="flex items-center justify-center gap-3 mb-6">
              <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center">
                <Wrench className="w-8 h-8 text-primary" />
              </div>
              <h1 className="text-4xl lg:text-6xl font-bold text-foreground">
                خدمات تخصصی لیزر
              </h1>
            </div>
            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
              ارائه‌دهنده خدمات جامع تعمیرات و مشاوره خرید دستگاه‌های لیزر
              با بیش از ۱۰ سال تجربه در صنعت
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Badge variant="outline" className="px-4 py-2 text-base">
                <Award className="w-4 h-4 ml-2" />
                گواهینامه‌های بین‌المللی
              </Badge>
              <Badge variant="outline" className="px-4 py-2 text-base">
                <Users className="w-4 h-4 ml-2" />
                +۱۰۰۰ مشتری راضی
              </Badge>
              <Badge variant="outline" className="px-4 py-2 text-base">
                <Shield className="w-4 h-4 ml-2" />
                گارانتی کامل
              </Badge>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
              خدمات ما
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              دو خدمت اصلی ما برای پاسخ به تمام نیازهای شما در زمینه دستگاه‌های لیزر
            </p>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
            {services.map((service, index) => {
              const Icon = service.icon;
              
              return (
                <motion.div
                  key={service.id}
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.2 }}
                >
                  <Card className="h-full hover:shadow-2xl transition-all duration-300 overflow-hidden group">
                    {/* Service Image */}
                    <div className="aspect-video relative overflow-hidden bg-gradient-to-r from-slate-100 to-slate-200">
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent z-10" />
                      <div className="absolute top-4 right-4 z-20">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${service.bgGradient}`}>
                          <Icon className={`w-6 h-6 ${service.color}`} />
                        </div>
                      </div>
                      <div className="absolute bottom-4 right-4 left-4 z-20">
                        <h3 className="text-2xl font-bold text-white mb-2">
                          {service.title}
                        </h3>
                        <p className="text-sm text-white/90">
                          {service.description}
                        </p>
                      </div>
                    </div>

                    <CardContent className="p-8">
                      {/* Features */}
                      <div className="mb-8">
                        <h4 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                          <CheckCircle className="w-5 h-5 text-green-600" />
                          ویژگی‌های خدمات
                        </h4>
                        <div className="grid grid-cols-1 gap-3">
                          {service.features.map((feature, featureIndex) => (
                            <motion.div
                              key={feature}
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ duration: 0.5, delay: index * 0.2 + featureIndex * 0.1 }}
                              className="flex items-center gap-3 text-sm"
                            >
                              <div className="w-2 h-2 bg-green-500 rounded-full" />
                              <span className="text-muted-foreground">{feature}</span>
                            </motion.div>
                          ))}
                        </div>
                      </div>

                      {/* Stats */}
                      <div className="grid grid-cols-3 gap-4 mb-8">
                        {service.stats.map((stat, statIndex) => (
                          <div key={statIndex} className="text-center">
                            <div className="text-2xl font-bold text-foreground mb-1">
                              {stat.value}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {stat.label}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* CTA Button */}
                      <Link href={service.href} className="block">
                        <Button className="w-full h-12 text-base font-medium group-hover:scale-105 transition-transform">
                          <span>مشاهده جزئیات خدمت</span>
                          <ArrowRight className="w-5 h-5 mr-2" />
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-20 bg-gradient-to-r from-primary/5 to-primary/10">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center max-w-4xl mx-auto"
          >
            <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-6">
              چرا ما را انتخاب کنید؟
            </h2>
            <div className="grid md:grid-cols-3 gap-8 mt-12">
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Clock className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="text-xl font-bold text-foreground mb-2">سرعت بالا</h3>
                <p className="text-muted-foreground">
                  ارائه سریع خدمات با کیفیت بالا و در کمترین زمان ممکن
                </p>
              </div>

              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Shield className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="text-xl font-bold text-foreground mb-2">کیفیت تضمینی</h3>
                <p className="text-muted-foreground">
                  استفاده از قطعات اصلی و ارائه گارانتی کامل برای تمام خدمات
                </p>
              </div>

              <div className="text-center">
                <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Users className="w-8 h-8 text-purple-600" />
                </div>
                <h3 className="text-xl font-bold text-foreground mb-2">تیم متخصص</h3>
                <p className="text-muted-foreground">
                  تیمی از متخصصان با سال‌ها تجربه در زمینه دستگاه‌های لیزر
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Contact CTA */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center max-w-4xl mx-auto"
          >
            <div className="bg-gradient-to-r from-primary/10 to-primary/5 rounded-3xl p-8 lg:p-12 border border-primary/20">
              <div className="flex items-center justify-center gap-3 mb-6">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                  <Phone className="w-6 h-6 text-primary" />
                </div>
                <h2 className="text-3xl font-bold text-foreground">
                  نیاز به مشاوره دارید؟
                </h2>
              </div>
              <p className="text-lg text-muted-foreground mb-8">
                کارشناسان ما آماده پاسخگویی به سوالات شما و ارائه بهترین راهکارها هستند
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground">
                  <Phone className="w-5 h-5 ml-2" />
                  تماس با کارشناس
                </Button>
                <Button size="lg" variant="outline" className="border-border">
                  <MessageCircle className="w-5 h-5 ml-2" />
                  چت آنلاین
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
} 