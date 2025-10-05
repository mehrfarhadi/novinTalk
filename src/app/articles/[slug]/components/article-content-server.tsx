import Image from 'next/image';
import Link from 'next/link';
import { Calendar, User, Tag, ChevronLeft } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { BlockRenderer } from '@/components/block-renderer';
import { formatDate } from '@/lib/utils';
import { type Article } from '@/lib/api/articles';
import { ViewTracker } from './view-tracker';
import { RelatedArticles } from '@/components/related-articles';

interface ArticleContentProps {
  article: Article;
}

const getImageUrl = (article: Article): string => {
  if (!article.cover) return '/images/placeholder.jpg';
  
  const apiUrl = process.env.NEXT_PUBLIC_STRAPI_API_URL || 'https://strapi.dglaser.ir';
  
  // If it's already a full URL, return it
  if (article.cover.url.startsWith('http')) {
    return article.cover.url;
  }
  
  // If it's a relative URL, construct the full URL
  const cleanUrl = article.cover.url.startsWith('/') ? article.cover.url.slice(1) : article.cover.url;
  return `${apiUrl}/${cleanUrl}`;
};

export function ArticleContent({ article }: ArticleContentProps) {
  const breadcrumbItems = [
    { label: 'خانه', href: '/' },
    { label: 'مقالات', href: '/articles' },
    { label: article.title, href: `/articles/${article.slug}` },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
      {/* View Tracker - Client Component */}
      <ViewTracker articleId={article.id} slug={article.slug} />
      
      {/* Breadcrumb */}
      <div className="container mx-auto px-4 py-6">
        <nav className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400 mb-8">
          {breadcrumbItems.map((item, index) => (
            <div key={item.href} className="flex items-center">
              {index > 0 && <ChevronLeft className="w-4 h-4 mx-2" />}
              {index === breadcrumbItems.length - 1 ? (
                <span className="text-gray-900 dark:text-gray-100 font-medium line-clamp-1">
                  {item.label}
                </span>
              ) : (
                <Link 
                  href={item.href}
                  className="hover:text-primary transition-colors"
                >
                  {item.label}
                </Link>
              )}
            </div>
          ))}
        </nav>

        {/* Article Header */}
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
              {article.title}
            </h1>
            
            <div className="flex flex-wrap items-center gap-6 text-gray-600 dark:text-gray-400 mb-6">
              {article.author && (
                <div className="flex items-center gap-2">
                  <User className="w-5 h-5" />
                  <span>{article.author.name}</span>
                </div>
              )}
              
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                <span>{formatDate(article.publishedAt)}</span>
              </div>
              
              {article.category && (
                <div className="flex items-center gap-2">
                  <Tag className="w-5 h-5" />
                  <Badge variant="secondary">{article.category.name}</Badge>
                </div>
              )}
            </div>

            <p className="text-lg md:text-xl text-gray-700 dark:text-gray-300 leading-relaxed">
              {article.description}
            </p>
          </div>

          {/* Featured Image */}
          <div className="relative w-full h-64 md:h-96 lg:h-[500px] rounded-2xl overflow-hidden mb-12 shadow-2xl">
            <Image
              src={getImageUrl(article)}
              alt={article.cover?.alternativeText || article.title}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 80vw, 70vw"
              priority
              unoptimized={process.env.NODE_ENV === 'production'}
            />
          </div>

          {/* Article Content */}
          <div className="mb-12">
            {article.blocks && article.blocks.length > 0 ? (
              <BlockRenderer blocks={article.blocks} />
            ) : (
              <div className="text-center py-12 text-gray-600 dark:text-gray-400">
                محتوای مقاله در دسترس نیست.
              </div>
            )}
          </div>

          {/* Article Footer */}
          <div className="border-t border-gray-200 dark:border-gray-700 pt-8 mt-12">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="text-sm text-gray-600 dark:text-gray-400">
                آخرین بروزرسانی: {formatDate(article.updatedAt)}
              </div>
              
              <div className="flex gap-4">
                <Button asChild variant="outline">
                  <Link href="/articles">
                    <ChevronLeft className="w-4 h-4 ml-2" />
                    بازگشت به مقالات
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Related Articles */}
        <div className="max-w-7xl mx-auto mt-16">
          <RelatedArticles 
            currentArticleId={article.id}
            categoryId={article.category?.id}
            categoryName={article.category?.name}
            limit={4}
          />
        </div>
      </div>
    </div>
  );
} 