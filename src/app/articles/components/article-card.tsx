"use client";

import { motion } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import { Calendar, User, Tag, ChevronLeft, Eye } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatDate } from '@/lib/utils';
import { type Article } from '@/lib/api/articles';

interface ArticleCardProps {
  article: Article;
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

export default function ArticleCard({ article }: ArticleCardProps) {
  const imageUrl = getImageUrl(article);

  return (
    <motion.div
      variants={cardVariants}
      whileHover="hover"
      layout
    >
      <Link href={`/articles/${article.slug}`}>
        <Card className="h-full overflow-hidden bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-2xl transition-all duration-300 group">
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
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute top-4 right-4"
              >
                <Badge 
                  variant="secondary" 
                  className="bg-white/90 dark:bg-gray-800/90 text-gray-800 dark:text-gray-200 backdrop-blur-sm"
                >
                  <Tag className="w-3 h-3 ml-1" />
                  {article.category.name}
                </Badge>
              </motion.div>
            )}
          </div>

          <CardHeader className="pb-2">
            <h3 className="font-bold text-lg leading-tight line-clamp-2 group-hover:text-primary transition-colors duration-200 text-gray-900 dark:text-white">
              {article.title}
            </h3>
          </CardHeader>

          <CardContent className="pt-0">
            {/* Meta Information */}
            <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400 mb-3">
              <div className="flex items-center">
                <Calendar className="w-4 h-4 ml-1" />
                {formatDate(article.publishedAt || article.createdAt)}
              </div>
              {article.author && (
                <div className="flex items-center">
                  <User className="w-4 h-4 ml-1" />
                  <span className="truncate max-w-20">{article.author.name}</span>
                </div>
              )}
            </div>

            {/* Views */}
            {article.viewCount && article.viewCount > 0 && (
              <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 mb-3">
                <Eye className="w-4 h-4 ml-1" />
                <span>{article.viewCount.toLocaleString('fa-IR')} بازدید</span>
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
} 