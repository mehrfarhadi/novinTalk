"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Calendar, User, Eye, ChevronLeft, BookOpen } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatDate } from '@/lib/utils';
import { fetchRelatedArticles, type Article } from '@/lib/api/articles';

interface RelatedArticlesProps {
  currentArticleId: number;
  categoryId?: number;
  categoryName?: string;
  limit?: number;
}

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

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

// Helper function to get image URL
const getImageUrl = (article: Article): string => {
  if (article.cover?.url) {
    if (article.cover.url.startsWith('http')) {
      return article.cover.url;
    }
    return `${process.env.NEXT_PUBLIC_STRAPI_API_URL || 'http://localhost:1337'}${article.cover.url}`;
  }
  return "/placeholder-article.jpg";
};

export function RelatedArticles({ 
  currentArticleId, 
  categoryId, 
  categoryName,
  limit = 4 
}: RelatedArticlesProps) {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadRelatedArticles = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const relatedArticles = await fetchRelatedArticles(currentArticleId, categoryId, limit);
        setArticles(relatedArticles);
      } catch (err) {
        console.error('Error loading related articles:', err);
        setError('خطا در بارگذاری مقالات مرتبط');
      } finally {
        setLoading(false);
      }
    };

    loadRelatedArticles();
  }, [currentArticleId, categoryId, limit]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <BookOpen className="w-6 h-6 text-primary" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            مقالات مرتبط
          </h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden">
                <div className="h-48 bg-gray-300 dark:bg-gray-700" />
                <div className="p-4 space-y-3">
                  <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-3/4" />
                  <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-1/2" />
                  <div className="flex justify-between">
                    <div className="h-3 bg-gray-300 dark:bg-gray-700 rounded w-1/3" />
                    <div className="h-3 bg-gray-300 dark:bg-gray-700 rounded w-1/4" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <BookOpen className="w-6 h-6 text-primary" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            مقالات مرتبط
          </h2>
        </div>
        
        <div className="text-center py-8">
          <p className="text-gray-600 dark:text-gray-400">{error}</p>
        </div>
      </div>
    );
  }

  if (articles.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <BookOpen className="w-6 h-6 text-primary" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            مقالات مرتبط
          </h2>
        </div>
        
        <div className="text-center py-8">
          <p className="text-gray-600 dark:text-gray-400">
            مقاله مرتبطی یافت نشد
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <BookOpen className="w-6 h-6 text-primary" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            مقالات مرتبط
          </h2>
          {categoryName && (
            <Badge variant="outline" className="text-sm">
              {categoryName}
            </Badge>
          )}
        </div>
        
        <Link 
          href="/articles"
          className="text-primary hover:text-primary/80 transition-colors text-sm font-medium flex items-center gap-1"
        >
          مشاهده همه
          <ChevronLeft className="w-4 h-4" />
        </Link>
      </div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {articles.map((article, index) => {
          const imageUrl = getImageUrl(article);
          
          return (
            <motion.div
              key={article.id}
              variants={cardVariants}
              whileHover="hover"
              className="group"
            >
              <Link href={`/articles/${article.slug}`}>
                <Card className="h-full overflow-hidden bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-2xl transition-all duration-300">
                  {/* Article Image */}
                  <div className="relative h-48 overflow-hidden bg-gray-100 dark:bg-gray-700">
                    <Image
                      src={imageUrl}
                      alt={article.title}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-110"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = "/placeholder-article.jpg";
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    
                    {/* Category Badge */}
                    {article.category && (
                      <div className="absolute top-3 right-3">
                        <Badge 
                          variant="secondary" 
                          className="bg-white/90 dark:bg-gray-800/90 text-gray-800 dark:text-gray-200 backdrop-blur-sm text-xs"
                        >
                          {article.category.name}
                        </Badge>
                      </div>
                    )}
                  </div>

                  <CardHeader className="pb-2">
                    <h3 className="font-bold text-base leading-tight line-clamp-2 group-hover:text-primary transition-colors duration-200 text-gray-900 dark:text-white">
                      {article.title}
                    </h3>
                  </CardHeader>

                  <CardContent className="pt-0">
                    {/* Meta Information */}
                    <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-3">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span>{formatDate(article.publishedAt || article.createdAt)}</span>
                      </div>
                      {article.viewCount && article.viewCount > 0 && (
                        <div className="flex items-center gap-1">
                          <Eye className="w-3 h-3" />
                          <span>{article.viewCount.toLocaleString('fa-IR')}</span>
                        </div>
                      )}
                    </div>

                    {/* Author */}
                    {article.author && (
                      <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400 mb-3">
                        <User className="w-3 h-3" />
                        <span className="truncate">{article.author.name}</span>
                      </div>
                    )}
                    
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
      </motion.div>
    </div>
  );
} 