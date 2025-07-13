"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Menu,
  X,
  Sun,
  Moon,
  User,
  LogOut,
  Settings,
  Bell,
  Heart,
  Home,
  Newspaper,
  Phone,
  Mail,
  ChevronDown,
  Globe,
  MessageCircle,
  BookOpen,
  Users,
  Building2,
  Package,
  Layers,
  Contact,
  UserPlus,
  LogIn,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GlobalSearch } from "@/components/global-search";

// Navigation items
const mainNavItems = [
  { label: "خانه", href: "/", icon: Home },
  { label: "مقالات", href: "/articles", icon: Newspaper },
  { label: "محصولات", href: "/products", icon: Package },
  { 
    label: "خدمات", 
    href: "/services", 
    icon: Layers,
    submenu: [
      { label: "تعمیرات دستگاه لیزر", href: "/services/laser-repair", icon: Settings },
      { label: "مشاوره خرید دستگاه لیزر", href: "/services/laser-consultation", icon: MessageCircle }
    ]
  },
  { label: "تماس با ما", href: "/contact", icon: Contact },
];

const quickLinks = [
  { label: "وبلاگ", href: "/blog", icon: BookOpen },
  { label: "انجمن", href: "/community", icon: Users },
  { label: "پشتیبانی", href: "/support", icon: MessageCircle },
];

