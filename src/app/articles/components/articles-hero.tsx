"use client";

import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, BookOpen, Users, Eye, TrendingUp, FileText, Tag } from "lucide-react";
import Link from "next/link";
import { fetchSiteStats } from "@/lib/api/stats";

interface BreadcrumbItem {
  label: string;
  href: string;
}

interface ArticlesHeroProps {
  breadcrumbItems: BreadcrumbItem[];
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2,
      delayChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.8,
      ease: "easeOut",
    },
  },
};

const statsVariants = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.6,
      ease: "easeOut",
    },
  },
  hover: {
    scale: 1.05,
    transition: {
      duration: 0.3,
    },
  },
};

const iconVariants = {
  hidden: { rotate: -180, opacity: 0 },
  visible: {
    rotate: 0,
    opacity: 1,
    transition: {
      duration: 0.8,
      ease: "easeOut",
    },
  },
  hover: {
    rotate: 360,
    transition: {
      duration: 0.6,
    },
  },
};

export default function ArticlesHero({ breadcrumbItems }: ArticlesHeroProps) {
  const { data: stats, isLoading } = useQuery({
    queryKey: ["site-stats"],
    queryFn: fetchSiteStats,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  return (
    <section className=" relative min-h-[70vh] flex items-center justify-center overflow-hidden bg-gradient-to-br from-primary/10 via-primary/5 to-transparent">
      {/* Animated Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0 bg-[url('/images/up-wallpaper.png')] bg-center animate-pulse" />
      </div>

      {/* Floating Elements */}
      <motion.div
        animate={{
          y: [0, -20, 0],
          rotate: [0, 5, 0],
        }}
        transition={{
          duration: 6,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute top-20 left-10 w-20 h-20 bg-primary/20 rounded-full blur-xl"
      />
      <motion.div
        animate={{
          y: [0, 20, 0],
          rotate: [0, -5, 0],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute bottom-20 right-10 w-32 h-32 bg-primary/10 rounded-full blur-2xl"
      />

      <div className="container mx-auto px-4 relative z-10">
        {/* Breadcrumb */}
        <motion.nav
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex items-center justify-center gap-2 text-sm text-gray-600 dark:text-gray-400 mb-8"
        >
          {breadcrumbItems.map((item, index) => (
            <div key={item.href} className="flex items-center gap-2">
              {index > 0 && <ChevronLeft className="w-4 h-4" />}
              <Link
                href={item.href}
                className="hover:text-primary transition-colors duration-300"
              >
                {item.label}
              </Link>
            </div>
          ))}
        </motion.nav>

        {/* Main Content */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="text-center max-w-4xl mx-auto"
        >
          {/* Title with Icon */}
          <motion.div variants={itemVariants} className="flex items-center justify-center gap-4 mb-6">
            <motion.div
              variants={iconVariants}
              whileHover="hover"
              className="p-4 bg-primary/10 rounded-2xl"
            >
              <BookOpen className="w-12 h-12 text-primary" />
            </motion.div>
            <h1 className="text-5xl md:text-7xl font-bold text-gray-900 dark:text-white">
              مقالات
            </h1>
          </motion.div>

          {/* Description */}
          

          {/* Stats Grid */}
          <motion.div
            variants={itemVariants}
            className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto"
          >
            {/* Articles Count */}
            <motion.div
              variants={statsVariants}
              whileHover="hover"
              className="group relative p-8 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-3xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-200/50 dark:border-gray-700/50"
            >
              <motion.div
                variants={iconVariants}
                whileHover="hover"
                className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:shadow-lg transition-shadow"
              >
                <FileText className="w-8 h-8 text-white" />
              </motion.div>
              <div className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-2">
                {isLoading ? (
                  <div className="animate-pulse bg-gray-200 dark:bg-gray-700 rounded h-12 w-16 mx-auto" />
                ) : (
                  <motion.span
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.8, delay: 0.5 }}
                  >
                    {stats?.totalArticles || 0}
                  </motion.span>
                )}
              </div>
              <div className="text-gray-600 dark:text-gray-400 font-medium">
                مقالات منتشر شده
              </div>
            </motion.div>

            {/* Categories Count */}
            <motion.div
              variants={statsVariants}
              whileHover="hover"
              className="group relative p-8 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-3xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-200/50 dark:border-gray-700/50"
            >
              <motion.div
                variants={iconVariants}
                whileHover="hover"
                className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:shadow-lg transition-shadow"
              >
                <Tag className="w-8 h-8 text-white" />
              </motion.div>
              <div className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-2">
                {isLoading ? (
                  <div className="animate-pulse bg-gray-200 dark:bg-gray-700 rounded h-12 w-16 mx-auto" />
                ) : (
                  <motion.span
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.8, delay: 0.7 }}
                  >
                    {stats?.totalCategories || 0}
                  </motion.span>
                )}
              </div>
              <div className="text-gray-600 dark:text-gray-400 font-medium">
                دسته‌بندی‌ها
              </div>
            </motion.div>

            {/* Total Views */}
            <motion.div
              variants={statsVariants}
              whileHover="hover"
              className="group relative p-8 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-3xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-200/50 dark:border-gray-700/50"
            >
              <motion.div
                variants={iconVariants}
                whileHover="hover"
                className="w-16 h-16 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:shadow-lg transition-shadow"
              >
                <Eye className="w-8 h-8 text-white" />
              </motion.div>
              <div className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-2">
                {isLoading ? (
                  <div className="animate-pulse bg-gray-200 dark:bg-gray-700 rounded h-12 w-16 mx-auto" />
                ) : (
                  <motion.span
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.8, delay: 0.9 }}
                  >
                    {stats?.totalViews ? Math.floor(stats.totalViews / 1000) + 'K' : '0'}
                  </motion.span>
                )}
              </div>
              <div className="text-gray-600 dark:text-gray-400 font-medium">
                کل بازدیدها
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
} 