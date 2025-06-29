"use client";

import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { Search, Calendar, User, Tag, ChevronLeft, ChevronRight } from "lucide-react";
import { fetchArticles, type Article } from "@/lib/api/articles";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";

interface ArticlesListProps {
  initialArticles: {
    data: Article[];
    meta: {
      pagination: {
        page: number;
        pageSize: number;
        pageCount: number;
        total: number;
      };
    };
  };
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const cardVariants = {
  hidden: { 
    opacity: 0, 
    y: 20,
    scale: 0.95,
  },
  visible: { 
    opacity: 1, 
    y: 0,
    scale: 1,
    transition: {
      duration: 0.5,
      ease: "easeOut",
    },
  },
  hover: {
    y: -8,
    scale: 1.02,
    transition: {
      duration: 0.3,
      ease: "easeOut",
    },
  },
};

// Helper function to get image URL
const getImageUrl = (article: Article): string => {
  // Check different possible image sources
  if (article.cover?.url) {
    // If URL starts with http, use as is
    if (article.cover.url.startsWith('http')) {
      return article.cover.url;
    }
    // Otherwise, prepend Strapi base URL
    return `${process.env.NEXT_PUBLIC_STRAPI_API_URL || 'http://localhost:1337'}${article.cover.url}`;
  }
  
  // Fallback to placeholder
  return "/placeholder-article.jpg";
};

export default function ArticlesList({ initialArticles }: ArticlesListProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 20;

  const { data: articlesData, isLoading, error } = useQuery({
    queryKey: ["articles", currentPage, searchQuery],
    queryFn: () => fetchArticles(searchQuery, currentPage, pageSize),
    initialData: currentPage === 1 && !searchQuery ? initialArticles : undefined,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const articles = articlesData?.data || [];
  const pagination = articlesData?.meta?.pagination;

  // Generate pagination numbers
  const paginationNumbers = useMemo(() => {
    if (!pagination) return [];
    
    const { page, pageCount } = pagination;
    const numbers = [];
    
    // Always show first page
    if (pageCount > 1) numbers.push(1);
    
    // Show pages around current page
    const start = Math.max(2, page - 1);
    const end = Math.min(pageCount - 1, page + 1);
    
    // Add ellipsis if needed
    if (start > 2) numbers.push('...');
    
    // Add pages around current
    for (let i = start; i <= end; i++) {
      if (i !== 1 && i !== pageCount) {
        numbers.push(i);
      }
    }
    
    // Add ellipsis if needed
    if (end < pageCount - 1) numbers.push('...');
    
    // Always show last page
    if (pageCount > 1) numbers.push(pageCount);
    
    return numbers;
  }, [pagination]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
  };

  if (error) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-center py-16"
      >
        <div className="text-red-500 text-lg mb-4">خطا در بارگذاری مقالات</div>
        <Button onClick={() => window.location.reload()}>تلاش مجدد</Button>
      </motion.div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Search Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-2xl mx-auto"
      >
        <form onSubmit={handleSearch} className="relative">
          <Input
            type="search"
            placeholder="جستجو در مقالات..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-14 pl-12 pr-6 text-lg bg-white/90 backdrop-blur-sm border-2 border-gray-200 focus:border-primary focus:ring-4 focus:ring-primary/20 rounded-2xl shadow-lg"
          />
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-gray-400" />
        </form>
      </motion.div>

      {/* Articles Count */}
      {pagination && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-center text-gray-600"
        >
          نمایش {((pagination.page - 1) * pagination.pageSize) + 1} تا{" "}
          {Math.min(pagination.page * pagination.pageSize, pagination.total)} از{" "}
          {pagination.total} مقاله
        </motion.div>
      )}

      {/* Loading State */}
      {isLoading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
        >
          {[...Array(8)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="bg-gray-200 rounded-2xl h-48 mb-4"></div>
              <div className="space-y-2">
                <div className="bg-gray-200 rounded h-4 w-3/4"></div>
                <div className="bg-gray-200 rounded h-4 w-1/2"></div>
              </div>
            </div>
          ))}
        </motion.div>
      )}

      {/* Articles Grid */}
      {!isLoading && (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
        >
          <AnimatePresence>
            {articles.map((article) => {
              const imageUrl = getImageUrl(article);
              
              return (
                <motion.div
                  key={article.id}
                  variants={cardVariants}
                  whileHover="hover"
                  layout
                >
                  <Link href={`/articles/${article.slug}`}>
                    <Card className="h-full overflow-hidden bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-2xl transition-all duration-300 group">
                      {/* Article Image */}
                      <div className="relative h-48 overflow-hidden bg-gray-100">
                        <Image
                          src={imageUrl}
                          alt={article.title}
                          fill
                          className="object-cover transition-transform duration-500 group-hover:scale-110"
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                          onError={(e) => {
                            // Fallback to placeholder on error
                            const target = e.target as HTMLImageElement;
                            target.src = "/placeholder-article.jpg";
                          }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        
                        {/* Category Badge */}
                        {article.category && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="absolute top-4 right-4"
                          >
                            <Badge 
                              variant="secondary" 
                              className="bg-white/90 text-gray-800 backdrop-blur-sm"
                            >
                              <Tag className="w-3 h-3 ml-1" />
                              {article.category.name}
                            </Badge>
                          </motion.div>
                        )}
                      </div>

                      <CardHeader className="pb-2">
                        <h3 className="font-bold text-lg leading-tight line-clamp-2 group-hover:text-primary transition-colors duration-200">
                          {article.title}
                        </h3>
                      </CardHeader>

                      <CardContent className="pt-0">
                        <div className="flex items-center justify-between text-sm text-gray-500 mb-3">
                          <div className="flex items-center">
                            <Calendar className="w-4 h-4 ml-1" />
                            {formatDate(article.createdAt)}
                          </div>
                          {article.author && (
                            <div className="flex items-center">
                              <User className="w-4 h-4 ml-1" />
                              {article.author.name}
                            </div>
                          )}
                        </div>
                        
                        {/* Read More Arrow */}
                        <div className="flex items-center text-primary font-medium text-sm group-hover:translate-x-1 transition-transform duration-200">
                          <span>مطالعه بیشتر</span>
                          <ChevronLeft className="w-4 h-4 mr-1" />
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Empty State */}
      {!isLoading && articles.length === 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-16"
        >
          <div className="text-6xl mb-4">📝</div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">
            مقاله‌ای یافت نشد
          </h3>
          <p className="text-gray-500">
            {searchQuery ? "جستجوی خود را تغییر دهید" : "هنوز مقاله‌ای منتشر نشده است"}
          </p>
        </motion.div>
      )}

      {/* Pagination */}
      {pagination && pagination.pageCount > 1 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="flex justify-center items-center space-x-2 space-x-reverse mt-12"
        >
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            className="flex items-center"
          >
            <ChevronRight className="w-4 h-4 ml-1" />
            قبلی
          </Button>

          <div className="flex items-center space-x-1 space-x-reverse">
            {paginationNumbers.map((number, index) => (
              <div key={index}>
                {number === '...' ? (
                  <span className="px-3 py-2 text-gray-400">...</span>
                ) : (
                  <Button
                    variant={currentPage === number ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setCurrentPage(number as number)}
                    className="w-10 h-10"
                  >
                    {number}
                  </Button>
                )}
              </div>
            ))}
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(Math.min(pagination.pageCount, currentPage + 1))}
            disabled={currentPage === pagination.pageCount}
            className="flex items-center"
          >
            بعدی
            <ChevronLeft className="w-4 h-4 mr-1" />
          </Button>
        </motion.div>
      )}
    </div>
  );
}