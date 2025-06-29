"use client";

import { usePathname } from "next/navigation";
import { Header } from "@/components/header";

export function ConditionalHeader() {
  const pathname = usePathname();
  
  // صفحاتی که نباید هدر داشته باشند (صفحات داشبورد)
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
  
  // اگر در داشبورد هستیم، هدر نمایش داده نشود
  if (isDashboard) {
    return null;
  }
  
  return <Header />;
} 