export function Header() {
  const { setTheme, theme } = useTheme();
  const router = useRouter();
  const pathname = usePathname();
  
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [notifications] = useState(3);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileOpenDropdown, setMobileOpenDropdown] = useState<string | null>(null);
  
  const searchRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 0);
    };

    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsSearchOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpenDropdown(null);
      }
    };

    window.addEventListener("scroll", handleScroll);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Check if current path is active
  const isActiveLink = (href: string) => {
    if (href === "/") {
      return pathname === "/";
    }
    return pathname.startsWith(href);
  };

  return (
    <>
      {/* Top Bar */}
      <div className="hidden lg:block bg-muted/50 border-b border-border">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-10 text-sm">
            <div className="flex items-center space-x-6 space-x-reverse">
              <a
                href="tel:+989127982499"
                className="flex items-center text-muted-foreground hover:text-primary transition-colors"
              >
                <Phone className="w-4 h-4 ml-1" />
                ۰۹۱۲-۰۹۳۲-۵۶۲
              </a>
              <a
                href="mailto:info@dglaser.ir"
                className="flex items-center text-muted-foreground hover:text-primary transition-colors"
              >
                <Mail className="w-4 h-4 ml-1" />
                info@dglaser.ir
              </a>
            </div>
            <div className="flex items-center space-x-4 space-x-reverse">
              <span className="text-muted-foreground">
                به dglaser خوش آمدید
              </span>
              <div className="flex items-center space-x-2 space-x-reverse">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 px-2 text-xs text-muted-foreground hover:text-primary"
                >
                  <Globe className="w-3 h-3 ml-1" />
                  فارسی
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <header
        className={cn(
          "sticky top-0 z-50 w-full transition-all duration-300 bg-background/95 backdrop-blur-md shadow-sm border-b border-border",
          isScrolled && "shadow-md"
        )}
      >
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16 lg:h-20">
            {/* Logo */}
            <Link
              href="/"
              className="flex items-center group"
            >
              <div className="relative w-32 h-10 lg:w-40 lg:h-12">
                <Image
                  src="/HBC-LOGO-1-300x81.webp"
                  alt="HBC Logo"
                  fill
                  className="object-contain group-hover:scale-105 transition-transform duration-200"
                  priority
                />
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center space-x-8 space-x-reverse">
              {mainNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = isActiveLink(item.href);
                
                // If item has submenu, render dropdown
                if (item.submenu) {
                  return (
                    <div key={item.href} className="relative" ref={dropdownRef}>
                      <button
                        onClick={() => setOpenDropdown(openDropdown === item.label ? null : item.label)}
                        className={cn(
                          "flex items-center space-x-2 space-x-reverse px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200",
                          isActive || openDropdown === item.label
                            ? "text-primary bg-primary/10"
                            : "text-foreground hover:text-primary hover:bg-primary/5"
                        )}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{item.label}</span>
                        <ChevronDown className={cn(
                          "w-4 h-4 transition-transform duration-200",
                          openDropdown === item.label && "rotate-180"
                        )} />
                      </button>
                      
                      <AnimatePresence>
                        {openDropdown === item.label && (
                          <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="absolute top-full left-0 mt-2 w-64 bg-background border border-border rounded-lg shadow-lg z-50"
                          >
                            <div className="py-2">
                              {item.submenu.map((subItem) => {
                                const SubIcon = subItem.icon;
                                const isSubActive = isActiveLink(subItem.href);
                                
                                return (
                                  <Link
                                    key={subItem.href}
                                    href={subItem.href}
                                    onClick={() => setOpenDropdown(null)}
                                    className={cn(
                                      "flex items-center space-x-3 space-x-reverse px-4 py-3 text-sm transition-colors duration-200",
                                      isSubActive
                                        ? "text-primary bg-primary/10"
                                        : "text-foreground hover:text-primary hover:bg-muted"
                                    )}
                                  >
                                    <SubIcon className="w-4 h-4" />
                                    <span>{subItem.label}</span>
                                  </Link>
                                );
                              })}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                }
                
                // Regular menu item without submenu
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center space-x-2 space-x-reverse px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200",
                      isActive
                        ? "text-primary bg-primary/10"
                        : "text-foreground hover:text-primary hover:bg-primary/5"
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            {/* Right Side Actions */}
            <div className="flex items-center space-x-2 space-x-reverse">
              {/* Global Search */}
              <div className="hidden lg:block">
                <GlobalSearch />
              </div>
              
              {/* Mobile Search Button */}
              <div className="lg:hidden" ref={searchRef}>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsSearchOpen(!isSearchOpen)}
                  className="text-muted-foreground hover:text-primary"
                >
                  <Search className="w-5 h-5" />
                </Button>

                {/* Mobile Search Dropdown */}
                <AnimatePresence>
                  {isSearchOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="absolute top-full left-0 right-0 mt-2 z-50 px-4"
                    >
                      <GlobalSearch />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Theme Toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
                className="hidden sm:flex text-muted-foreground hover:text-primary"
          >
            <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">تغییر تم</span>
          </Button>

              {/* Login/Register Buttons */}
              <div className="hidden sm:flex items-center space-x-2 space-x-reverse">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => router.push("/login")}
                  className="flex items-center space-x-2 space-x-reverse text-muted-foreground hover:text-primary"
                >
                  <LogIn className="w-4 h-4" />
                  <span>ورود</span>
                </Button>
                <Button
                  size="sm"
                  onClick={() => router.push("/register")}
                  className="flex items-center space-x-2 space-x-reverse bg-primary hover:bg-primary/90"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>ثبت نام</span>
                </Button>
              </div>

              {/* Mobile Menu */}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="lg:hidden text-muted-foreground hover:text-primary"
              >
                <Menu className="w-6 h-6" />
              </Button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden bg-background border-t border-border"
            >
              <div className="container mx-auto px-4 py-4">
                <nav className="space-y-2">
                  {mainNavItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = isActiveLink(item.href);
                    
                    // If item has submenu, render expandable menu
                    if (item.submenu) {
                      return (
                        <div key={item.href} className="space-y-1">
                          <button
                            onClick={() => setMobileOpenDropdown(mobileOpenDropdown === item.label ? null : item.label)}
                            className={cn(
                              "flex items-center justify-between w-full p-3 rounded-lg transition-colors",
                              isActive || mobileOpenDropdown === item.label
                                ? "bg-primary/10 text-primary"
                                : "text-foreground hover:bg-muted hover:text-primary"
                            )}
                          >
                            <div className="flex items-center space-x-3 space-x-reverse">
                              <Icon className="w-5 h-5" />
                              <span className="font-medium">{item.label}</span>
                            </div>
                            <ChevronDown className={cn(
                              "w-4 h-4 transition-transform duration-200",
                              mobileOpenDropdown === item.label && "rotate-180"
                            )} />
                          </button>
                          
                          <AnimatePresence>
                            {mobileOpenDropdown === item.label && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                className="overflow-hidden"
                              >
                                <div className="space-y-1 mr-8">
                                  {item.submenu.map((subItem) => {
                                    const SubIcon = subItem.icon;
                                    const isSubActive = isActiveLink(subItem.href);
                                    
                                    return (
                                      <Link
                                        key={subItem.href}
                                        href={subItem.href}
                                        onClick={() => {
                                          setIsMobileMenuOpen(false);
                                          setMobileOpenDropdown(null);
                                        }}
                                        className={cn(
                                          "flex items-center space-x-3 space-x-reverse p-3 rounded-lg transition-colors",
                                          isSubActive
                                            ? "bg-primary/10 text-primary"
                                            : "text-foreground hover:bg-muted hover:text-primary"
                                        )}
                                      >
                                        <SubIcon className="w-4 h-4" />
                                        <span className="font-medium">{subItem.label}</span>
                                      </Link>
                                    );
                                  })}
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    }
                    
                    // Regular menu item without submenu
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={cn(
                          "flex items-center space-x-3 space-x-reverse p-3 rounded-lg transition-colors",
                          isActive
                            ? "bg-primary/10 text-primary"
                            : "text-foreground hover:bg-muted hover:text-primary"
                        )}
                      >
                        <Icon className="w-5 h-5" />
                        <span className="font-medium">{item.label}</span>
                      </Link>
                    );
                  })}
                </nav>

                {/* Mobile Auth Buttons */}
                <div className="flex space-x-2 space-x-reverse mt-4 pt-4 border-t border-border">
                  <Button
                    variant="outline"
                    className="flex-1 border-border text-foreground hover:text-primary"
                    onClick={() => {
                      router.push("/login");
                      setIsMobileMenuOpen(false);
                    }}
                  >
                    <LogIn className="w-4 h-4 ml-2" />
                    ورود
                  </Button>
                  <Button
                    className="flex-1 bg-primary hover:bg-primary/90"
                    onClick={() => {
                      router.push("/register");
                      setIsMobileMenuOpen(false);
                    }}
                  >
                    <UserPlus className="w-4 h-4 ml-2" />
                    ثبت نام
                  </Button>
        </div>
      </div>
            </motion.div>
          )}
        </AnimatePresence>
    </header>
    </>
  );
} 