import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { fetchArticleWithBlocks, extractSEOFromBlocks } from '@/lib/api/articles';
import { ArticleContent } from './components/article-content-server';

interface ArticlePageProps {
  params: {
    slug: string;
  };
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  try {
    const article = await fetchArticleWithBlocks(params.slug);
    
    if (!article) {
      return {
        title: 'مقاله یافت نشد',
        description: 'مقاله مورد نظر یافت نشد.',
      };
    }

    const seoData = extractSEOFromBlocks(article.blocks || []);
    
    return {
      title: seoData.metaTitle || article.title,
      description: seoData.metaDescription || article.description,
      openGraph: {
        title: seoData.metaTitle || article.title,
        description: seoData.metaDescription || article.description,
        type: 'article',
        publishedTime: article.publishedAt,
        modifiedTime: article.updatedAt,
        authors: article.author ? [article.author.name] : undefined,
        images: article.cover ? [{
          url: article.cover.url.startsWith('http') 
            ? article.cover.url 
            : `${process.env.NEXT_PUBLIC_STRAPI_API_URL}${article.cover.url}`,
          width: article.cover.width,
          height: article.cover.height,
          alt: article.cover.alternativeText || article.title,
        }] : undefined,
      },
      twitter: {
        card: 'summary_large_image',
        title: seoData.metaTitle || article.title,
        description: seoData.metaDescription || article.description,
        images: article.cover ? [article.cover.url.startsWith('http') 
          ? article.cover.url 
          : `${process.env.NEXT_PUBLIC_STRAPI_API_URL}${article.cover.url}`] : undefined,
      },
    };
  } catch (error) {
    console.error('Error generating metadata:', error);
    return {
      title: 'خطا در بارگذاری مقاله',
      description: 'خطا در بارگذاری اطلاعات مقاله.',
    };
  }
}

export const revalidate = 0;
export const dynamic = 'force-dynamic';

export default async function ArticlePage({ params }: ArticlePageProps) {
  try {
    const article = await fetchArticleWithBlocks(params.slug);
    
    if (!article) {
      notFound();
    }

    return (
      <ArticleContent article={article} />
    );
  } catch (error) {
    console.error('Error loading article:', error);
    notFound();
  }
} 