"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Phone,
  Mail,
  Clock,
  MapPin,
  Building2,
  CheckCircle,
  MessageCircle,
  Send,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import Image from "next/image";
import dynamic from "next/dynamic";

// Dynamic import for map
const MapComponent = dynamic(
  () =>
    import("./map-component").then((mod) => ({
      default: mod.MapComponent,
    })),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full bg-muted rounded-lg flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-muted-foreground/20 rounded-full flex items-center justify-center mb-4 mx-auto">
            <MapPin className="w-8 h-8 text-muted-foreground" />
          </div>
          <p className="text-muted-foreground text-sm">در حال بارگذاری نقشه...</p>
        </div>
      </div>
    ),
  }
);

const contactInfo = {
  phone: "02144238530 , ۰۹۱۲۰۹۳۲۵۶۲, 02144293470, 02144293470",
  email: "Hadi.business.group@gmail.com",
  workingHours:
    "شنبه تا چهارشنبه: ۸:۳۰ الی ۱۷:۰۰ و پنجشنبه: ۸:۳۰ الی ۱۲:۳۰",
  address:
    "تهران- مرزداران بزرگراه جلال آل احمد غرب پل آزمایش نرسیده به چهارراه آریافر پلاک 315",
  coordinates: [35.728361, 51.356194] as [number, number],
};

const MAP_LINKS = [
  {
    name: "Google Maps",
    href:
      "https://www.google.com/maps/place/35°43'42.1\"N+51°21'22.3\"E/@35.728361,51.356194,17z",
    icon: "/google_map.png",
  },
  {
    name: "Neshan",
    href:
      "https://neshan.org/maps/@35.728361,51.356194,17z",
    icon: "/neshan.png",
  },
  {
    name: "Balad",
    href:
      "https://balad.ir/pin/35.728361,51.356194",
    icon: "/balad.png",
  },
  {
    name: "Waze",
    href:
      "https://waze.com/ul?ll=35.728361,51.356194&navigate=yes",
    icon: "waze.png",
  },
];

