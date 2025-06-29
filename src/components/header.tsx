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

// Navigation items
const mainNavItems = [
  { label: "خانه", href: "/", icon: Home },
  { label: "مقالات", href: "/articles", icon: Newspaper },
  { label: "محصولات", href: "/products", icon: Package },
  { label: "خدمات", href: "/services", icon: Layers },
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
  const [searchQuery, setSearchQuery] = useState("");
  const [notifications] = useState(3);
  
  const searchRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Handle outside clicks
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsSearchOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Handle search
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
      setIsSearchOpen(false);
    }
  };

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
                ۰۹۱۲-۷۹۸-۲۴۹۹
              </a>
              <a
                href="mailto:info@hbc.com"
                className="flex items-center text-muted-foreground hover:text-primary transition-colors"
              >
                <Mail className="w-4 h-4 ml-1" />
                info@hbc.com
              </a>
            </div>
            <div className="flex items-center space-x-4 space-x-reverse">
              <span className="text-muted-foreground">
                به HBC خوش آمدید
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
              {/* Search - Made Smaller */}
              <div className="relative" ref={searchRef}>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsSearchOpen(!isSearchOpen)}
                  className="lg:hidden text-muted-foreground hover:text-primary"
                >
                  <Search className="w-5 h-5" />
                </Button>
                
                <div className="hidden lg:block">
                  <form onSubmit={handleSearch} className="relative">
                    <Input
                      type="search"
                      placeholder="جستجو..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-48 bg-muted/50 border-border text-foreground placeholder:text-muted-foreground focus-visible:ring-primary pl-10 text-sm"
                    />
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  </form>
                </div>

                {/* Mobile Search Dropdown */}
                <AnimatePresence>
                  {isSearchOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="absolute top-full left-0 right-0 mt-2 lg:hidden z-50"
                    >
                      <form onSubmit={handleSearch} className="relative">
                        <Input
                          type="search"
                          placeholder="جستجو..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-full bg-background border-border text-foreground shadow-lg pl-10"
                          autoFocus
                        />
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      </form>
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