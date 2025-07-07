import type { Metadata } from 'next';
import { Suspense } from 'react';
import { fetchArticles } from '@/lib/api/articles';
import ArticlesList from './components/articles-list';
import ArticlesHero from './components/articles-hero';
import ArticlesLoading from './components/articles-loading';

export const metadata: Metadata = {
  title: 'مقالات | HBC - مرجع تخصصی مقالات فنی و آموزشی',
  description: 'مجموعه‌ای جامع از بهترین مقالات آموزشی، تخصصی و فنی در حوزه‌های مختلف تکنولوژی، کسب و کار و نوآوری',
  keywords: ['مقالات', 'آموزش', 'تکنولوژی', 'کسب و کار', 'نوآوری', 'HBC'],
  openGraph: {
    title: 'مقالات | HBC - مرجع تخصصی مقالات فنی و آموزشی',
    description: 'مجموعه‌ای جامع از بهترین مقالات آموزشی، تخصصی و فنی در حوزه‌های مختلف تکنولوژی، کسب و کار و نوآوری',
    type: 'website',
    locale: 'fa_IR',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'مقالات | HBC',
    description: 'مجموعه‌ای جامع از بهترین مقالات آموزشی، تخصصی و فنی',
  },
  alternates: {
    canonical: '/articles',
  },
};

// Disable all caching for real-time data
export const revalidate = 0;
export const dynamic = 'force-dynamic';

const breadcrumbItems = [
  { label: 'خانه', href: '/' },
  { label: 'مقالات', href: '/articles' },
];

export default async function ArticlesPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}) {
  const page = Number(searchParams.page) || 1;
  const search = (searchParams.search as string) || '';

  // Fetch initial data on server
  let initialData;
  try {
    initialData = await fetchArticles(search, page, 12);
  } catch (error) {
    console.error('Error fetching initial articles:', error);
    initialData = null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
      {/* Hero Section */}
      <ArticlesHero breadcrumbItems={breadcrumbItems} />

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12">
        <Suspense fallback={<ArticlesLoading />}>
          <ArticlesList 
            initialData={initialData}
            initialPage={page}
            initialSearch={search}
          />
        </Suspense>
      </main>
    </div>
  );
}