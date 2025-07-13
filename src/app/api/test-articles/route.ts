import { NextResponse } from 'next/server';
import { fetchArticles, fetchCategories } from '@/lib/api/articles';

export async function GET() {
  try {
    console.log('Testing articles API...');
    
    // Test fetching articles
    const articles = await fetchArticles('', null, 1, 5);
    console.log('Articles fetched:', articles.data?.length || 0);
    
    // Test fetching categories
    const categories = await fetchCategories();
    console.log('Categories fetched:', categories.length);
    
    return NextResponse.json({
      success: true,
      articles: {
        count: articles.data?.length || 0,
        total: articles.meta?.pagination?.total || 0,
        sample: articles.data?.slice(0, 2) || []
      },
      categories: {
        count: categories.length,
        sample: categories.slice(0, 2)
      }
    });
  } catch (error) {
    console.error('Error in test-articles API:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
} 