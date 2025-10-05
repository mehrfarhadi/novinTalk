export interface Author {
  id: number;
  documentId: string;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
}

export interface Category {
  id: number;
  documentId: string;
  name: string;
  slug: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
}

export interface MediaFile {
  id: number;
  documentId: string;
  name: string;
  alternativeText?: string;
  caption?: string;
  width?: number;
  height?: number;
  formats?: {
    thumbnail?: {
      url: string;
      width: number;
      height: number;
    };
    small?: {
      url: string;
      width: number;
      height: number;
    };
    medium?: {
      url: string;
      width: number;
      height: number;
    };
  };
  hash: string;
  ext: string;
  mime: string;
  size: number;
  url: string;
  previewUrl?: string;
  provider: string;
  provider_metadata?: any;
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
}

export interface Block {
  __component: string;
  id: number;
  body?: string;
  title?: string;
  file?: MediaFile;
  files?: MediaFile[];
  metaTitle?: string;
  metaDescription?: string;
}

export interface MetaTag {
  id: number;
  name: string;
  content: string;
}

export interface Article {
  id: number;
  documentId: string;
  title: string;
  description: string;
  slug: string;
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
  viewCount?: number;
  cover?: MediaFile;
  author?: Author;
  category?: Category;
  blocks?: Block[];
  metaTags?: MetaTag[];
}

export interface ArticlesResponse {
  data: Article[];
  meta: {
    pagination: {
      page: number;
      pageSize: number;
      pageCount: number;
      total: number;
    };
  };
}

export interface CategoriesResponse {
  data: Category[];
  meta: {
    pagination: {
      page: number;
      pageSize: number;
      pageCount: number;
      total: number;
    };
  };
}

// Fetch categories from Strapi
export async function fetchCategories(): Promise<Category[]> {
  const apiUrl = process.env.NEXT_PUBLIC_STRAPI_API_URL || 'https://strapi.dglaser.ir';
  
  try {
    const queryParams = new URLSearchParams();
    queryParams.append('sort', 'name:asc');
    
    const response = await fetch(`${apiUrl}/api/categories?${queryParams.toString()}`, {
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
      },
      signal: AbortSignal.timeout(10000)
    });

    if (!response.ok) {
      console.error(`Failed to fetch categories: ${response.status}`);
      return [];
    }

    const data: CategoriesResponse = await response.json();
    return data.data || [];
  } catch (error) {
    console.error('Error fetching categories:', error);
    return [];
  }
}

