export interface SiteStats {
  totalArticles: number;
  totalCategories: number;
  totalViews: number;
}

export async function fetchSiteStats(): Promise<SiteStats> {
  const apiUrl = process.env.NEXT_PUBLIC_STRAPI_API_URL;
  
  if (!apiUrl) {
    throw new Error('NEXT_PUBLIC_STRAPI_API_URL is not defined');
  }

  try {
    // Fetch articles count and total views
    const articlesResponse = await fetch(`${apiUrl}/api/articles?pagination[pageSize]=100`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(10000)
    });
    
    if (!articlesResponse.ok) {
      throw new Error(`Articles API error: ${articlesResponse.status}`);
    }
    
    const articlesData = await articlesResponse.json();
    const totalArticles = articlesData.meta?.pagination?.total || 0;
    
    // Calculate total views from all articles (using viewCount instead of views)
    const totalViews = articlesData.data?.reduce((sum: number, article: any) => {
      return sum + (article.viewCount || 0);
    }, 0) || 0;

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

    console.log('Site stats:', { totalArticles, totalCategories, totalViews });

    return {
      totalArticles,
      totalCategories,
      totalViews,
    };
  } catch (error) {
    console.error('Error fetching site stats:', error);
    throw error;
  }
} 