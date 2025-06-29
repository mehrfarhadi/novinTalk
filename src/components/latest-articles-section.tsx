import { Suspense } from 'react';
import Link from 'next/link';
import { fetchArticles } from '@/lib/api/articles';
import { ArticlesCarousel } from './articles-carousel';

// Loading Component
function ArticlesCarouselLoading() {
  return (
    <div className="flex gap-4 mx-8">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="flex-shrink-0 w-1/4">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden animate-pulse">
            <div className="h-40 bg-gray-300 dark:bg-gray-700" />
            <div className="p-3">
              <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded mb-2" />
              <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-3/4 mb-2" />
              <div className="flex justify-between">
                <div className="h-3 bg-gray-300 dark:bg-gray-700 rounded w-1/3" />
                <div className="h-3 bg-gray-300 dark:bg-gray-700 rounded w-1/4" />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// Server Component for fetching articles
async function LatestArticlesCarousel() {
  try {
    const articlesData = await fetchArticles('', null, 1, 8);
    const articles = articlesData.data || [];

    return <ArticlesCarousel articles={articles} />;
  } catch (error) {
    console.error('Error fetching articles:', error);
    return (
      <div className="text-center py-8">
        <p className="text-red-500">خطا در بارگذاری مقالات</p>
      </div>
    );
  }
}

export function LatestArticlesSection() {
  return (
    <section className="py-12 px-4 bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
              آخرین مقالات
            </h2>
            <p className="text-gray-600 dark:text-gray-300 mt-1">
              جدیدترین مطالب و اخبار تکنولوژی
            </p>
          </div>
          
          <Link
            href="/articles"
            className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium text-sm transition-colors"
          >
            مشاهده همه
          </Link>
        </div>
        
        {/* Articles Carousel */}
        <Suspense fallback={<ArticlesCarouselLoading />}>
          <LatestArticlesCarousel />
        </Suspense>
      </div>
    </section>
  );
} 