"use client";

import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { Home, ChevronLeft, BookOpen, Users, Eye } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface SiteStats {
  totalArticles: number;
  totalAuthors: number;
  totalViews: number;
}

async function fetchSiteStats(): Promise<SiteStats> {
  const apiUrl = process.env.NEXT_PUBLIC_STRAPI_API_URL;
  if (!apiUrl) {
    throw new Error('NEXT_PUBLIC_STRAPI_API_URL is not defined');
  }

  try {
    // Fetch articles with pagination to get total count
    const articlesResponse = await fetch(`${apiUrl}/api/articles?pagination[pageSize]=1`);
    const articlesData = await articlesResponse.json();
    const totalArticles = articlesData.meta?.pagination?.total || 0;

    // For now, we'll calculate authors and views from articles
    // In a real scenario, you might want separate endpoints for these
    const allArticlesResponse = await fetch(`${apiUrl}/api/articles?populate=author&pagination[pageSize]=100`);
    const allArticlesData = await allArticlesResponse.json();
    
    const uniqueAuthors = new Set();
    let totalViews = 0;
    
    allArticlesData.data?.forEach((article: any) => {
      if (article.author?.name) {
        uniqueAuthors.add(article.author.name);
      }
      // If you have a views field in your articles, use it
      // totalViews += article.views || 0;
    });

    // For demo purposes, we'll use some calculated values
    totalViews = totalArticles * 150; // Assume average 150 views per article

    return {
      totalArticles,
      totalAuthors: uniqueAuthors.size || 5, // Fallback to 5 if no authors found
      totalViews,
    };
  } catch (error) {
    console.error('Error fetching site stats:', error);
    return {
      totalArticles: 50,
      totalAuthors: 10,
      totalViews: 7500,
    };
  }
}

const breadcrumbItems = [
  { label: 'خانه', href: '/' },
  { label: 'مقالات', href: '/articles' },
];

const stats = [
  { label: 'مقالات منتشر شده', value: '120+' },
  { label: 'نویسندگان فعال', value: '25+' },
  { label: 'بازدید ماهانه', value: '50K+' },
];

interface ArticlesHeroProps {
  breadcrumbItems?: Array<{ label: string; href: string }>;
}

export async function ArticlesHero({ breadcrumbItems: propBreadcrumbItems }: ArticlesHeroProps) {
  const siteStats = await fetchSiteStats();
  const items = propBreadcrumbItems || breadcrumbItems;

  return (
    <div className="relative min-h-[60vh] flex items-center justify-center overflow-hidden bg-gradient-to-br from-gray-900 via-gray-800 to-black">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]" />
      
      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 text-center">
        {/* Breadcrumb */}
        <nav className="flex justify-center mb-8" aria-label="Breadcrumb">
          <ol className="inline-flex items-center space-x-1 md:space-x-3 space-x-reverse">
            {items.map((item, index) => (
              <li key={item.href} className="inline-flex items-center">
                {index > 0 && (
                  <ChevronLeft className="w-4 h-4 text-gray-400 mx-2" />
                )}
                <Link
                  href={item.href}
                  className={cn(
                    "text-sm font-medium transition-colors hover:text-red-400",
                    index === items.length - 1
                      ? "text-red-400"
                      : "text-gray-300 hover:text-white"
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ol>
        </nav>

        {/* Main Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-4xl mx-auto"
        >
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
            مقالات
            <span className="text-red-400 mr-3">تخصصی</span>
          </h1>
          
          <p className="text-xl md:text-2xl text-gray-300 mb-12 leading-relaxed">
            مجموعه‌ای از بهترین مقالات آموزشی و تخصصی در زمینه تکنولوژی و نوآوری
          </p>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-2xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-center"
            >
              <div className="text-3xl md:text-4xl font-bold text-red-400 mb-2">
                {siteStats.totalArticles}+
              </div>
              <div className="text-gray-300 text-sm md:text-base">مقالات منتشر شده</div>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="text-center"
            >
              <div className="text-3xl md:text-4xl font-bold text-red-400 mb-2">
                {siteStats.totalAuthors}+
              </div>
              <div className="text-gray-300 text-sm md:text-base">نویسندگان فعال</div>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="text-center"
            >
              <div className="text-3xl md:text-4xl font-bold text-red-400 mb-2">
                {Math.floor(siteStats.totalViews / 1000)}K+
              </div>
              <div className="text-gray-300 text-sm md:text-base">بازدید ماهانه</div>
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* Decorative Elements */}
      <div className="absolute top-20 left-10 w-20 h-20 bg-red-500/10 rounded-full blur-xl" />
      <div className="absolute bottom-20 right-10 w-32 h-32 bg-red-500/5 rounded-full blur-2xl" />
    </div>
  );
} 