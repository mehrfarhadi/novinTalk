import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { Prisma } from '@prisma/client';

// Force dynamic rendering to prevent static generation errors
export const dynamic = 'force-dynamic';

export const revalidate = 600;

// Mock articles data for when Strapi is not available
const mockArticles = [
  {
    id: 1,
    documentId: "article-1",
    title: "راهنمای خرید دستگاه لیزر",
    description: "راهنمای کاملی برای انتخاب بهترین دستگاه لیزر متناسب با نیازهای شما",
    slug: "laser-buying-guide",
    publishedAt: "2024-01-15T10:00:00.000Z",
    viewCount: 1250,
    cover: {
      url: "/images/articles/laser-guide.jpg",
      alternativeText: "راهنمای خرید دستگاه لیزر"
    },
    author: {
      name: "مهندس احمدی"
    },
    category: {
      name: "راهنمای خرید"
    }
  },
  {
    id: 2,
    documentId: "article-2", 
    title: "نگهداری و تعمیر دستگاه‌های لیزر",
    description: "نکات مهم برای نگهداری صحیح و تعمیر دستگاه‌های لیزر",
    slug: "laser-maintenance",
    publishedAt: "2024-01-10T08:30:00.000Z",
    viewCount: 890,
    cover: {
      url: "/images/articles/maintenance.jpg",
      alternativeText: "نگهداری دستگاه لیزر"
    },
    author: {
      name: "مهندس رضایی"
    },
    category: {
      name: "تعمیر و نگهداری"
    }
  },
  {
    id: 3,
    documentId: "article-3",
    title: "انواع دستگاه‌های لیزر و کاربردها",
    description: "معرفی انواع مختلف دستگاه‌های لیزر و کاربردهای صنعتی آن‌ها",
    slug: "laser-types-applications",
    publishedAt: "2024-01-05T14:15:00.000Z",
    viewCount: 2100,
    cover: {
      url: "/images/articles/laser-types.jpg",
      alternativeText: "انواع دستگاه لیزر"
    },
    author: {
      name: "دکتر محمدی"
    },
    category: {
      name: "آموزش"
    }
  },
  {
    id: 4,
    documentId: "article-4",
    title: "بهینه‌سازی عملکرد دستگاه لیزر",
    description: "روش‌های بهینه‌سازی و افزایش بهره‌وری دستگاه‌های لیزر",
    slug: "laser-optimization",
    publishedAt: "2023-12-28T11:45:00.000Z",
    viewCount: 1560,
    cover: {
      url: "/images/articles/optimization.jpg",
      alternativeText: "بهینه‌سازی دستگاه لیزر"
    },
    author: {
      name: "مهندس کریمی"
    },
    category: {
      name: "بهینه‌سازی"
    }
  },
  {
    id: 5,
    documentId: "article-5",
    title: "ایمنی در کار با دستگاه‌های لیزر",
    description: "نکات ایمنی و احتیاط‌های لازم هنگام کار با دستگاه‌های لیزر",
    slug: "laser-safety",
    publishedAt: "2023-12-20T09:20:00.000Z",
    viewCount: 980,
    cover: {
      url: "/images/articles/safety.jpg",
      alternativeText: "ایمنی دستگاه لیزر"
    },
    author: {
      name: "دکتر علوی"
    },
    category: {
      name: "ایمنی"
    }
  }
];

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const search = searchParams.get('search') || '';
  const limit = parseInt(searchParams.get('limit') || '12');
  const page = parseInt(searchParams.get('page') || '1');
  const categoryId = searchParams.get('categoryId');

  const apiUrl = process.env.NEXT_PUBLIC_STRAPI_API_URL;
  
  // If Strapi is available, try to fetch from it
  if (apiUrl) {
    try {
      const queryParams = new URLSearchParams({
        'pagination[page]': page.toString(),
        'pagination[pageSize]': limit.toString(),
        'populate[cover]': '*',
        'populate[author]': '*',
        'populate[category]': '*',
        'sort[0]': 'createdAt:desc',
      });

      // Add search filter
      if (search.trim()) {
        queryParams.append('filters[$or][0][title][$containsi]', search);
        queryParams.append('filters[$or][1][description][$containsi]', search);
      }

      // Add category filter
      if (categoryId) {
        queryParams.append('filters[category][id][$eq]', categoryId);
      }

      const url = `${apiUrl}/api/articles?${queryParams.toString()}`;
      
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
        },
        next: { revalidate: 60 } // Cache for 1 minute
      });

      if (response.ok) {
        const data = await response.json();
        return NextResponse.json(data);
      }
    } catch (error) {
      console.error('Strapi connection failed, using mock data:', error);
    }
  }

  // Use mock data when Strapi is not available
  let filteredArticles = [...mockArticles];

  // Apply search filter
  if (search.trim()) {
    const searchLower = search.toLowerCase();
    filteredArticles = filteredArticles.filter(article => 
      article.title.toLowerCase().includes(searchLower) ||
      article.description.toLowerCase().includes(searchLower)
    );
  }

  // Apply category filter (mock implementation)
  if (categoryId) {
    filteredArticles = filteredArticles.filter(article => 
      article.category?.name === categoryId
    );
  }

  // Apply pagination
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;
  const paginatedArticles = filteredArticles.slice(startIndex, endIndex);

  // Return mock data in Strapi format
  const mockResponse = {
    data: paginatedArticles,
    meta: {
      pagination: {
        page: page,
        pageSize: limit,
        pageCount: Math.ceil(filteredArticles.length / limit),
        total: filteredArticles.length
      }
    }
  };

  return NextResponse.json(mockResponse);
} 