"use client";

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

// Helper function to get image URL
const getImageUrl = (article: Article): string => {
  if (article.cover?.url) {
    // If it's already a full URL, return it
    if (article.cover.url.startsWith('http')) {
      return article.cover.url;
    }
    
    // If it's a relative URL, construct the full URL
    const baseUrl = process.env.NEXT_PUBLIC_STRAPI_API_URL || 'https://strapi.dglaser.ir';
    
    // Remove leading slash if present to avoid double slashes
    const cleanUrl = article.cover.url.startsWith('/') ? article.cover.url.slice(1) : article.cover.url;
    
    return `${baseUrl}/${cleanUrl}`;
  }
  
  // Fallback to placeholder
  return "/placeholder-article.jpg";
};

export default function ArticleCard({ article }: ArticleCardProps) {
  const imageUrl = getImageUrl(article);

  return (
    <Link href={`/articles/${article.slug}`}>
      <Card className="h-full overflow-hidden bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-lg transition-shadow duration-200 group">
        {/* Article Image */}
        <div className="relative h-56 overflow-hidden bg-gray-100 dark:bg-gray-700">
          <Image
            src={imageUrl}
            alt={article.title}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
            priority={false}
            unoptimized={process.env.NODE_ENV === 'production'}
            onError={(e) => {
              console.error('Image failed to load:', imageUrl);
              const target = e.target as HTMLImageElement;
              target.src = "/placeholder-article.jpg";
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

          {/* Category Badge */}
          {article.category && (
            <div className="absolute top-3 right-3">
              <Badge
                variant="secondary"
                className="bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-xs font-medium px-3 py-1"
              >
                <Tag className="w-3 h-3 ml-1" />
                {article.category.name}
              </Badge>
            </div>
          )}
        </div>

        <CardHeader className="pb-3">
          <h3 className="font-bold text-xl leading-tight line-clamp-2 text-gray-900 dark:text-white group-hover:text-primary transition-colors">
            {article.title}
          </h3>
        </CardHeader>

        <CardContent className="pt-0 space-y-4">
          {/* Meta Information */}
          <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
            <div className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              <span>{formatDate(article.publishedAt || article.createdAt)}</span>
            </div>
            {article.viewCount && article.viewCount > 0 && (
              <div className="flex items-center gap-1">
                <Eye className="w-4 h-4" />
                <span>{article.viewCount.toLocaleString('fa-IR')}</span>
              </div>
            )}
          </div>

          {/* Author */}
          {article.author && (
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
              <User className="w-4 h-4" />
              <span>{article.author.name}</span>
            </div>
          )}

          {/* Read More */}
          <div className="flex items-center gap-1 text-primary font-medium text-sm pt-2 border-t border-gray-100 dark:border-gray-700">
            <span>مطالعه مقاله</span>
            <ChevronLeft className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
} 