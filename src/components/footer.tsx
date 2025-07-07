"use client";

import { motion } from "framer-motion";
import { Phone, Mail, MapPin, Instagram, Send, Linkedin, ExternalLink } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

const socialLinks = [
  {
    name: "اینستاگرام",
    icon: Instagram,
    href: "https://instagram.com/novintalk",
    color: "hover:text-pink-500"
  },
  {
    name: "تلگرام",
    icon: Send,
    href: "https://t.me/novintalk", 
    color: "hover:text-blue-500"
  },
  {
    name: "لینکدین",
    icon: Linkedin,
    href: "https://linkedin.com/company/novintalk",
    color: "hover:text-blue-600"
  }
];

const quickLinks = [
  { name: "خانه", href: "/" },
  { name: "محصولات", href: "/products" },
  { name: "مقالات", href: "/articles" },
  { name: "ارتباط با ما", href: "/contact" },
];

export function Footer() {
  return (
    <footer className="bg-gradient-to-br from-slate-900 to-slate-800 text-white">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Company Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-4"
          >
            <div className="flex items-center space-x-3 space-x-reverse">
              <div className="w-10 h-10 bg-red-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">ن</span>
              </div>
              <div>
                <h3 className="text-xl font-bold">نوین تاک</h3>
                <p className="text-slate-300 text-sm">دستگاه‌های لیزر و تجهیزات صنعتی</p>
              </div>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed">
              مرجع تخصصی فروش دستگاه‌های لیزر، برش لیزر، حکاکی لیزر و تجهیزات صنعتی با بهترین قیمت و کیفیت.
            </p>
          </motion.div>

          {/* Quick Links */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="space-y-4"
          >
            <h4 className="text-lg font-semibold">دسترسی سریع</h4>
            <ul className="space-y-2">
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-slate-400 hover:text-white transition-colors duration-200 text-sm flex items-center group"
                  >
                    <ExternalLink className="w-3 h-3 ml-2 opacity-0 group-hover:opacity-100 transition-opacity" />
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Contact & Social */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="space-y-4"
          >
            <h4 className="text-lg font-semibold">ارتباط با ما</h4>
            <div className="space-y-3">
              <div className="flex items-center text-slate-400 text-sm">
                <Phone className="w-4 h-4 ml-2 text-green-400" />
                <span>021-44238530</span>
              </div>
              <div className="flex items-center text-slate-400 text-sm">
                <Mail className="w-4 h-4 ml-2 text-blue-400" />
                <span>info@novintalk.com</span>
              </div>
              <div className="flex items-start text-slate-400 text-sm">
                <MapPin className="w-4 h-4 ml-2 mt-0.5 text-red-400 flex-shrink-0" />
                <span>تهران، مرزداران، پلاک 315</span>
              </div>
            </div>
            
            {/* Social Links */}
            <div className="flex space-x-4 space-x-reverse pt-2">
              {socialLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`text-slate-400 ${social.color} transition-colors duration-200 p-2 rounded-lg hover:bg-slate-700/50`}
                  title={social.name}
                >
                  <social.icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Bottom Bar */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="border-t border-slate-700 mt-8 pt-6 flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0"
        >
          <div className="text-slate-400 text-sm text-center md:text-right">
            © {new Date().getFullYear()} نوین تاک. تمامی حقوق محفوظ است.
          </div>
          <div className="flex space-x-6 space-x-reverse text-slate-400 text-sm">
            <Link href="/privacy" className="hover:text-white transition-colors">
              حریم خصوصی
            </Link>
            <Link href="/terms" className="hover:text-white transition-colors">
              شرایط استفاده
            </Link>
          </div>
        </motion.div>
      </div>
    </footer>
  );
} 