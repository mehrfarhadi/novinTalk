import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { 
  Phone, 
  Mail, 
  MapPin, 
  Clock, 
  CheckCircle, 
  Settings, 
  Zap, 
  Shield, 
  Users, 
  Wrench,
  ArrowRight,
  Star,
  Award,
  Target
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export const metadata: Metadata = {
  title: 'تعمیرات دستگاه لیزر فایبر | خدمات تخصصی تعمیر لیزر | HBC',
  description: 'تعمیرات تخصصی انواع دستگاه های لیزر فایبر، جوش لیزر، برش لیزر فلزات توسط متخصصان مجرب. تعمیر سورس لیزر، فیبر، گان و هد دستگاه لیزر با گارانتی.',
  keywords: [
    'تعمیرات دستگاه لیزر',
    'تعمیر لیزر فایبر',
    'تعمیر سورس لیزر',
    'تعمیر دستگاه جوش لیزر',
    'تعمیر دستگاه برش لیزر',
    'تعمیر فیبر لیزر',
    'تعمیر گان لیزر',
    'تعمیر هد لیزر',
    'خدمات تعمیرات لیزر',
    'متخصص تعمیر لیزر',
    'تعمیرگاه لیزر',
    'قطعات دستگاه لیزر',
    'نگهداری دستگاه لیزر',
    'HBC'
  ],
  openGraph: {
    title: 'تعمیرات دستگاه لیزر فایبر | خدمات تخصصی تعمیر لیزر | HBC',
    description: 'تعمیرات تخصصی انواع دستگاه های لیزر فایبر، جوش لیزر، برش لیزر فلزات توسط متخصصان مجرب. تعمیر سورس لیزر، فیبر، گان و هد دستگاه لیزر با گارانتی.',
    type: 'website',
    locale: 'fa_IR',
    siteName: 'HBC',
    images: [
      {
        url: '/images/services/laser-repair-og.jpg',
        width: 1200,
        height: 630,
        alt: 'تعمیرات دستگاه لیزر فایبر HBC',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'تعمیرات دستگاه لیزر فایبر | HBC',
    description: 'تعمیرات تخصصی انواع دستگاه های لیزر فایبر توسط متخصصان مجرب',
    images: ['/images/services/laser-repair-og.jpg'],
  },
  alternates: {
    canonical: '/services/laser-repair',
  },
  other: {
    'geo.region': 'IR',
    'geo.placename': 'تهران',
    'geo.position': '35.6892;51.3890',
    'ICBM': '35.6892, 51.3890',
    'DC.title': 'تعمیرات دستگاه لیزر فایبر | HBC',
    'DC.creator': 'HBC',
    'DC.subject': 'تعمیرات دستگاه لیزر',
    'DC.description': 'تعمیرات تخصصی انواع دستگاه های لیزر فایبر توسط متخصصان مجرب',
    'DC.publisher': 'HBC',
    'DC.contributor': 'HBC',
    'DC.date': new Date().toISOString(),
    'DC.type': 'Service',
    'DC.format': 'text/html',
    'DC.identifier': '/services/laser-repair',
    'DC.language': 'fa',
    'DC.coverage': 'ایران',
    'DC.rights': 'Copyright HBC'
  }
};

// Structured Data
const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Service",
      "@id": "https://hbc.com/services/laser-repair",
      "name": "تعمیرات دستگاه لیزر فایبر",
      "description": "تعمیرات تخصصی انواع دستگاه های لیزر فایبر، جوش لیزر، برش لیزر فلزات توسط متخصصان مجرب",
      "provider": {
        "@type": "Organization",
        "name": "HBC",
        "url": "https://hbc.com"
      },
      "areaServed": {
        "@type": "Country",
        "name": "ایران"
      },
      "serviceType": "تعمیرات تخصصی",
      "category": "تعمیرات دستگاه لیزر"
    },
    {
      "@type": "Organization",
      "@id": "https://hbc.com/#organization",
      "name": "HBC",
      "url": "https://hbc.com",
      "logo": "https://hbc.com/HBC-LOGO-1-300x81.webp",
      "contactPoint": {
        "@type": "ContactPoint",
        "telephone": "+98-912-798-2499",
        "contactType": "customer service",
        "availableLanguage": "Persian"
      },
      "address": {
        "@type": "PostalAddress",
        "addressCountry": "IR",
        "addressLocality": "تهران"
      },
      "sameAs": [
        "https://t.me/hbc_channel"
      ]
    },
    {
      "@type": "WebPage",
      "@id": "https://hbc.com/services/laser-repair",
      "url": "https://hbc.com/services/laser-repair",
      "name": "تعمیرات دستگاه لیزر فایبر",
      "description": "تعمیرات تخصصی انواع دستگاه های لیزر فایبر توسط متخصصان مجرب",
      "isPartOf": {
        "@id": "https://hbc.com/#website"
      },
      "about": {
        "@id": "https://hbc.com/services/laser-repair"
      }
    }
  ]
};

