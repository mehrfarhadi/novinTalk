"use client";

import { useState, useEffect } from 'react';
import { Search, Loader2, RefreshCw } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { fetchArticles, fetchCategories, type Article, type ArticlesResponse } from '@/lib/api/articles';
import ArticleCard from './article-card';
import Pagination from './pagination';
import { useDebounce } from '@/hooks/use-debounce';

interface ArticlesListProps {
  initialData?: ArticlesResponse | null;
  initialPage?: number;
  initialSearch?: string;
}

export default function ArticlesList({ 
  initialData, 
  initialPage = 1, 
  initialSearch = '' 
}: ArticlesListProps) {
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [articlesData, setArticlesData] = useState<ArticlesResponse | null>(initialData || null);
  const [categories, setCategories] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const debouncedSearchQuery = useDebounce(searchQuery, 500);

  // Fetch categories
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const categoriesData = await fetchCategories();
        setCategories(categoriesData);
      } catch (err) {
        console.error('Error loading categories:', err);
      }
    };
    loadCategories();
  }, []);

  // Fetch articles
  useEffect(() => {
    const loadArticles = async () => {
      try {
        setIsLoading(true);
        setError(null);
        console.log('Fetching articles with params:', {
          search: debouncedSearchQuery,
          category: selectedCategory,
          page: currentPage
        });
        const data = await fetchArticles(
          debouncedSearchQuery, 
          selectedCategory ? parseInt(selectedCategory) : null,
          currentPage, 
          12
        );
        setArticlesData(data);
      } catch (err) {
        console.error('Error loading articles:', err);
        setError(err instanceof Error ? err.message : 'خطا در بارگذاری مقالات');
      } finally {
        setIsLoading(false);
      }
    };

    // Always fetch on mount, or if search/category/page changed
    loadArticles();
  }, [debouncedSearchQuery, selectedCategory, currentPage]);

  // Reset page when search or category changes
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearchQuery, selectedCategory]);

  const handleCategoryChange = (value: string) => {
    setSelectedCategory(value === 'all' ? '' : value);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRetry = () => {
    console.log('Retrying fetch...');
    setError(null);
    // Trigger a re-fetch by changing a dependency
    setCurrentPage(currentPage);
  };

  // Show error state
  if (error) {
    return (
      <div className="space-y-6">
        <Alert variant="destructive">
          <AlertDescription className="flex items-center justify-between">
            <span>
              خطا در بارگذاری مقالات: {error}
            </span>
            <Button 
              onClick={handleRetry} 
              variant="outline" 
              size="sm"
              disabled={isLoading}
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin ml-2" />
              ) : (
                <RefreshCw className="w-4 h-4 ml-2" />
              )}
              تلاش مجدد
            </Button>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Search and Filter Section */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              type="text"
              placeholder="جستجو در مقالات..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10"
            />
          </div>

          {/* Category Filter */}
          <Select
            value={selectedCategory}
            onValueChange={handleCategoryChange}
            disabled={categories.length === 0}
          >
            <SelectTrigger className="w-full sm:w-[200px]">
              <SelectValue placeholder="انتخاب دسته‌بندی" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">همه دسته‌ها</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category.id} value={category.id.toString()}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Results Info */}
        {articlesData?.meta?.pagination && (
          <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700 text-sm text-gray-600 dark:text-gray-400">
            نمایش {((currentPage - 1) * 12) + 1} تا {Math.min(currentPage * 12, articlesData.meta.pagination.total)} از {articlesData.meta.pagination.total} مقاله
            {debouncedSearchQuery && (
              <span className="mr-2 text-primary">
                • "{debouncedSearchQuery}"
              </span>
            )}
            {selectedCategory && (
              <span className="mr-2 text-primary">
                • دسته‌بندی انتخاب شده
              </span>
            )}
          </div>
        )}
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex justify-center items-center py-20">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <span className="text-gray-600 dark:text-gray-400">در حال بارگذاری مقالات...</span>
          </div>
        </div>
      )}

      {/* Articles Grid */}
      {!isLoading && articlesData?.data && articlesData.data.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {articlesData.data.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      )}

      {/* No Results */}
      {!isLoading && articlesData?.data && articlesData.data.length === 0 && (
        <div className="text-center py-20">
          <div className="max-w-md mx-auto">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
              <Search className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              مقاله‌ای یافت نشد
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              {debouncedSearchQuery && `نتیجه‌ای برای "${debouncedSearchQuery}" `}
              {selectedCategory && 'در دسته‌بندی انتخاب شده '}
              یافت نشد
            </p>
          </div>
        </div>
      )}

      {/* Pagination */}
      {!isLoading && articlesData?.meta?.pagination && articlesData.meta.pagination.pageCount > 1 && (
        <div className="flex justify-center pt-4">
          <Pagination
            currentPage={currentPage}
            totalPages={articlesData.meta.pagination.pageCount}
            onPageChange={handlePageChange}
          />
        </div>
      )}
    </div>
  );
} 