export async function fetchArticles(
  searchQuery: string = '',
  categoryId: number | null = null,
  page: number = 1,
  pageSize: number = 12
): Promise<ArticlesResponse> {
  const apiUrl = process.env.NEXT_PUBLIC_STRAPI_API_URL || 'https://strapi.dglaser.ir';

  try {
    const queryParams = new URLSearchParams();

    // Add pagination
    queryParams.append('pagination[page]', page.toString());
    queryParams.append('pagination[pageSize]', pageSize.toString());
    queryParams.append('populate', '*');
    queryParams.append('sort[0]', 'createdAt:desc');

    // Add search filter
    if (searchQuery.trim()) {
      queryParams.append('filters[$or][0][title][$containsi]', searchQuery);
      queryParams.append('filters[$or][1][description][$containsi]', searchQuery);
    }

    // Add category filter
    if (categoryId) {
      queryParams.append('filters[category][id][$eq]', categoryId.toString());
    }

    const url = `${apiUrl}/api/articles?${queryParams.toString()}`;
    console.log('Fetching articles from Strapi:', url);

    const response = await fetch(url, {
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
      },
      signal: AbortSignal.timeout(15000)
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Failed to fetch articles: ${response.status}`, errorText);
      throw new Error(`Failed to fetch articles: ${response.status}`);
    }

    const data = await response.json();
    console.log('Articles fetched successfully:', data.data?.length || 0, 'articles');

    // Fetch view counts for all articles
    try {
      const viewsData = await getAllArticleViews();
      const viewsMap = new Map(
        viewsData.viewsByArticle.map(v => [v.slug, v.viewCount])
      );

      // Add viewCount to each article
      if (data.data) {
        data.data = data.data.map((article: Article) => ({
          ...article,
          viewCount: viewsMap.get(article.slug) || 0,
        }));
      }
    } catch (error) {
      console.error('Error fetching view counts:', error);
    }

    return data;
  } catch (error) {
    console.error('Error fetching articles:', error);
    throw error;
  }
}

export async function fetchArticleBySlug(slug: string): Promise<Article | null> {
  const apiUrl = process.env.NEXT_PUBLIC_STRAPI_API_URL || 'https://strapi.dglaser.ir';

  try {
    // Define strategies with proper typing
    const strategies: Record<string, string>[] = [
      // Strategy 1: Deep populate with specific components
      {
        'filters[slug][$eq]': slug,
        'populate[cover]': '*',
        'populate[author]': '*',
        'populate[category]': '*',
        'populate[blocks][on][shared.rich-text][populate]': '*',
        'populate[blocks][on][shared.quote][populate]': '*',
        'populate[blocks][on][shared.media][populate][file]': '*',
        'populate[blocks][on][shared.slider][populate][files]': '*',
        'populate[blocks][on][shared.seo][populate]': '*',
      },
      
      // Strategy 2: Simple deep populate
      {
        'filters[slug][$eq]': slug,
        'populate': 'deep',
      },
      
      // Strategy 3: Manual populate for blocks
      {
        'filters[slug][$eq]': slug,
        'populate[0]': 'cover',
        'populate[1]': 'author',
        'populate[2]': 'category',
        'populate[3]': 'blocks',
        'populate[4]': 'blocks.file',
        'populate[5]': 'blocks.files',
      },
      
      // Strategy 4: Basic populate
      {
        'filters[slug][$eq]': slug,
        'populate': '*',
      }
    ];

    for (let i = 0; i < strategies.length; i++) {
      try {
        const queryParams = new URLSearchParams(strategies[i]);
        const url = `${apiUrl}/api/articles?${queryParams.toString()}`;
        
        console.log(`Trying populate strategy ${i + 1}:`, url);

        const response = await fetch(url, {
          cache: 'no-store',
          headers: {
            'Content-Type': 'application/json',
          },
          signal: AbortSignal.timeout(15000)
        });

        if (response.ok) {
          const data = await response.json();
          console.log(`Strategy ${i + 1} successful. Full response:`, JSON.stringify(data, null, 2));
          
          if (data.data && data.data.length > 0) {
            const article = data.data[0];
            
            // Log blocks specifically to see their structure
            if (article.blocks) {
              console.log('Article blocks:', JSON.stringify(article.blocks, null, 2));
            }
            
            return article;
          }
        } else {
          console.log(`Strategy ${i + 1} failed with status:`, response.status);
          const errorText = await response.text();
          console.log(`Error text:`, errorText);
        }
      } catch (error) {
        console.log(`Strategy ${i + 1} error:`, error);
      }
    }

    throw new Error('All populate strategies failed');
  } catch (error) {
    console.error('Error fetching article by slug:', error);
    throw error;
  }
}

// تابع جدید برای fetch کردن مستقیم بلاک‌ها
export async function fetchArticleWithBlocks(slug: string): Promise<Article | null> {
  const apiUrl = process.env.NEXT_PUBLIC_STRAPI_API_URL || 'https://strapi.dglaser.ir';

  try {
    // ابتدا مقاله اصلی را بگیریم
    const basicArticle = await fetchArticleBySlug(slug);
    if (!basicArticle) return null;

    // حالا سعی کنیم بلاک‌ها را جداگانه populate کنیم
    if (basicArticle.blocks && basicArticle.blocks.length > 0) {
      console.log('Trying to populate blocks separately...');
      
      const blocks = basicArticle.blocks;
      for (let i = 0; i < blocks.length; i++) {
        const block = blocks[i];
        
        if (block && (block.__component === 'shared.media' || block.__component === 'shared.slider')) {
          console.log(`Trying to populate block ${block.id} of type ${block.__component}`);
          
          // سعی کنیم بلاک را از endpoint های مختلف بگیریم
          const blockEndpoints = [
            `/api/articles/${basicArticle.id}?populate[blocks][populate][file]=*&populate[blocks][populate][files]=*`,
            `/api/articles/${basicArticle.documentId}?populate[blocks][populate][file]=*&populate[blocks][populate][files]=*`,
          ];
          
          for (const endpoint of blockEndpoints) {
            try {
              const response = await fetch(`${apiUrl}${endpoint}`, {
                cache: 'no-store',
                headers: {
                  'Content-Type': 'application/json',
                },
                signal: AbortSignal.timeout(10000)
              });

              if (response.ok) {
                const data = await response.json();
                console.log(`Block data from ${endpoint}:`, JSON.stringify(data, null, 2));
                
                // اگر داده‌های بهتری پیدا کردیم، جایگزین کنیم
                if (data.data?.blocks) {
                  basicArticle.blocks = data.data.blocks;
                  break;
                }
              }
            } catch (error) {
              console.log(`Failed to fetch from ${endpoint}:`, error);
            }
          }
        }
      }
    }

    return basicArticle;
  } catch (error) {
    console.error('Error fetching article with blocks:', error);
    throw error;
  }
}

// Log article view - استفاده از API داخلی برای ذخیره در دیتابیس Prisma
export async function logArticleView(articleId: number, slug: string): Promise<void> {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
    const response = await fetch(`${baseUrl}/api/articles/${slug}/view`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ articleId }),
      signal: AbortSignal.timeout(5000)
    });

    if (response.ok) {
      console.log(`Article ${articleId} view logged successfully`);
    } else {
      console.log(`Failed to log view for article ${articleId}: ${response.status}`);
    }
  } catch (error) {
    console.error('Error logging article view:', error);
  }
}

// دریافت تعداد بازدید یک مقاله
export async function getArticleViewCount(slug: string): Promise<number> {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
    const response = await fetch(`${baseUrl}/api/articles/stats?slug=${slug}`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(5000)
    });

    if (response.ok) {
      const data = await response.json();
      return data.viewCount || 0;
    }

    return 0;
  } catch (error) {
    console.error('Error fetching view count:', error);
    return 0;
  }
}

// دریافت تمام آمار بازدیدها
export async function getAllArticleViews(): Promise<{
  totalViews: number;
  viewsByArticle: Array<{ slug: string; articleId: number; viewCount: number }>;
}> {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
    const response = await fetch(`${baseUrl}/api/articles/stats`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(5000)
    });

    if (response.ok) {
      const data = await response.json();
      return data;
    }

    return { totalViews: 0, viewsByArticle: [] };
  } catch (error) {
    console.error('Error fetching all article views:', error);
    return { totalViews: 0, viewsByArticle: [] };
  }
}

// Site stats
export interface SiteStats {
  totalArticles: number;
  totalAuthors: number;
  totalViews: number;
}

export async function fetchSiteStats(): Promise<SiteStats> {
  const apiUrl = process.env.NEXT_PUBLIC_STRAPI_API_URL || 'https://strapi.dglaser.ir';

  try {
    // Fetch articles count
    const articlesResponse = await fetch(`${apiUrl}/api/articles?pagination[pageSize]=1`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(10000)
    });

    let totalArticles = 0;
    if (articlesResponse.ok) {
      const articlesData = await articlesResponse.json();
      totalArticles = articlesData.meta?.pagination?.total || 0;
    }

    // Fetch categories count
    const categoriesResponse = await fetch(`${apiUrl}/api/categories?pagination[pageSize]=1`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(10000)
    });

    let totalCategories = 0;
    if (categoriesResponse.ok) {
      const categoriesData = await categoriesResponse.json();
      totalCategories = categoriesData.meta?.pagination?.total || 0;
    }

    // Fetch total views from our local database
    let totalViews = 0;
    try {
      const viewsData = await getAllArticleViews();
      totalViews = viewsData.totalViews;
    } catch (error) {
      console.error('Error fetching views:', error);
    }

    return {
      totalArticles,
      totalAuthors: totalCategories,
      totalViews,
    };
  } catch (error) {
    console.error('Error fetching site stats:', error);
    return {
      totalArticles: 0,
      totalAuthors: 0,
      totalViews: 0,
    };
  }
}

// Extract SEO data from blocks
export function extractSEOFromBlocks(blocks: Block[]): { metaTitle?: string; metaDescription?: string } {
  const seoBlock = blocks?.find(block => block.__component === 'shared.seo');
  return {
    metaTitle: seoBlock?.metaTitle,
    metaDescription: seoBlock?.metaDescription,
  };
}

// Fetch media blocks separately if needed
export async function fetchMediaBlock(blockId: number): Promise<any> {
  const apiUrl = process.env.NEXT_PUBLIC_STRAPI_API_URL || 'https://strapi.dglaser.ir';

  try {
    // Try to fetch from different possible endpoints
    const endpoints = [
      `/api/shared-medias/${blockId}?populate=*`,
      `/api/shared-sliders/${blockId}?populate=*`,
      `/api/components/shared.media/${blockId}?populate=*`,
      `/api/components/shared.slider/${blockId}?populate=*`,
    ];

    for (const endpoint of endpoints) {
      try {
        const response = await fetch(`${apiUrl}${endpoint}`, {
          cache: 'no-store',
          headers: {
            'Content-Type': 'application/json',
          },
          signal: AbortSignal.timeout(10000)
        });

        if (response.ok) {
          const data = await response.json();
          console.log(`Media block ${blockId} fetched from ${endpoint}:`, data);
          return data;
        }
      } catch (error) {
        console.log(`Failed to fetch from ${endpoint}:`, error);
      }
    }

    return null;
  } catch (error) {
    console.error('Error fetching media block:', error);
    return null;
  }
}

// Fetch related articles based on category
export async function fetchRelatedArticles(
  currentArticleId: number,
  categoryId?: number,
  limit: number = 4
): Promise<Article[]> {
  const apiUrl = process.env.NEXT_PUBLIC_STRAPI_API_URL || 'https://strapi.dglaser.ir';

  try {
    const queryParams = new URLSearchParams({
      'pagination[pageSize]': limit.toString(),
      'populate': '*',
      'sort[0]': 'createdAt:desc',
      'filters[id][$ne]': currentArticleId.toString(),
    });

    if (categoryId) {
      queryParams.append('filters[category][id][$eq]', categoryId.toString());
    }

    const url = `${apiUrl}/api/articles?${queryParams.toString()}`;
    const response = await fetch(url, {
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
      },
      signal: AbortSignal.timeout(10000)
    });

    if (response.ok) {
      const data = await response.json();
      return data.data || [];
    }

    return [];
  } catch (error) {
    console.error('Error fetching related articles:', error);
    return [];
  }
} 