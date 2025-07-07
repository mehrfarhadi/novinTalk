"use client";
import {useState} from "react"
import { motion, AnimatePresence } from "framer-motion";

import { 
  Globe, 
  Truck, 
  Award,
  CheckCircle,
  Clock,
  Shield,
  Zap,
  Package,
  ArrowRight,
  ChevronDown,
  Star,
  Users,
  Building2,
  Wrench,
  Gem,
  Mail,
  Lightbulb
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Service {
  id: number;
  title: string;
  description: string;
  icon: React.ComponentType<any>;
  color: string;
  bgGradient: string;
  borderColor: string;
  features: string[];
  benefits: string[];
}

const accordionData = [
  {
    title: 'درباره شرکت بازرگانی هادی',
    icon: <Building2 className="w-6 h-6 text-primary" />,
    content: (
      <>
        <span className="font-semibold text-primary">شرکت بازرگانی هادی (HBC)</span> با بهره‌گیری از ارتباطات تجاری گسترده با بازرگانان کشورهای مختلف، نسبت به تهیه و توزیع انواع ماشین‌آلات صنعتی از بهترین کارخانه‌های کشور چین اقدام نموده است. این امر باعث افزایش تولید و بهره‌وری در صنایع گوناگون شده است. بزرگ‌ترین سرمایه ما اعتماد مشتریان است.
      </>
    ),
  },
  {
    title: 'ماشین‌آلات تخصصی ما',
    icon: <Wrench className="w-6 h-6 text-primary" />,
    content: (
      <>
        ما به صورت <span className="font-semibold text-primary">تخصصی</span> روی ماشین‌آلات برش، حکاکی و جوش لیزر و همچنین دستگاه‌های چاپ و چوب سرمایه‌گذاری کرده‌ایم. این ماشین‌آلات مطابق با نیاز مشتریان وارد شده و تمامی قطعات آن‌ها، همراه با تیم متخصص تعمیرکاران ما، آماده ارائه خدمات <span className="font-semibold text-primary">پس از فروش مستمر</span> برای مشتریان عزیز می‌باشند.
      </>
    ),
  },
  {
    title: 'مواد مصرفی و خدمات جانبی',
    icon: <Gem className="w-6 h-6 text-primary" />,
    content: (
      <>
        همچنین شرکت HBC با توجه به نیاز بازار به اقلام مصرفی ماشین‌آلات صنعتی مانند جوهر دستگاه‌های چاپ، با بهترین شرکت‌های تولید جوهر همکاری نموده و با بررسی نیاز تولیدکنندگان داخلی، موفق به تولید جوهر با کیفیت بالا و <span className="font-semibold text-primary">۳۰٪ قیمت کمتر</span> نسبت به نمونه‌های مشابه داخلی شده است.
      </>
    ),
  },
];

const services: Service[] = [
  {
    id: 1,
    title: "انجام حواله‌های ارزی",
    description: "شرکت بازرگانی هادی (صنایع HBC) آماده انجام انواع حواله‌های ارزی در کوتاه‌ترین زمان می‌باشد.",
    icon: Globe,
    color: "text-blue-600",
    bgGradient: "from-blue-50 to-blue-100 dark:from-blue-950/20 dark:to-blue-900/20",
    borderColor: "border-blue-200 dark:border-blue-800",
    features: [
      "انواع حواله‌های ارزی",
      "کوتاه‌ترین زمان",
      "نرخ ارز بهینه",
      "امنیت کامل"
    ],
    benefits: [
      "سرعت بالا در انجام تراکنش‌ها",
      "نرخ ارز رقابتی",
      "پشتیبانی ۲۴/۷",
      "گزارش‌گیری دقیق"
    ]
  },
  {
    id: 2,
    title: "واردات ماشین‌آلات صنعتی بروز",
    description: "واردات انواع ماشین‌آلات و انجام انواع خدمات دستگاه‌های صنعت لیزر، چاپ و چوب در کشور",
    icon: Truck,
    color: "text-green-600",
    bgGradient: "from-green-50 to-green-100 dark:from-green-950/20 dark:to-green-900/20",
    borderColor: "border-green-200 dark:border-green-800",
    features: [
      "ماشین‌آلات صنعتی",
      "دستگاه‌های لیزر",
      "دستگاه‌های چاپ",
      "ماشین‌آلات چوب"
    ],
    benefits: [
      "تکنولوژی روز دنیا",
      "گارانتی معتبر",
      "خدمات پس از فروش",
      "نصب و راه‌اندازی"
    ]
  },
  {
    id: 3,
    title: "مشاوره بازرگانی",
    description: "مشاوره‌های بازرگانی با یک دهه تجربه در تجارت با کشورهای مختلف از جمله چین",
    icon: Users,
    color: "text-purple-600",
    bgGradient: "from-purple-50 to-purple-100 dark:from-purple-950/20 dark:to-purple-900/20",
    borderColor: "border-purple-200 dark:border-purple-800",
    features: [
      "یک دهه تجربه",
      "تجارت با چین",
      "مشاوره تخصصی",
      "راهنمایی کامل"
    ],
    benefits: [
      "تجربه ۱۰ ساله",
      "آشنایی با بازارهای جهانی",
      "مشاوره رایگان",
      "پشتیبانی مستمر"
    ]
  }
];

export function ProfessionalServicesSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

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
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
              <Award className="w-6 h-6 text-primary" />
            </div>
            <h2 className="text-3xl lg:text-4xl font-bold text-foreground">
              خدمات حرفه‌ای ما
            </h2>
          </div>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            خدماتی که شرکت ما ارائه می‌دهد در استانداردهای جهانی ثبت و امتیاز به‌سزایی گرفته است.
          </p>
        </motion.div>

        {/* Services Grid */}
        <div className="grid lg:grid-cols-3 gap-8 mb-16">
          {services.map((service, index) => {
            const Icon = service.icon;
            
            return (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
                className="relative"
              >
                {/* Service Card */}
                <div className={cn(
                  "bg-card rounded-2xl p-6 border-2 shadow-xl hover:shadow-2xl transition-all duration-300 h-full",
                  service.borderColor
                )}>
                  {/* Icon */}
                  <motion.div
                    className={cn(
                      "w-14 h-14 rounded-xl flex items-center justify-center mb-5",
                      service.bgGradient
                    )}
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Icon className={cn("w-7 h-7", service.color)} />
                  </motion.div>

                  {/* Content */}
                  <div className="space-y-5">
                    <div>
                      <h3 className="text-xl font-bold text-foreground mb-3">
                        {service.title}
                      </h3>
                      <p className="text-muted-foreground leading-relaxed">
                        {service.description}
                      </p>
                    </div>

                    {/* Features */}
                    <div>
                      <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        ویژگی‌های کلیدی
                      </h4>
                      <div className="space-y-2">
                        {service.features.map((feature, featureIndex) => (
                          <motion.div
                            key={feature}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.5, delay: index * 0.2 + featureIndex * 0.1 }}
                            className="flex items-center gap-2 text-xs"
                          >
                            <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                            <span className="text-muted-foreground">{feature}</span>
                          </motion.div>
                        ))}
                      </div>
                    </div>

                    {/* Benefits */}
                    <div>
                      <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                        <Star className="w-4 h-4 text-yellow-600" />
                        مزایای استفاده
                      </h4>
                      <div className="space-y-2">
                        {service.benefits.map((benefit, benefitIndex) => (
                          <motion.div
                            key={benefit}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.5, delay: index * 0.2 + benefitIndex * 0.1 }}
                            className="flex items-center gap-2 text-xs"
                          >
                            <CheckCircle className="w-3 h-3 text-green-600" />
                            <span className="text-muted-foreground">{benefit}</span>
                          </motion.div>
                        ))}
                      </div>
                    </div>

                    {/* CTA Button */}
                    <motion.button
                      className={cn(
                        "w-full py-2.5 px-4 rounded-lg font-medium transition-all duration-300 flex items-center justify-center gap-2 text-sm",
                        service.color.replace('text-', 'bg-').replace('-600', '-100'),
                        service.color,
                        "hover:scale-105"
                      )}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <span>درخواست خدمت</span>
                      <ArrowRight className="w-3 h-3" />
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Stats Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="grid md:grid-cols-4 gap-6 mb-16"
        >
          <div className="bg-card rounded-xl p-6 border border-border text-center">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center mx-auto mb-4">
              <Globe className="w-6 h-6 text-blue-600" />
            </div>
            <div className="text-2xl font-bold text-foreground mb-2">۵۰+</div>
            <p className="text-sm text-muted-foreground">کشور همکار</p>
          </div>

          <div className="bg-card rounded-xl p-6 border border-border text-center">
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center mx-auto mb-4">
              <Truck className="w-6 h-6 text-green-600" />
            </div>
            <div className="text-2xl font-bold text-foreground mb-2">۱۰۰۰+</div>
            <p className="text-sm text-muted-foreground">محصول وارداتی</p>
          </div>

          <div className="bg-card rounded-xl p-6 border border-border text-center">
            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center mx-auto mb-4">
              <Users className="w-6 h-6 text-purple-600" />
            </div>
            <div className="text-2xl font-bold text-foreground mb-2">۱۰+</div>
            <p className="text-sm text-muted-foreground">سال تجربه</p>
          </div>

          <div className="bg-card rounded-xl p-6 border border-border text-center">
            <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/20 rounded-lg flex items-center justify-center mx-auto mb-4">
              <Shield className="w-6 h-6 text-orange-600" />
            </div>
            <div className="text-2xl font-bold text-foreground mb-2">۱۰۰%</div>
            <p className="text-sm text-muted-foreground">رضایت مشتری</p>
          </div>
        </motion.div>
        <div className="container mx-auto px-4 ">
        <div className="mb-8 text-center">
          <h2 className="text-3xl md:text-4xl font-extrabold text-foreground mb-2">
            درباره شرکت بازرگانی هادی
          </h2>
          <p className="text-muted-foreground text-lg">
            سوالات متداول و معرفی خدمات شرکت
          </p>
        </div>
        <div className="space-y-4">
          {accordionData.map((item, idx) => (
            <div key={idx} className="border shadow-lg border-primary/10 rounded-2xl dark:bg-blue-900/20 bg-white/60 shadow-sm overflow-hidden">
              <button
                onClick={() => setOpenIndex(openIndex === idx ? null : idx)}
                className="w-full shadow-lg flex items-center justify-between dark:bg-blue-900/20 px-6 py-5 text-right group focus:outline-none transition"
                aria-expanded={openIndex === idx}
                aria-controls={`accordion-content-${idx}`}
              >
                <div className="flex items-center gap-3">
                  {item.icon}
                  <span className="font-bold text-base md:text-lg text-foreground">{item.title}</span>
                </div>
                <ChevronDown
                  className={`transition-transform duration-300 text-primary ${openIndex === idx ? 'rotate-180' : ''}`}
                />
              </button>
              <AnimatePresence initial={false}>
                {openIndex === idx && (
                  <motion.div
                    key="content"
                    initial="collapsed"
                    animate="open"
                    exit="collapsed"
                    variants={{
                      open: { height: 'auto', opacity: 1 },
                      collapsed: { height: 0, opacity: 0 }
                    }}
                    transition={{ duration: 0.4, ease: 'easeInOut' }}
                    className="px-6 pb-5"
                    id={`accordion-content-${idx}`}
                  >
                    <div className="pt-2 text-sm md:text-base text-justify leading-8 text-foreground">
                      {item.content}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
        {/* Bottom CTA
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.0 }}
          className="text-center"
        >
          <div className="bg-gradient-to-r from-primary/10 to-primary/5 rounded-2xl p-8 border border-primary/20">
            <h3 className="text-2xl font-bold text-foreground mb-4">
              چرا شرکت بازرگانی هادی؟
            </h3>
            <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
              با یک دهه تجربه در زمینه واردات، خدمات ارزی و مشاوره بازرگانی، ما بهترین گزینه برای نیازهای تجاری شما هستیم.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <button className="bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-3 rounded-lg font-medium transition-colors flex items-center gap-2">
                <Award className="w-4 h-4" />
                مشاهده گواهینامه‌ها
              </button>
              <button className="border border-border hover:border-foreground/20 text-foreground px-6 py-3 rounded-lg font-medium transition-colors flex items-center gap-2">
                <Users className="w-4 h-4" />
                درخواست مشاوره
              </button>
            </div>
          </div>
        </motion.div> */}
      </div>
    </section>
  );
} 