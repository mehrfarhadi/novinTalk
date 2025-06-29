"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { 
  Zap, 
  Printer, 
  TreePine, 
  ArrowRight, 
  CheckCircle,
  Settings,
  Package,
  Wrench,
  Truck,
  Shield,
  Phone
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ServiceCategory {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  icon: React.ComponentType<any>;
  image: string;
  features: string[];
  products: {
    title: string;
    description: string;
  }[];
  color: string;
  bgGradient: string;
}

const services: ServiceCategory[] = [
  {
    id: "laser",
    title: "صنعت لیزر",
    subtitle: "ماشین آلات صنعت لیزر",
    description: "انواع دستگاه لیزر برش فلزات و غیرفلزات، حکاکی و جوشکاری لیزر به همراه تمامی قطعات و خدمات پس از فروش ده ساله و نصب رایگان",
    icon: Zap,
    image: "/laser.jpg", // تصویر صنعت لیزر
    color: "text-blue-600",
    bgGradient: "from-blue-50 to-blue-100 dark:from-blue-950/20 dark:to-blue-900/20",
    features: [
      "برش فلزات و غیرفلزات",
      "حکاکی لیزری",
      "جوشکاری لیزر",
      "خدمات پس از فروش ۱۰ ساله",
      "نصب رایگان",
      "تامین قطعات"
    ],
    products: [
      {
        title: "لیزر فلزات",
        description: "دستگاه‌های برش و حکاکی فلزات"
      },
      {
        title: "لیزر حکاکی",
        description: "دستگاه‌های حکاکی لیزری"
      },
      {
        title: "لیزر غیر فلزات",
        description: "برش و حکاکی مواد غیرفلزی"
      },
      {
        title: "جوش لیزر",
        description: "دستگاه‌های جوشکاری لیزری"
      }
    ]
  },
  {
    id: "printing",
    title: "صنعت چاپ",
    subtitle: "محصولات صنعت چاپ",
    description: "انواع دستگاه های چاپ و بسته بندی از جمله دستگاه چاپ بنر، یو وی، سابلیمیشن به همراه جوهر و انواع قطعات با خدمات پس از فروش ده ساله و نصب رایگان",
    icon: Printer,
    image: "/chap.webp", // تصویر صنعت چاپ
    color: "text-green-600",
    bgGradient: "from-green-50 to-green-100 dark:from-green-950/20 dark:to-green-900/20",
    features: [
      "چاپ بنر",
      "چاپ UV",
      "چاپ سابلیمیشن",
      "جوهر و ملزومات",
      "خدمات پس از فروش ۱۰ ساله",
      "نصب رایگان"
    ],
    products: [
      {
        title: "ماشین آلات صنعت چاپ",
        description: "دستگاه‌های چاپ و بسته‌بندی"
      },
      {
        title: "جوهر و ملزومات چاپ",
        description: "انواع جوهر و قطعات مصرفی"
      }
    ]
  },
  {
    id: "wood",
    title: "صنعت چوب",
    subtitle: "محصولات صنعت چوب",
    description: "انواع دستگاه CNC، دورکن، منحنی زن و لبه چسبان به همراه قطعات با خدمات پس از فروش ده ساله و نصب رایگان",
    icon: TreePine,
    image: "/wood_smal.webp", // تصویر صنعت چوب
    color: "text-orange-600",
    bgGradient: "from-orange-50 to-orange-100 dark:from-orange-950/20 dark:to-orange-900/20",
    features: [
      "دستگاه CNC",
      "دورکن",
      "منحنی زن",
      "لبه چسبان",
      "خدمات پس از فروش ۱۰ ساله",
      "نصب رایگان"
    ],
    products: [
      {
        title: "ماشین آلات صنعت چوب",
        description: "دستگاه‌های CNC و ماشین‌آلات چوب"
      }
    ]
  }
];

