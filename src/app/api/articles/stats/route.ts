import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get('slug');

    if (slug) {
      // Get view count for a specific article
      const viewCount = await db.articleView.count({
        where: {
          articleSlug: slug,
        },
      });

      return NextResponse.json({ slug, viewCount });
    } else {
      // Get total views across all articles
      const totalViews = await db.articleView.count();

      // Get views grouped by article
      const viewsByArticle = await db.articleView.groupBy({
        by: ['articleSlug', 'articleId'],
        _count: {
          id: true,
        },
        orderBy: {
          _count: {
            id: 'desc',
          },
        },
      });

      return NextResponse.json({
        totalViews,
        viewsByArticle: viewsByArticle.map(item => ({
          slug: item.articleSlug,
          articleId: item.articleId,
          viewCount: item._count.id,
        })),
      });
    }
  } catch (error) {
    console.error('Error fetching article stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch stats' },
      { status: 500 }
    );
  }
}
