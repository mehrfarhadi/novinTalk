"use client";

import { motion } from "framer-motion";
import { Shield, Eye, Lock, UserCheck, Database, Cookie } from "lucide-react";
import Head from "next/head";

const privacySections = [
  {
    icon: Shield,
    title: "تعهد به حفاظت از حریم خصوصی",
    content: "نوین تاک متعهد به حفاظت از حریم خصوصی کاربران خود است. این سیاست نحوه جمع‌آوری، استفاده و حفاظت از اطلاعات شخصی شما را توضیح می‌دهد."
  },
  {
    icon: Database,
    title: "اطلاعات جمع‌آوری شده",
    content: "ما اطلاعات شخصی شما را فقط در موارد ضروری جمع‌آوری می‌کنیم که شامل نام، شماره تماس، آدرس ایمیل و اطلاعات مربوط به سفارشات شما می‌باشد."
  },
  {
    icon: Eye,
    title: "نحوه استفاده از اطلاعات",
    content: "اطلاعات شما صرفاً برای ارائه خدمات بهتر، پردازش سفارشات، ارتباط با شما و بهبود تجربه کاربری استفاده می‌شود."
  },
  {
    icon: Lock,
    title: "امنیت اطلاعات",
    content: "ما از روش‌های امنیتی پیشرفته برای محافظت از اطلاعات شما استفاده می‌کنیم و هیچ‌گاه اطلاعات شخصی شما را با اشخاص ثالث به اشتراک نمی‌گذاریم."
  },
  {
    icon: Cookie,
    title: "کوکی‌ها و فناوری‌های مشابه",
    content: "ما از کوکی‌ها برای بهبود عملکرد وب‌سایت و ارائه تجربه شخصی‌سازی شده استفاده می‌کنیم. شما می‌توانید تنظیمات کوکی‌ها را در مرورگر خود تغییر دهید."
  },
  {
    icon: UserCheck,
    title: "حقوق کاربران",
    content: "شما حق دسترسی، تصحیح، حذف و انتقال اطلاعات شخصی خود را دارید. برای اعمال این حقوق می‌توانید با ما تماس بگیرید."
  }
];

export default function PrivacyPage() {
  return (
    <>
      <Head>
        <title>حریم خصوصی | نوین تاک</title>
        <meta name="description" content="سیاست حریم خصوصی نوین تاک - حفاظت از اطلاعات شخصی شما اولویت ماست" />
      </Head>
      
      <div className="min-h-screen bg-background text-foreground">
        <div className="container mx-auto px-4 py-16">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <div className="flex items-center justify-center mb-6">
              <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-2xl flex items-center justify-center">
                <Shield className="w-8 h-8 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
            <h1 className="text-4xl lg:text-5xl font-bold mb-4">
              حریم خصوصی
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              حفاظت از اطلاعات شخصی شما اولویت اصلی ماست. در ادامه سیاست حریم خصوصی نوین تاک را مطالعه کنید.
            </p>
            <div className="text-sm text-muted-foreground mt-4">
              آخرین بروزرسانی: {new Date().toLocaleDateString('fa-IR')}
            </div>
          </motion.div>

          {/* Privacy Sections */}
          <div className="max-w-4xl mx-auto space-y-8">
            {privacySections.map((section, index) => (
              <motion.div
                key={section.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="bg-card rounded-2xl p-8 shadow-lg border border-border"
              >
                <div className="flex items-start space-x-4 space-x-reverse">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                    <section.icon className="w-6 h-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h2 className="text-xl font-bold mb-4">{section.title}</h2>
                    <p className="text-muted-foreground leading-relaxed">
                      {section.content}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Additional Information */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.8 }}
            className="max-w-4xl mx-auto mt-16"
          >
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950 rounded-2xl p-8 border border-border">
              <h3 className="text-2xl font-bold mb-4 text-center">
                سوالی دارید؟
              </h3>
              <p className="text-center text-muted-foreground mb-6">
                اگر در مورد سیاست حریم خصوصی ما سوالی دارید، خوشحال می‌شویم پاسخ دهیم.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <div className="flex items-center text-sm text-muted-foreground">
                  <span className="font-medium">ایمیل:</span>
                  <span className="mr-2">privacy@novintalk.com</span>
                </div>
                <div className="flex items-center text-sm text-muted-foreground">
                  <span className="font-medium">تلفن:</span>
                  <span className="mr-2">021-44238530</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </>
  );
} 