"use client";

import { usePathname } from "next/navigation";
import { Footer } from "@/components/footer";

export function ConditionalFooter() {
  const pathname = usePathname();
  
  // صفحاتی که نباید فوتر داشته باشند (صفحات داشبورد)
  const dashboardPaths = [
    '/dashboard',
    '/companies', 
    '/basic-info',
    '/gallery',
    '/contact-forms',
    '/devices',
    '/users',
    '/permissions',
    '/profile'
  ];
  
  // بررسی اینکه آیا در بخش داشبورد هستیم یا نه
  const isDashboard = dashboardPaths.some(path => pathname.startsWith(path));
  
  // اگر در داشبورد هستیم، فوتر نمایش داده نشود
  if (isDashboard) {
    return null;
  }
  
  return <Footer />;
} 