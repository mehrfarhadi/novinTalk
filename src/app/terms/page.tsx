"use client";

import { motion } from "framer-motion";
import { FileText, Users, ShoppingCart, AlertTriangle, Scale, RefreshCw } from "lucide-react";
import Head from "next/head";

const termsSections = [
  {
    icon: FileText,
    title: "پذیرش شرایط",
    content: "با استفاده از وب‌سایت و خدمات نوین تاک، شما این شرایط و قوانین را می‌پذیرید. در صورت عدم موافقت با این شرایط، لطفاً از خدمات ما استفاده نکنید."
  },
  {
    icon: Users,
    title: "تعریف کاربر",
    content: "کاربر هر شخص حقیقی یا حقوقی است که از خدمات نوین تاک استفاده می‌کند. کاربران موظف به ارائه اطلاعات صحیح و به‌روز هستند."
  },
  {
    icon: ShoppingCart,
    title: "خرید و فروش",
    content: "تمام محصولات ارائه شده دارای گارانتی معتبر هستند. قیمت‌ها بر اساس نرخ روز بوده و ممکن است تغییر کنند. سفارشات پس از تایید قابل لغو نیستند."
  },
  {
    icon: RefreshCw,
    title: "مرجوعی و تعویض",
    content: "کالاهای معیوب در صورت اعلام ظرف 7 روز کاری قابل تعویض هستند. کالاهای سفارشی و تولیدی قابل برگشت نیستند مگر در صورت نقص فنی."
  },
  {
    icon: AlertTriangle,
    title: "محدودیت‌ها",
    content: "کاربران نباید از خدمات ما برای اهداف غیرقانونی استفاده کنند. نوین تاک حق محدود کردن یا قطع دسترسی کاربران متخلف را محفوظ می‌دارد."
  },
  {
    icon: Scale,
    title: "مسئولیت",
    content: "نوین تاک در قبال خسارات ناشی از استفاده نادرست از محصولات مسئولیتی ندارد. کاربران موظف به رعایت دستورالعمل‌های ایمنی هستند."
  }
];

const additionalTerms = [
  {
    title: "حق مالکیت معنوی",
    content: "تمام محتوای وب‌سایت شامل متن، تصاویر، لوگو و طراحی‌ها متعلق به نوین تاک بوده و کپی‌برداری از آن‌ها ممنوع است."
  },
  {
    title: "تغییرات در شرایط",
    content: "نوین تاک حق تغییر این شرایط را در هر زمان محفوظ می‌دارد. تغییرات از طریق وب‌سایت اعلام خواهد شد."
  },
  {
    title: "حل اختلاف",
    content: "در صورت بروز اختلاف، مراجع قضایی تهران صالح به رسیدگی خواهند بود و قوانین جمهوری اسلامی ایران حاکم است."
  }
];

export default function TermsPage() {
  return (
    <>
      <Head>
        <title>شرایط استفاده | نوین تاک</title>
        <meta name="description" content="شرایط و قوانین استفاده از خدمات نوین تاک - قبل از استفاده حتماً مطالعه کنید" />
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
              <div className="w-16 h-16 bg-green-100 dark:bg-green-900 rounded-2xl flex items-center justify-center">
                <Scale className="w-8 h-8 text-green-600 dark:text-green-400" />
              </div>
            </div>
            <h1 className="text-4xl lg:text-5xl font-bold mb-4">
              شرایط استفاده
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              قبل از استفاده از خدمات نوین تاک، لطفاً شرایط و قوانین زیر را با دقت مطالعه کنید.
            </p>
            <div className="text-sm text-muted-foreground mt-4">
              آخرین بروزرسانی: {new Date().toLocaleDateString('fa-IR')}
            </div>
          </motion.div>

          {/* Main Terms Sections */}
          <div className="max-w-4xl mx-auto space-y-8">
            {termsSections.map((section, index) => (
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

          {/* Additional Terms */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.8 }}
            className="max-w-4xl mx-auto mt-16"
          >
            <h3 className="text-2xl font-bold mb-8 text-center">
              سایر شرایط مهم
            </h3>
            <div className="grid gap-6">
              {additionalTerms.map((term, index) => (
                <motion.div
                  key={term.title}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.9 + index * 0.1 }}
                  className="bg-muted/50 rounded-xl p-6 border border-border"
                >
                  <h4 className="font-bold mb-3 text-lg">{term.title}</h4>
                  <p className="text-muted-foreground leading-relaxed">
                    {term.content}
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Contact Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 1.2 }}
            className="max-w-4xl mx-auto mt-16"
          >
            <div className="bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-950 dark:to-blue-950 rounded-2xl p-8 border border-border">
              <h3 className="text-2xl font-bold mb-4 text-center">
                سوال یا ابهامی دارید؟
              </h3>
              <p className="text-center text-muted-foreground mb-6">
                تیم پشتیبانی ما آماده پاسخگویی به سوالات شما در مورد شرایط استفاده است.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <div className="flex items-center text-sm text-muted-foreground">
                  <span className="font-medium">ایمیل پشتیبانی:</span>
                  <span className="mr-2">support@novintalk.com</span>
                </div>
                <div className="flex items-center text-sm text-muted-foreground">
                  <span className="font-medium">تلفن:</span>
                  <span className="mr-2">021-44206363</span>
                </div>
              </div>
              <div className="text-center mt-4 text-sm text-muted-foreground">
                ساعات پاسخگویی: شنبه تا چهارشنبه ۸:۳۰ الی ۱۷:۰۰
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </>
  );
} 