export function ContactSection({ isFullPage = false }: { isFullPage?: boolean }) {
  // فرم فقط برای ارتباط با ما (isFullPage)
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        setIsSubmitted(true);
        setFormData({ name: "", phone: "", message: "" });
        setTimeout(() => setIsSubmitted(false), 3000);
      } else {
        throw new Error(data.error || "خطا در ارسال پیام");
      }
    } catch (error) {
      console.error("Contact form error:", error);
      const errorMessage = error instanceof Error ? error.message : "خطا در ارسال پیام. لطفاً دوباره تلاش کنید.";
      alert(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    // For phone field, allow Persian digits
    if (field === "phone") {
      // Allow Persian digits, English digits, and common separators
      const phoneRegex = /^[۰-۹0-9\s\-\(\)]+$/;
      if (value === "" || phoneRegex.test(value)) {
        setFormData((prev) => ({ ...prev, [field]: value }));
      }
    } else {
      setFormData((prev) => ({ ...prev, [field]: value }));
    }
  };

  return (
    <section
      className={cn(
        "py-16 lg:py-24 bg-gradient-to-br from-background to-muted/20",
        isFullPage && "min-h-screen"
      )}
    >
      <div className="container mx-auto px-4">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
            ارتباط با ما
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            ما آماده پاسخگویی به سوالات و پیشنهادات شما هستیم. با ما در تماس باشید.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16">
          {/* فرم پیام - همیشه نمایش داده شود */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="space-y-8"
          >
            <div className="bg-card rounded-2xl shadow-xl p-8 border border-border">
              <div className="flex items-center mb-6">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center ml-4">
                  <MessageCircle className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-foreground">
                    {isFullPage ? "ارسال پیام" : "تماس سریع"}
                  </h3>
                  <p className="text-muted-foreground">
                    {isFullPage ? "پیام خود را برای ما ارسال کنید" : "با ما در تماس باشید"}
                  </p>
                </div>
              </div>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label
                    htmlFor="name"
                    className="block text-sm font-medium text-foreground mb-2"
                  >
                    نام و نام خانوادگی (اختیاری)
                  </label>
                  <Input
                    id="name"
                    type="text"
                    value={formData.name}
                    onChange={(e) => handleInputChange("name", e.target.value)}
                    placeholder="نام خود را وارد کنید"
                  />
                </div>
                <div>
                  <label
                    htmlFor="phone"
                    className="block text-sm font-medium text-foreground mb-2"
                  >
                    شماره تلفن *
                  </label>
                  <Input
                    id="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => handleInputChange("phone", e.target.value)}
                    placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                    required
                  />
                </div>
                <div>
                  <label
                    htmlFor="message"
                    className="block text-sm font-medium text-foreground mb-2"
                  >
                    پیام (اختیاری)
                  </label>
                  <Textarea
                    id="message"
                    value={formData.message}
                    onChange={(e) =>
                      handleInputChange("message", e.target.value)
                    }
                    placeholder="پیام خود را بنویسید..."
                    rows={isFullPage ? 5 : 3}
                  />
                </div>
                <Button type="submit" disabled={isSubmitting} className="w-full h-12">
                  {isSubmitting ? (
                    <div className="flex items-center">
                      <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin ml-2"></div>
                      در حال ارسال...
                    </div>
                  ) : (
                    <div className="flex items-center">
                      <Send className="w-4 h-4 ml-2" />
                      ارسال پیام
                    </div>
                  )}
                </Button>
              </form>
              <AnimatePresence>
                {isSubmitted && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center"
                  >
                    <CheckCircle className="w-5 h-5 text-green-600 ml-2" />
                    <span className="text-green-800 font-medium">
                      پیام شما با موفقیت ارسال شد!
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          {/* Contact Info & Map - سمت راست */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="space-y-8"
          >
            {/* Contact Info */}
            <div className="space-y-4">
              <div className="bg-card rounded-2xl shadow-xl p-6 border border-border flex gap-4 items-center">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center ml-2">
                  <Phone className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h4 className="font-bold text-foreground">شماره تماس</h4>
                  <div className="text-blue-600">{contactInfo.phone}</div>
                </div>
              </div>
              <div className="bg-card rounded-2xl shadow-xl p-6 border border-border flex gap-4 items-center">
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center ml-2">
                  <Mail className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <h4 className="font-bold text-foreground">آدرس ایمیل</h4>
                  <div className="text-green-600">{contactInfo.email}</div>
                </div>
              </div>
              <div className="bg-card rounded-2xl shadow-xl p-6 border border-border flex gap-4 items-center">
                <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center ml-2">
                  <Clock className="w-6 h-6 text-orange-600" />
                </div>
                <div>
                  <h4 className="font-bold text-foreground">ساعت کاری</h4>
                  <div className="text-muted-foreground">{contactInfo.workingHours}</div>
                </div>
              </div>
              <div className="bg-card rounded-2xl shadow-xl p-6 border border-border flex gap-4 items-center">
                <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center ml-2">
                  <MapPin className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <h4 className="font-bold text-foreground">آدرس دفتر</h4>
                  <div className="text-muted-foreground">{contactInfo.address}</div>
                  <div className="flex gap-3 mt-2">
                  {MAP_LINKS.map((item, idx) => (
                <a
                  key={item.name}
                  href={item.href}
                  title={item.name}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:scale-110 transition text-blue-600 text-sm underline flex flex-col items-center"
                >
                  <Image
                    src={item.icon}
                    alt={item.name}
                    width={30}
                    height={30}
                  />
                  
                </a>
              ))}

                  </div>
                </div>
              </div>
            </div>
            
            {/* Map */}
            <div className="bg-card rounded-2xl shadow-xl overflow-hidden border border-border">
              <div className="p-6 border-b border-border">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center ml-3">
                    <Building2 className="w-5 h-5 text-red-600" />
                  </div>
                  <h4 className="font-bold text-foreground">موقعیت ما روی نقشه</h4>
                </div>
              </div>
              <div className={cn("relative", isFullPage ? "h-64 lg:h-80" : "h-48 lg:h-64")}>
                <MapComponent
                  coordinates={contactInfo.coordinates}
                  address={contactInfo.address}
                  title="شرکت بازرگانی هادی"
                />
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

// Price Request Modal Component
export function PriceRequestModal({ 
  isOpen, 
  onClose, 
  productName 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  productName?: string;
}) {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          productName: productName,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setIsSubmitted(true);
        setFormData({ name: "", phone: "", message: "" });
        setTimeout(() => {
          setIsSubmitted(false);
          onClose();
        }, 2000);
      } else {
        throw new Error(data.error || "خطا در ارسال درخواست");
      }
    } catch (error) {
      console.error("Price request error:", error);
      const errorMessage = error instanceof Error ? error.message : "خطا در ارسال درخواست. لطفاً دوباره تلاش کنید.";
      alert(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    if (field === "phone") {
      const phoneRegex = /^[۰-۹0-9\s\-\(\)]+$/;
      if (value === "" || phoneRegex.test(value)) {
        setFormData((prev) => ({ ...prev, [field]: value }));
      }
    } else {
      setFormData((prev) => ({ ...prev, [field]: value }));
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto"
      >
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center ml-4">
                <Phone className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">درخواست قیمت</h3>
                {productName && (
                  <p className="text-sm text-gray-600 mt-1">برای محصول: {productName}</p>
                )}
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              ✕
            </button>
          </div>

          {isSubmitted ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-8"
            >
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h4 className="text-lg font-semibold text-gray-900 mb-2">
                درخواست شما ارسال شد!
              </h4>
              <p className="text-gray-600">
                کارشناسان ما در اسرع وقت با شما تماس خواهند گرفت.
              </p>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  نام و نام خانوادگی (اختیاری)
                </label>
                <Input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  placeholder="نام خود را وارد کنید"
                  className="w-full"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  شماره تلفن *
                </label>
                <Input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleInputChange("phone", e.target.value)}
                  placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                  required
                  className="w-full"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  پیام (اختیاری)
                </label>
                <Textarea
                  value={formData.message}
                  onChange={(e) => handleInputChange("message", e.target.value)}
                  placeholder="توضیحات اضافی در مورد درخواست خود..."
                  rows={3}
                  className="w-full"
                />
              </div>
              
              <div className="flex space-x-3 space-x-reverse pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  className="flex-1"
                  disabled={isSubmitting}
                >
                  انصراف
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1"
                >
                  {isSubmitting ? (
                    <div className="flex items-center">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin ml-2"></div>
                      در حال ارسال...
                    </div>
                  ) : (
                    <div className="flex items-center">
                      <Send className="w-4 h-4 ml-2" />
                      ارسال درخواست
                    </div>
                  )}
                </Button>
              </div>
            </form>
          )}
        </div>
      </motion.div>
    </div>
  );
}
