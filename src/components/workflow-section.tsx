"use client";

import { motion } from "framer-motion";
import { 
  Users, 
  ShoppingCart, 
  Ship, 
  CheckCircle,
  Shield,
  Clock,
  Globe
} from "lucide-react";
import { cn } from "@/lib/utils";

interface WorkflowStep {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  icon: React.ComponentType<any>;
  color: string;
  bgGradient: string;
  borderColor: string;
  features: string[];
}

const workflowSteps: WorkflowStep[] = [
  {
    id: 1,
    title: "مشاوره خرید",
    subtitle: "مشاوره خرید ماشین آلات",
    description: "چک کردن محصول مناسب با نیاز مشتری، همکاری با تامین کنندگان دست اول و واردات محصول مورد نیاز متناسب با نیاز مشتری",
    icon: Users,
    color: "text-blue-600",
    bgGradient: "from-blue-50 to-blue-100 dark:from-blue-950/20 dark:to-blue-900/20",
    borderColor: "border-blue-200 dark:border-blue-800",
    features: [
      "بررسی نیازهای مشتری",
      "مشاوره تخصصی",
      "تامین کنندگان دست اول",
      "انتخاب محصول مناسب"
    ]
  },
  {
    id: 2,
    title: "خرید محصول",
    subtitle: "خرید محصول",
    description: "ثبت سفارش کالاها، ارسال حواله جات ارزی با بهترین قیمت، تنظیم قرارداد",
    icon: ShoppingCart,
    color: "text-green-600",
    bgGradient: "from-green-50 to-green-100 dark:from-green-950/20 dark:to-green-900/20",
    borderColor: "border-green-200 dark:border-green-800",
    features: [
      "ثبت سفارش کالا",
      "حواله جات ارزی",
      "بهترین قیمت",
      "تنظیم قرارداد"
    ]
  },
  {
    id: 3,
    title: "واردات محصول",
    subtitle: "واردات کالا",
    description: "انجام تمام امور گمرکی جهت واردات کالا، هماهنگی ارسال کالا به صورت دریایی و هوایی، تحویل کالا درب انبار مشتری",
    icon: Ship,
    color: "text-purple-600",
    bgGradient: "from-purple-50 to-purple-100 dark:from-purple-950/20 dark:to-purple-900/20",
    borderColor: "border-purple-200 dark:border-purple-800",
    features: [
      "امور گمرکی",
      "ارسال دریایی و هوایی",
      "تحویل درب انبار",
      "پیگیری کامل"
    ]
  }
];

export function WorkflowSection() {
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
            روند کاری شرکت ما
          </h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            مراحل روند کاری ما به صورت حرفه‌ای و استاندارد جهانی می‌باشد
          </p>
        </motion.div>

        {/* Workflow Steps */}
        <div className="grid lg:grid-cols-3 gap-8 lg:gap-12">
          {workflowSteps.map((step, index) => {
            const Icon = step.icon;
            
            return (
              <motion.div
                key={step.id}
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
                className="relative"
              >
                {/* Step Card */}
                <div className={cn(
                  "bg-card rounded-2xl p-8 border-2 shadow-xl hover:shadow-2xl transition-all duration-300 h-full",
                  step.borderColor
                )}>
                  {/* Icon */}
                  <motion.div
                    className={cn(
                      "w-16 h-16 rounded-2xl flex items-center justify-center mb-6",
                      step.bgGradient
                    )}
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Icon className={cn("w-8 h-8", step.color)} />
                  </motion.div>

                  {/* Content */}
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-xl font-bold text-foreground mb-2">
                        {step.title}
                      </h3>
                      <p className="text-sm font-medium text-muted-foreground">
                        {step.subtitle}
                      </p>
                    </div>

                    <p className="text-muted-foreground leading-relaxed">
                      {step.description}
                    </p>

                    {/* Features */}
                    <div className="space-y-2">
                      {step.features.map((feature, featureIndex) => (
                        <motion.div
                          key={feature}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.5, delay: index * 0.2 + featureIndex * 0.1 }}
                          className="flex items-center gap-2 text-sm"
                        >
                          <CheckCircle className="w-4 h-4 text-green-600" />
                          <span className="text-muted-foreground">{feature}</span>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Bottom Info Cards */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="grid md:grid-cols-3 gap-6 mt-16"
        >
          {/* Professional Standards */}
          <div className="bg-card rounded-xl p-6 border border-border hover:border-foreground/20 transition-colors">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                <Shield className="w-5 h-5 text-blue-600" />
              </div>
              <h4 className="font-semibold text-foreground">استاندارد جهانی</h4>
            </div>
            <p className="text-sm text-muted-foreground">
              روند کاری ما مطابق با استانداردهای بین‌المللی و بهترین شیوه‌های تجاری انجام می‌شود.
            </p>
          </div>

          {/* Fast Delivery */}
          <div className="bg-card rounded-xl p-6 border border-border hover:border-foreground/20 transition-colors">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                <Clock className="w-5 h-5 text-green-600" />
              </div>
              <h4 className="font-semibold text-foreground">تحویل سریع</h4>
            </div>
            <p className="text-sm text-muted-foreground">
              با همکاری با بهترین شرکت‌های حمل و نقل، کالای شما در سریع‌ترین زمان ممکن تحویل داده می‌شود.
            </p>
          </div>

          {/* Global Network */}
          <div className="bg-card rounded-xl p-6 border border-border hover:border-foreground/20 transition-colors">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                <Globe className="w-5 h-5 text-purple-600" />
              </div>
              <h4 className="font-semibold text-foreground">شبکه جهانی</h4>
            </div>
            <p className="text-sm text-muted-foreground">
              شبکه گسترده تامین‌کنندگان در سراسر جهان، امکان دسترسی به بهترین محصولات را فراهم می‌کند.
            </p>
          </div>
        </motion.div>

        {/* CTA Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.0 }}
          className="text-center mt-16"
        >
          <div className="bg-gradient-to-r from-primary/10 to-primary/5 rounded-2xl p-8 border border-primary/20">
            <h3 className="text-2xl font-bold text-foreground mb-4">
              آماده شروع همکاری هستید؟
            </h3>
            <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
              تیم متخصص ما آماده ارائه مشاوره رایگان و راهنمایی در تمام مراحل خرید و واردات ماشین‌آلات مورد نیاز شماست.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <button className="bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-3 rounded-lg font-medium transition-colors flex items-center gap-2">
                <Users className="w-4 h-4" />
                درخواست مشاوره رایگان
              </button>
              <button className="border border-border hover:border-foreground/20 text-foreground px-6 py-3 rounded-lg font-medium transition-colors flex items-center gap-2">
                <ShoppingCart className="w-4 h-4" />
                مشاهده محصولات
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
} 