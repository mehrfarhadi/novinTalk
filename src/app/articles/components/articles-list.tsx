"use client";

import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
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

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
};

export default function ArticlesList({ 
  initialData, 
  initialPage = 1, 
  initialSearch = '' 
}: ArticlesListProps) {
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [currentPage, setCurrentPage] = useState(initialPage);
  const debouncedSearchQuery = useDebounce(searchQuery, 500);

  // Fetch categories
  const { data: categories = [], error: categoriesError } = useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Fetch articles
  const { 
    data: articlesData, 
    isLoading, 
    error: articlesError,
    refetch,
    isFetching
  } = useQuery({
    queryKey: ['articles', debouncedSearchQuery, selectedCategory, currentPage],
    queryFn: () => {
      console.log('Fetching articles with params:', {
        search: debouncedSearchQuery,
        category: selectedCategory,
        page: currentPage
      });
      return fetchArticles(
        debouncedSearchQuery, 
        selectedCategory ? parseInt(selectedCategory) : null,
        currentPage, 
        12
      );
    },
    initialData: (currentPage === 1 && !debouncedSearchQuery && !selectedCategory) ? initialData || undefined : undefined,
    staleTime: 0, // No caching as requested
    retry: 2,
  });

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
    refetch();
  };

  // Show error state
  if (articlesError) {
    return (
      <div className="space-y-6">
        <Alert variant="destructive">
          <AlertDescription className="flex items-center justify-between">
            <span>
              خطا در بارگذاری مقالات: {articlesError.message}
            </span>
            <Button 
              onClick={handleRetry} 
              variant="outline" 
              size="sm"
              disabled={isFetching}
            >
              {isFetching ? (
                <Loader2 className="w-4 h-4 animate-spin ml-2" />
              ) : (
                <RefreshCw className="w-4 h-4 ml-2" />
              )}
              تلاش مجدد
            </Button>
          </AlertDescription>
        </Alert>
        
        {/* Show categories error if exists */}
        {categoriesError && (
          <Alert variant="destructive">
            <AlertDescription>
              خطا در بارگذاری دسته‌بندی‌ها: {categoriesError.message}
            </AlertDescription>
          </Alert>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Search and Filter Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6"
      >
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              type="text"
              placeholder="جستجو در مقالات..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 focus:border-primary focus:ring-primary"
            />
          </div>

          {/* Category Filter */}
          <Select
            value={selectedCategory}
            onValueChange={handleCategoryChange}
            disabled={categories.length === 0}
          >
            <SelectTrigger className="w-[180px]">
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
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="mt-4 text-sm text-gray-600 dark:text-gray-400"
          >
            نمایش {((currentPage - 1) * 12) + 1} تا {Math.min(currentPage * 12, articlesData.meta.pagination.total)} از {articlesData.meta.pagination.total} مقاله
            {debouncedSearchQuery && (
              <span className="mr-2">
                برای "{debouncedSearchQuery}"
              </span>
            )}
            {selectedCategory && (
              <span className="mr-2">
                در دسته‌بندی انتخاب شده
              </span>
            )}
          </motion.div>
        )}
      </motion.div>

      {/* Loading State */}
      {(isLoading || isFetching) && (
        <div className="flex justify-center items-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <span className="mr-2 text-gray-600 dark:text-gray-400">در حال بارگذاری مقالات...</span>
        </div>
      )}

      {/* No Results */}
      {!isLoading && !isFetching && articlesData?.data && articlesData.data.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-500 dark:text-gray-400 text-lg mb-4">
            هیچ مقاله‌ای یافت نشد
          </div>
          {(debouncedSearchQuery || selectedCategory) && (
            <Button 
              variant="outline" 
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('');
              }}
            >
              نمایش همه مقالات
            </Button>
          )}
        </div>
      )}

      {/* Articles Grid */}
      {!isLoading && !isFetching && articlesData?.data && articlesData.data.length > 0 && (
        <motion.div
          key="articles-grid"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
        >
          {articlesData.data.map((article, index) => (
            <motion.div
              key={article.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
            >
              <ArticleCard article={article} />
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Pagination */}
      {!isLoading && !isFetching && articlesData?.meta?.pagination && articlesData.meta.pagination.pageCount > 1 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <Pagination
            currentPage={currentPage}
            totalPages={articlesData.meta.pagination.pageCount}
            onPageChange={handlePageChange}
          />
        </motion.div>
      )}
    </div>
  );
} 