const services = [
  {
    id: 1,
    title: "تعمیر سورس لیزر فایبر",
    description: "تعمیر و بازسازی سورس های لیزر فایبر با استفاده از قطعات اصل و تجهیزات پیشرفته",
    icon: Zap,
    image: "/images/services/laser-source-repair.jpg",
    features: ["تشخیص دقیق عیب", "استفاده از قطعات اصل", "تست کامل عملکرد", "گارانتی ۶ ماهه"]
  },
  {
    id: 2,
    title: "تعمیر فیبر دستگاه",
    description: "تعمیر فیبر دستگاه های سورس با دستگاه فیوژن پیشرفته و دقت بالا",
    icon: Settings,
    image: "/images/services/fiber-repair.jpg",
    features: ["فیوژن با دستگاه پیشرفته", "تست کیفیت اتصال", "کنترل تلفات نوری", "گارانتی اتصال"]
  },
  {
    id: 3,
    title: "تعمیر مدارهای الکترونیکی",
    description: "تعمیر بخش های الکترونیکی دستگاه از جمله مدارهای داخل دستگاه",
    icon: Wrench,
    image: "/images/services/electronic-repair.jpg",
    features: ["تعمیر مدارهای کنترل", "تعویض قطعات الکترونیکی", "کالیبراسیون دستگاه", "تست ایمنی"]
  },
  {
    id: 4,
    title: "تعمیر گان جوش لیزر",
    description: "گان یکی از مهم ترین قطعات در دستگاه جوش لیزر که نیاز به تعمیرات تخصصی دارد",
    icon: Target,
    image: "/images/services/welding-gun-repair.jpg",
    features: ["تعمیر سیستم خنک کاری", "تنظیم فوکوس", "تعویض لنزها", "کنترل کیفیت پرتو"]
  },
  {
    id: 5,
    title: "تعمیر هد برش لیزر",
    description: "هد دستگاه قطعه اصلی در برش ورق میباشد و انواع قطعات و تعمیرات آن ارائه میگردد",
    icon: Shield,
    image: "/images/services/cutting-head-repair.jpg",
    features: ["تنظیم دقت برش", "تعویض نازل", "کالیبراسیون ارتفاع", "کنترل کیفیت برش"]
  },
  {
    id: 6,
    title: "تعمیر دستگاه آب خنک",
    description: "دستگاه های جوش لیزر آب خنک به دلیل کنترل بهتر دما، پایداری پرتو لیزر را حفظ می کنند",
    icon: Users,
    image: "/images/services/water-cooling-repair.jpg",
    features: ["تعمیر سیستم خنک کاری", "تعویض فیلترها", "کنترل دما", "تست نشتی"]
  }
];

const advantages = [
  {
    icon: Award,
    title: "متخصصان مجرب",
    description: "دارای متخصصان مجرب آموزش دیده به منظور تعمیرات دقیق"
  },
  {
    icon: Shield,
    title: "گارانتی معتبر",
    description: "ارائه گارانتی معتبر برای تمامی خدمات تعمیراتی"
  },
  {
    icon: CheckCircle,
    title: "قطعات اصل",
    description: "استفاده از قطعات اصل و با کیفیت برای تعمیرات"
  },
  {
    icon: Clock,
    title: "سرویس سریع",
    description: "ارائه خدمات تعمیراتی در کمترین زمان ممکن"
  }
];