export function ServicesSection() {
  const [activeTab, setActiveTab] = useState("laser");

  const activeService = services.find(service => service.id === activeTab);

  return (
    <section className="py-16 lg:py-24 bg-gradient-to-br from-background to-muted/20">
      <div className="container mx-auto px-4">
        {/* Header */}
        <motion.div 
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
            محصولات و خدمات ما
          </h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            شرکت ما در صنایع لیزر، چاپ و چوب فعال است و ارائه‌دهنده بهترین ماشین‌آلات 
            با خدمات پس از فروش ۱۰ ساله و نصب رایگان می‌باشد.
          </p>
        </motion.div>

        {/* Service Tabs */}
        <div className="flex flex-wrap justify-center gap-4 mb-12">
          {services.map((service, index) => {
            const Icon = service.icon;
            const isActive = activeTab === service.id;
            
            return (
              <motion.button
                key={service.id}
                onClick={() => setActiveTab(service.id)}
                className={cn(
                  "flex items-center gap-3 px-6 py-3 rounded-xl font-medium transition-all duration-300 border-2",
                  isActive
                    ? `${service.color} border-current bg-current/10`
                    : "border-border text-muted-foreground hover:text-foreground hover:border-foreground/20"
                )}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Icon className="w-5 h-5" />
                <span>{service.title}</span>
              </motion.button>
            );
          })}
        </div>

        {/* Service Content */}
        <AnimatePresence mode="wait">
          {activeService && (
            <motion.div
              key={activeService.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
              className="grid lg:grid-cols-2 gap-12 items-center"
            >
              {/* Content */}
              <div className="space-y-8">
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center", activeService.bgGradient)}>
                      <activeService.icon className={cn("w-6 h-6", activeService.color)} />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-foreground">{activeService.title}</h3>
                      <p className="text-muted-foreground">{activeService.subtitle}</p>
                    </div>
                  </div>
                  <p className="text-lg text-muted-foreground leading-relaxed">
                    {activeService.description}
                  </p>
                </div>

                {/* Features */}
                <div>
                  <h4 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    ویژگی‌های کلیدی
                  </h4>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {activeService.features.map((feature, index) => (
                      <motion.div
                        key={feature}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: index * 0.1 }}
                        className="flex items-center gap-2 text-sm"
                      >
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span className="text-muted-foreground">{feature}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* Products */}
                <div>
                  <h4 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                    <Package className="w-5 h-5 text-blue-600" />
                    محصولات
                  </h4>
                  <div className="space-y-3">
                    {activeService.products.map((product, index) => (
                      <motion.div
                        key={product.title}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: index * 0.1 }}
                        className="p-4 rounded-lg bg-card border border-border hover:border-foreground/20 transition-colors"
                      >
                        <h5 className="font-medium text-foreground mb-1">{product.title}</h5>
                        <p className="text-sm text-muted-foreground">{product.description}</p>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* CTA */}
                <div className="flex flex-wrap gap-4">
                  <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
                    <Wrench className="w-4 h-4 ml-2" />
                    درخواست مشاوره
                  </Button>
                  <Button variant="outline" className="border-border">
                    <Truck className="w-4 h-4 ml-2" />
                    خدمات پس از فروش
                  </Button>
                </div>
              </div>

              {/* Image */}
              <div className="relative">
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.6, delay: 0.2 }}
                  className="relative rounded-2xl overflow-hidden shadow-2xl"
                >
                  <div className="aspect-[4/3] relative bg-muted">
                    <Image
                      src={activeService.image}
                      alt={activeService.title}
                      fill
                      className="object-cover"
                      priority
                    />
                    {/* Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                    
                    {/* Service Badge */}
                    <div className="absolute top-4 right-4">
                      <div className={cn("px-4 py-2 rounded-full text-white font-medium", activeService.bgGradient)}>
                        {activeService.title}
                      </div>
                    </div>

                    {/* Features Badge */}
                    <div className="absolute bottom-4 left-4 right-4">
                      <div className="flex items-center gap-2 text-white text-sm">
                        <Shield className="w-4 h-4" />
                        <span>خدمات پس از فروش ۱۰ ساله</span>
                      </div>
                    </div>
                  </div>
                </motion.div>

                {/* Floating Info Cards */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.4 }}
                  className="absolute -bottom-6 -left-6 bg-card rounded-xl p-4 shadow-lg border border-border"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">نصب وآموزش رایگان</p>
                      <p className="text-xs text-muted-foreground">در سراسر کشور</p>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.6 }}
                  className="absolute -top-6 -right-6 bg-card rounded-xl p-4 shadow-lg border border-border"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                      <Settings className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">پشتیبانی فنی</p>
                      <p className="text-xs text-muted-foreground">۲۴/۷</p>
                    </div>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="text-center mt-16"
        >
          <div className="bg-gradient-to-r from-primary/10 to-primary/5 rounded-2xl p-8 border border-primary/20">
            <h3 className="text-2xl font-bold text-foreground mb-4">
              نیاز به مشاوره تخصصی دارید؟
            </h3>
            <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
              کارشناسان ما آماده ارائه مشاوره رایگان و راهنمایی در انتخاب بهترین محصول 
              متناسب با نیازهای شما هستند.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground">
                <Phone className="w-4 h-4 ml-2" />
                تماس با کارشناس
              </Button>
              <Button size="lg" variant="outline" className="border-border">
                <ArrowRight className="w-4 h-4 ml-2" />
                مشاهده کاتالوگ
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
} 