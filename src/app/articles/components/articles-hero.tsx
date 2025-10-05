"use client";

import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, BookOpen, FileText, Tag, Eye } from "lucide-react";
import Link from "next/link";
import { fetchSiteStats } from "@/lib/api/stats";

interface BreadcrumbItem {
  label: string;
  href: string;
}

interface ArticlesHeroProps {
  breadcrumbItems: BreadcrumbItem[];
}

export default function ArticlesHero({ breadcrumbItems }: ArticlesHeroProps) {
  const { data: stats, isLoading } = useQuery({
    queryKey: ["site-stats"],
    queryFn: fetchSiteStats,
    staleTime: 5 * 60 * 1000,
  });

  return (
    <section className="relative bg-gradient-to-br from-slate-50 via-white to-slate-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 border-b border-gray-200 dark:border-gray-700">
      <div className="container mx-auto px-4 py-16">
        {/* Breadcrumb */}
        <nav className="flex items-center justify-center gap-2 text-sm text-gray-600 dark:text-gray-400 mb-12">
          {breadcrumbItems.map((item, index) => (
            <div key={item.href} className="flex items-center gap-2">
              {index > 0 && <ChevronLeft className="w-4 h-4" />}
              <Link
                href={item.href}
                className="hover:text-primary transition-colors"
              >
                {item.label}
              </Link>
            </div>
          ))}
        </nav>

        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-3 mb-6">
            <div className="p-3 bg-primary/10 rounded-xl">
              <BookOpen className="w-10 h-10 text-primary" />
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 dark:text-white">
              مقالات
            </h1>
          </div>
          <p className="text-lg text-gray-600 dark:text-gray-300 leading-relaxed">
            مجموعه‌ای جامع از مقالات تخصصی و آموزشی در حوزه‌های مختلف
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          {/* Articles Count */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                <FileText className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
            <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
              {isLoading ? (
                <div className="animate-pulse bg-gray-200 dark:bg-gray-700 rounded h-9 w-16" />
              ) : (
                <>{stats?.totalArticles || 0}</>
              )}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              مقالات منتشر شده
            </div>
          </div>

          {/* Categories Count */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-xl">
                <Tag className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
            </div>
            <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
              {isLoading ? (
                <div className="animate-pulse bg-gray-200 dark:bg-gray-700 rounded h-9 w-16" />
              ) : (
                <>{stats?.totalCategories || 0}</>
              )}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              دسته‌بندی‌ها
            </div>
          </div>

          {/* Total Views */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-xl">
                <Eye className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
            <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
              {isLoading ? (
                <div className="animate-pulse bg-gray-200 dark:bg-gray-700 rounded h-9 w-16" />
              ) : (
                <>{stats?.totalViews ? Math.floor(stats.totalViews / 1000) + 'K' : '0'}</>
              )}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              کل بازدیدها
            </div>
          </div>
        </div>
      </div>
    </section>
  );
} 