export default function LaserRepairPage() {
  return (
    <>
      {/* Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData),
        }}
      />

      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800" dir="rtl">
        {/* Hero Section */}
        <section className="relative bg-gradient-to-r from-blue-600 to-purple-700 text-white py-20">
          <div className="absolute inset-0 bg-black/20"></div>
          <div className="container mx-auto px-4 relative z-10">
            <div className="max-w-4xl mx-auto text-center">
              <h1 className="text-4xl md:text-6xl font-bold mb-6">
                تعمیرات انواع دستگاه لیزر فایبر
              </h1>
              <p className="text-xl md:text-2xl mb-8 leading-relaxed">
                امروزه دستگاه های لیزر جایگاه ویژه ای در توسعه صنعت و کسب و کار دارند و مثل هر دستگاهی پس از مدتی نیاز به تعمیر و نگهداری دارند
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="lg" className="bg-white text-blue-600 hover:bg-gray-100">
                  <Phone className="w-5 h-5 ml-2" />
                  تماس مستقیم با کارشناس
                </Button>
                <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-blue-600">
                  درخواست مشاوره تعمیر
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Introduction Section */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <Card className="p-8">
                <div className="text-center mb-8">
                  <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
                    چرا HBC برای تعمیرات دستگاه لیزر؟
                  </h2>
                  <p className="text-lg text-gray-600 dark:text-gray-300 leading-relaxed">
                    از آنجایی که کشور ما دسترسی مستقیم به شرکت های تولید کننده و متخصصان آنها ندارد، شرکت بازرگانی هادی اقدام به اعزام متخصصان خود به خارج از کشور به منظور یادگیری تعمیرات تجهیزات تخصصی آنها نموده است.
                  </p>
                </div>
                
                <div className="text-center p-6 bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20 rounded-lg">
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                    شما عزیزان میتوانید با اعتماد به ما عمری دوباره به دستگاه معیوب خود ببخشید
                  </h3>
                  <Star className="w-8 h-8 text-yellow-500 mx-auto mt-4" />
                </div>
              </Card>
            </div>
          </div>
        </section>

        {/* Services Section */}
        <section className="py-16 bg-gray-50 dark:bg-gray-800/50">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
                خدمات تعمیراتی ما
              </h2>
              <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
                ارائه کامل ترین خدمات تعمیراتی برای انواع دستگاه های لیزر با کیفیت بالا
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {services.map((service) => {
                const Icon = service.icon;
                return (
                  <Card key={service.id} className="group hover:shadow-xl transition-all duration-300 overflow-hidden">
                    <div className="relative h-48 overflow-hidden">
                      <Image
                        src={service.image}
                        alt={service.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                      <div className="absolute bottom-4 right-4">
                        <Icon className="w-8 h-8 text-white" />
                      </div>
                    </div>
                    <CardContent className="p-6">
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
                        {service.title}
                      </h3>
                      <p className="text-gray-600 dark:text-gray-300 mb-4 leading-relaxed">
                        {service.description}
                      </p>
                      <div className="space-y-2">
                        {service.features.map((feature, index) => (
                          <div key={index} className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                            <CheckCircle className="w-4 h-4 text-green-500 ml-2" />
                            {feature}
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* Advantages Section */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
                مزایای همکاری با ما
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {advantages.map((advantage, index) => {
                const Icon = advantage.icon;
                return (
                  <Card key={index} className="text-center p-6 hover:shadow-lg transition-shadow duration-300">
                    <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Icon className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                      {advantage.title}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
                      {advantage.description}
                    </p>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* Parts Section */}
        <section className="py-16 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto text-center">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-6">
                انواع قطعات دستگاه لیزر
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
                انواع قطعات دستگاه لیزر را نیز میتوانید از ما تهیه کنید
              </p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <Badge variant="outline" className="p-3 text-sm">سورس لیزر</Badge>
                <Badge variant="outline" className="p-3 text-sm">فیبر نوری</Badge>
                <Badge variant="outline" className="p-3 text-sm">گان جوش</Badge>
                <Badge variant="outline" className="p-3 text-sm">هد برش</Badge>
                <Badge variant="outline" className="p-3 text-sm">لنز فوکوس</Badge>
                <Badge variant="outline" className="p-3 text-sm">نازل برش</Badge>
                <Badge variant="outline" className="p-3 text-sm">مدارهای کنترل</Badge>
                <Badge variant="outline" className="p-3 text-sm">سیستم خنک کاری</Badge>
              </div>
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700">
                <ArrowRight className="w-5 h-5 ml-2" />
                مشاهده کاتالوگ قطعات
              </Button>
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <section className="py-16 bg-gray-900 text-white">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <div className="text-center mb-12">
                <h2 className="text-3xl md:text-4xl font-bold mb-4">
                  تماس با کارشناسان ما
                </h2>
                <p className="text-xl text-gray-300">
                  برای دریافت مشاوره رایگان و بررسی دستگاه خود با ما تماس بگیرید
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <Card className="bg-gray-800 border-gray-700 text-center p-6">
                  <Phone className="w-12 h-12 text-blue-400 mx-auto mb-4" />
                  <h3 className="text-lg font-bold text-white mb-2">تماس تلفنی</h3>
                  <p className="text-gray-300">۰۹۱۲-۰۹۳۲-۵۶۲</p>
                  <Button className="mt-4 w-full bg-blue-600 hover:bg-blue-700">
                    تماس مستقیم
                  </Button>
                </Card>

                <Card className="bg-gray-800 border-gray-700 text-center p-6">
                  <Mail className="w-12 h-12 text-green-400 mx-auto mb-4" />
                  <h3 className="text-lg font-bold text-white mb-2">ایمیل</h3>
                  <p className="text-gray-300">info@hbc.com</p>
                  <Button className="mt-4 w-full bg-green-600 hover:bg-green-700">
                    ارسال ایمیل
                  </Button>
                </Card>

                <Card className="bg-gray-800 border-gray-700 text-center p-6">
                  <MapPin className="w-12 h-12 text-red-400 mx-auto mb-4" />
                  <h3 className="text-lg font-bold text-white mb-2">آدرس</h3>
                  <p className="text-gray-300">تهران، ایران</p>
                  <Button className="mt-4 w-full bg-red-600 hover:bg-red-700">
                    مشاهده نقشه
                  </Button>
                </Card>
              </div>

              <div className="text-center mt-12">
                <Link href="/services/laser-consultation">
                  <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-gray-900">
                    <ArrowRight className="w-5 h-5 ml-2" />
                    مشاوره خرید دستگاه لیزر
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
} 
