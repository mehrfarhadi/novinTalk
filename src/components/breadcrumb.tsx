"use client";

import Link from "next/link";
import { ChevronLeft, Home } from "lucide-react";
import { motion } from "framer-motion";

interface BreadcrumbItem {
  label: string;
  href: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
}

export function Breadcrumb({ items }: BreadcrumbProps) {
  return (
    <nav className="flex items-center space-x-2 space-x-reverse text-sm">
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Link
          href="/"
          className="flex items-center text-white/70 hover:text-white transition-colors duration-200 group"
        >
          <Home className="w-4 h-4 ml-1 group-hover:scale-110 transition-transform duration-200" />
          <span>خانه</span>
        </Link>
      </motion.div>
      
      {items.slice(1).map((item, index) => (
        <motion.div
          key={item.href}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: (index + 1) * 0.1 }}
          className="flex items-center"
        >
          <ChevronLeft className="w-4 h-4 mx-2 text-white/50" />
          {index === items.length - 2 ? (
            <span className="text-white font-medium">{item.label}</span>
          ) : (
            <Link
              href={item.href}
              className="text-white/70 hover:text-white transition-colors duration-200 hover:underline"
            >
              {item.label}
            </Link>
          )}
        </motion.div>
      ))}
    </nav>
  );
}