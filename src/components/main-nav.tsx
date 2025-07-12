'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Menu, X, Search, Phone, Building2, Layers, Package, Newspaper, Contact, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { motion, AnimatePresence } from 'framer-motion';

const navItems = [
  { label: 'شرکت بازرگانی هادی', href: '/', icon: Building2 },
  { label: 'دسته بندی خدمات', href: '/services', icon: Layers },
  { label: 'لیست محصولات', href: '/products', icon: Package },
  { label: 'رسانه', href: '/media', icon: Newspaper },
  { label: 'تماس با ما', href: '/contact', icon: Contact },
];

export function MainNav() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 0);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className={cn(
      'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
      isScrolled ? 'bg-white/95 backdrop-blur-sm shadow-lg' : 'bg-[#D40F0F]'
    )}>
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link 
            href="/" 
            className="text-white font-bold text-2xl hover:scale-105 transition-transform duration-200"
          >
            دیجی لیزر
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8 space-x-reverse">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'group flex items-center space-x-2 space-x-reverse px-4 py-2 rounded-full transition-all duration-200',
                    isScrolled 
                      ? 'text-gray-900 hover:bg-gray-100' 
                      : 'text-white hover:bg-white/10'
                  )}
                >
                  <Icon className="w-5 h-5 transition-transform duration-200 group-hover:scale-110" />
                  <span className="text-sm font-medium">{item.label}</span>
                  <ChevronDown className="w-4 h-4 opacity-0 -translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200" />
                </Link>
              );
            })}
          </nav>

          {/* Search and Contact */}
          <div className="hidden md:flex items-center space-x-4 space-x-reverse">
            <div className="relative group">
              <Input
                type="search"
                placeholder="جستجو..."
                className="w-48 bg-gray-100/80 backdrop-blur-sm border-none focus-visible:ring-[#D40F0F] transition-all duration-200 group-hover:w-56"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 transition-transform duration-200 group-hover:scale-110" />
            </div>
            <a
              href="tel:09127982499"
              className={cn(
                'flex items-center px-4 py-2 rounded-full transition-all duration-200',
                isScrolled 
                  ? 'text-gray-900 hover:bg-gray-100' 
                  : 'text-white hover:bg-white/10'
              )}
            >
              <Phone className="w-5 h-5 ml-2 transition-transform duration-200 hover:scale-110" />
              <span className="text-sm font-medium">۰۹۱۲۷۹۸۲۴۹۹</span>
            </a>
          </div>

          {/* Mobile Menu Button */}
          <motion.button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden text-white p-2 rounded-full hover:bg-white/10 transition-colors duration-200"
            whileTap={{ scale: 0.95 }}
            aria-label="منو"
          >
            <motion.div
              animate={isOpen ? "open" : "closed"}
              variants={{
                open: { rotate: 180 },
                closed: { rotate: 0 }
              }}
              transition={{ duration: 0.2 }}
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </motion.div>
          </motion.button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
            className="md:hidden fixed inset-x-0 top-20 bg-white/95 backdrop-blur-sm shadow-lg"
          >
            <div className="container mx-auto px-4 py-4">
              <nav className="flex flex-col space-y-4">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <motion.div
                      key={item.href}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Link
                        href={item.href}
                        className="flex items-center space-x-3 space-x-reverse p-3 rounded-lg text-gray-900 hover:bg-gray-100 transition-colors duration-200"
                        onClick={() => setIsOpen(false)}
                      >
                        <Icon className="w-5 h-5 text-[#D40F0F]" />
                        <span className="font-medium">{item.label}</span>
                      </Link>
                    </motion.div>
                  );
                })}
                <div className="pt-4 border-t border-gray-200">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, delay: 0.1 }}
                    className="relative mb-4"
                  >
                    <Input
                      type="search"
                      placeholder="جستجو..."
                      className="w-full bg-gray-100/80 backdrop-blur-sm border-none focus-visible:ring-[#D40F0F]"
                    />
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  </motion.div>
                  <motion.a
                    href="tel:09127982499"
                    className="flex items-center p-3 rounded-lg text-gray-900 hover:bg-gray-100 transition-colors duration-200"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, delay: 0.2 }}
                  >
                    <Phone className="w-5 h-5 ml-2 text-[#D40F0F]" />
                    <span className="font-medium">۰۹۱۲۷۹۸۲۴۹۹</span>
                  </motion.a>
                </div>
              </nav>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
} 