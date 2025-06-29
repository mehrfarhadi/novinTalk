import Link from 'next/link';
import Image from 'next/image';
import { Building2, Layers, Package, Newspaper, Contact, Phone, Search } from 'lucide-react';

const navItems = [
  { label: 'شرکت بازرگانی هادی', href: '/', icon: Building2 },
  { label: 'دسته بندی خدمات', href: '/services', icon: Layers },
  { label: 'لیست محصولات', href: '/products', icon: Package },
  { label: 'رسانه', href: '/media', icon: Newspaper },
  { label: 'تماس با ما', href: '/contact', icon: Contact },
];

export function SiteNav() {
  return (
    <div className="relative">
      {/* Desktop Navigation */}
      <header className="bg-gradient-to-b from-[#D40F0F] to-[#8B0000] border-b border-white/10">
        <div className="container mx-auto">
          <div className="flex items-center justify-between h-16 px-4">
            {/* Logo */}
            <Link 
              href="/" 
              className="relative w-28 h-10 hover:opacity-90 transition-opacity duration-200"
            >
              <Image
                src="/hbc.png"
                alt="HBC Logo"
                fill
                className="object-contain"
                priority
              />
            </Link>

            {/* Desktop Menu */}
            <nav className="hidden lg:flex items-center gap-6">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="group flex items-center gap-2 px-3 py-2 rounded-lg text-white/90 hover:text-white hover:bg-white/10 transition-colors"
                  >
                    <Icon className="w-5 h-5" />
                    <span className="text-sm font-medium">{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            {/* Contact and Search */}
            <div className="hidden lg:flex items-center gap-4">
              <form className="relative">
                <input
                  type="search"
                  placeholder="جستجو..."
                  className="w-40 bg-white/10 border border-white/20 rounded-lg px-3 py-1.5 text-sm text-white placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-white/30 transition-all"
                />
                <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-white/60" />
              </form>
              <a
                href="tel:09127982499"
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-white/90 hover:text-white hover:bg-white/10 transition-colors"
              >
                <Phone className="w-5 h-5" />
                <span className="text-sm font-medium">۰۹۱۲۷۹۸۲۴۹۹</span>
              </a>
            </div>

            {/* Mobile Menu Button */}
            <button
              type="button"
              className="lg:hidden text-white p-2 rounded-lg hover:bg-white/10 transition-colors"
              aria-label="منو"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu - Server Side */}
      <div className="lg:hidden bg-gradient-to-b from-[#8B0000] to-[#D40F0F] border-b border-white/10">
        <div className="container mx-auto px-4 py-2">
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg text-white/90 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-sm font-medium">{item.label}</span>
                </Link>
              );
            })}
            <div className="pt-2 mt-2 border-t border-white/10">
              <form className="relative mb-2">
                <input
                  type="search"
                  placeholder="جستجو..."
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-1.5 text-sm text-white placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-white/30"
                />
                <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-white/60" />
              </form>
              <a
                href="tel:09127982499"
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-white/90 hover:text-white hover:bg-white/10 transition-colors"
              >
                <Phone className="w-5 h-5" />
                <span className="text-sm font-medium">۰۹۱۲۷۹۸۲۴۹۹</span>
              </a>
            </div>
          </nav>
        </div>
      </div>
    </div>
  );
}