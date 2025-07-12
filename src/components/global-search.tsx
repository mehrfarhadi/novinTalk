"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Search, 
  Loader2, 
  Package, 
  Newspaper, 
  X,
  ArrowRight,
  Eye,
  Clock,
  Tag,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useDebounce } from "@/hooks/use-debounce";
import { fetchArticles } from "@/lib/api/articles";
import Link from "next/link";
import Image from "next/image";

interface Device {
  id: number;
  name: string;
  slug: string | null;
  type: string;
  description: string | null;
  image: string | null;
  deviceType: {
    id: number;
    name: string;
  } | null;
  models: Array<{
    powerWatt: number | null;
    price: string | number | { s: number; e: number; d: number[] } | null;
  }>;
  _count: {
    models: number;
  };
}

interface Article {
  id: number;
  documentId: string;
  title: string;
  description: string;
  slug: string;
  publishedAt: string;
  viewCount?: number;
  cover?: {
    url: string;
    alternativeText?: string;
  };
  author?: {
    name: string;
  };
  category?: {
    name: string;
  };
}

interface SearchResults {
  devices: Device[];
  articles: Article[];
  totalDevices: number;
  totalArticles: number;
}

interface SearchPagination {
  devicePage: number;
  articlePage: number;
  pageSize: number;
}

// Helper function to parse Prisma Decimal objects
const parseDecimalPrice = (decimalObj: any): number | null => {
  if (!decimalObj) return null;
  if (typeof decimalObj === 'number') return decimalObj;
  if (typeof decimalObj === 'string') {
    const numPrice = parseFloat(decimalObj);
    return isNaN(numPrice) ? null : numPrice;
  }
  if (decimalObj && typeof decimalObj === 'object') {
    if (decimalObj.d && Array.isArray(decimalObj.d)) {
      const digits = decimalObj.d;
      const exponent = decimalObj.e || 0;
      const sign = decimalObj.s || 1;
      
      try {
        let result = 0;
        if (digits.length === 1) {
          result = digits[0];
        } else {
          let numberStr = '';
          for (let i = 0; i < digits.length; i++) {
            if (i === 0) {
              numberStr += digits[i].toString();
            } else {
              numberStr += digits[i].toString().padStart(7, '0');
            }
          }
          result = parseFloat(numberStr);
        }
        return result * sign;
      } catch (error) {
        console.error('Error parsing decimal:', error, decimalObj);
        return null;
      }
    }
    if (decimalObj.toString && typeof decimalObj.toString === 'function') {
      const strValue = decimalObj.toString();
      const numPrice = parseFloat(strValue);
      return isNaN(numPrice) ? null : numPrice;
    }
  }
  return null;
};

export function GlobalSearch() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResults>({
    devices: [],
    articles: [],
    totalDevices: 0,
    totalArticles: 0
  });
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState<SearchPagination>({
    devicePage: 1,
    articlePage: 1,
    pageSize: 8
  });
  const inputRef = useRef<HTMLInputElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  const debouncedQuery = useDebounce(query, 300);

  // Close search when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close search on escape key
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        inputRef.current?.blur();
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, []);

  // Search function
  const performSearch = useCallback(async (searchQuery: string, devicePage = 1, articlePage = 1) => {
    if (!searchQuery.trim()) {
      setResults({
        devices: [],
        articles: [],
        totalDevices: 0,
        totalArticles: 0
      });
      return;
    }

    setLoading(true);
    try {
      // Search devices and articles in parallel
      const [devicesResponse, articlesData] = await Promise.all([
        fetch(`/api/devices?search=${encodeURIComponent(searchQuery)}&page=${devicePage}&limit=${pagination.pageSize}`),
        fetchArticles(searchQuery, null, articlePage, pagination.pageSize)
      ]);

      const devicesData = devicesResponse.ok ? await devicesResponse.json() : { devices: [], pagination: { total: 0 } };

      setResults({
        devices: devicesData.devices || [],
        articles: articlesData.data || [],
        totalDevices: devicesData.pagination?.total || 0,
        totalArticles: articlesData.meta?.pagination?.total || 0
      });
    } catch (error) {
      console.error('Search error:', error);
      setResults({
        devices: [],
        articles: [],
        totalDevices: 0,
        totalArticles: 0
      });
    } finally {
      setLoading(false);
    }
  }, [pagination.pageSize]);

  // Perform search when debounced query changes
  useEffect(() => {
    if (debouncedQuery && isOpen) {
      performSearch(debouncedQuery, pagination.devicePage, pagination.articlePage);
    }
  }, [debouncedQuery, isOpen, performSearch, pagination.devicePage, pagination.articlePage]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    if (value.trim() && !isOpen) {
      setIsOpen(true);
    }
    // Reset pagination when query changes
    setPagination(prev => ({ ...prev, devicePage: 1, articlePage: 1 }));
  };

  const handleInputFocus = () => {
    setIsOpen(true);
    if (query.trim()) {
      performSearch(query, pagination.devicePage, pagination.articlePage);
    }
  };

  const clearSearch = () => {
    setQuery("");
    setResults({
      devices: [],
      articles: [],
      totalDevices: 0,
      totalArticles: 0
    });
    setPagination(prev => ({ ...prev, devicePage: 1, articlePage: 1 }));
    inputRef.current?.focus();
  };

  const closeSearch = () => {
    setIsOpen(false);
    inputRef.current?.blur();
  };

  const handleDevicePageChange = (page: number) => {
    setPagination(prev => ({ ...prev, devicePage: page }));
  };

  const handleArticlePageChange = (page: number) => {
    setPagination(prev => ({ ...prev, articlePage: page }));
  };

  const getPriceRange = (models: Device['models']) => {
    const prices: number[] = [];
    
    models.forEach(model => {
      if (model.price) {
        const price = parseDecimalPrice(model.price);
        if (price && price > 0) {
          prices.push(price);
        }
      }
    });
    
    if (prices.length === 0) return null;
    
    const formatPrice = (price: number) => {
      return new Intl.NumberFormat('fa-IR').format(price) + ' تومان';
    };
    
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    
    if (min === max) {
      return formatPrice(min);
    }
    return `${formatPrice(min)} - ${formatPrice(max)}`;
  };

  const getImageUrl = (imageUrl: string | null, isArticle = false) => {
    if (!imageUrl) return isArticle ? '/images/placeholder.jpg' : '/placeholder-device.jpg';
    
    if (isArticle) {
      const apiUrl = process.env.NEXT_PUBLIC_STRAPI_API_URL || 'https://strapi.dglaser.ir';
      if (imageUrl.startsWith('http')) {
        return imageUrl;
      }
      return `${apiUrl}${imageUrl}`;
    }
    
    return imageUrl;
  };

  const formatDate = (dateString: string) => {
    return new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(new Date(dateString));
  };

  const hasResults = results.devices.length > 0 || results.articles.length > 0;
  const deviceTotalPages = Math.ceil(results.totalDevices / pagination.pageSize);
  const articleTotalPages = Math.ceil(results.totalArticles / pagination.pageSize);

  return (
    <div className="relative" ref={searchRef}>
      {/* Search Input */}
      <div className="relative">
        <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          ref={inputRef}
          type="search"
          placeholder="جستجو در محصولات و مقالات..."
          value={query}
          onChange={handleInputChange}
          onFocus={handleInputFocus}
          className="w-full pr-10 pl-10 bg-background border-border"
          autoComplete="off"
        />
        {query && (
          <Button
            variant="ghost"
            size="sm"
            className="absolute left-2 top-1/2 -translate-y-1/2 h-6 w-6 p-0 hover:bg-muted"
            onClick={clearSearch}
          >
            <X className="h-3 w-3" />
          </Button>
        )}
      </div>

      {/* Search Results Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-full left-0 right-0 mt-2 z-50"
          >
            <Card className="shadow-lg border-2 max-h-[500px] overflow-hidden min-w-[600px]">
              <CardContent className="p-0">
                {!query.trim() ? (
                  <div className="p-6 text-center text-muted-foreground">
                    برای جستجو در محصولات و مقالات تایپ کنید...
                  </div>
                ) : loading ? (
                  <div className="p-6 text-center">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto mb-3" />
                    <p className="text-sm text-muted-foreground">در حال جستجو...</p>
                  </div>
                ) : !hasResults ? (
                  <div className="p-6 text-center text-muted-foreground">
                    نتیجه‌ای یافت نشد برای "{query}"
                  </div>
                ) : (
                  <div className="max-h-[450px] overflow-y-auto">
                    {/* Products Section */}
                    {results.devices.length > 0 && (
                      <div className="p-4">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-3 text-lg font-semibold text-foreground">
                            <Package className="w-6 h-6" />
                            محصولات ({results.totalDevices})
                          </div>
                          <Link
                            href={`/products?search=${encodeURIComponent(query)}`}
                            onClick={closeSearch}
                            className="text-sm text-primary hover:underline"
                          >
                            مشاهده همه
                          </Link>
                        </div>
                        
                        <div className="space-y-3">
                          {results.devices.map((device) => (
                            <Link
                              key={device.id}
                              href={`/products/${device.slug || device.id}`}
                              onClick={closeSearch}
                              className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted transition-colors"
                            >
                              <div className="w-20 h-20 rounded-lg overflow-hidden bg-muted shrink-0">
                                <Image
                                  src={getImageUrl(device.image)}
                                  alt={device.name}
                                  width={80}
                                  height={80}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div className="flex-1 min-w-0">
                                <h4 className="font-medium text-base text-foreground truncate">
                                  {device.name}
                                </h4>
                                <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                                  {device.deviceType && (
                                    <Badge variant="outline" className="text-xs">
                                      {device.deviceType.name}
                                    </Badge>
                                  )}
                                  <span>{device._count.models} مدل</span>
                                </div>
                                {getPriceRange(device.models) && (
                                  <p className="text-sm text-green-600 mt-1">
                                    {getPriceRange(device.models)}
                                  </p>
                                )}
                              </div>
                              <ArrowRight className="w-5 h-5 text-muted-foreground shrink-0" />
                            </Link>
                          ))}
                        </div>

                        {/* Device Pagination */}
                        {deviceTotalPages > 1 && (
                          <div className="flex items-center justify-center gap-2 mt-4">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDevicePageChange(pagination.devicePage - 1)}
                              disabled={pagination.devicePage === 1}
                            >
                              <ChevronRight className="w-4 h-4" />
                            </Button>
                            
                            <div className="flex items-center gap-1">
                              {Array.from({ length: Math.min(5, deviceTotalPages) }, (_, i) => {
                                let pageNum;
                                if (deviceTotalPages <= 5) {
                                  pageNum = i + 1;
                                } else if (pagination.devicePage <= 3) {
                                  pageNum = i + 1;
                                } else if (pagination.devicePage >= deviceTotalPages - 2) {
                                  pageNum = deviceTotalPages - 4 + i;
                                } else {
                                  pageNum = pagination.devicePage - 2 + i;
                                }
                                
                                return (
                                  <Button
                                    key={pageNum}
                                    variant={pagination.devicePage === pageNum ? "default" : "outline"}
                                    size="sm"
                                    onClick={() => handleDevicePageChange(pageNum)}
                                    className="w-8 h-8 p-0"
                                  >
                                    {pageNum}
                                  </Button>
                                );
                              })}
                            </div>
                            
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDevicePageChange(pagination.devicePage + 1)}
                              disabled={pagination.devicePage === deviceTotalPages}
                            >
                              <ChevronLeft className="w-4 h-4" />
                            </Button>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Articles Section */}
                    {results.articles.length > 0 && (
                      <>
                        {results.devices.length > 0 && <Separator />}
                        <div className="p-4">
                          <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3 text-lg font-semibold text-foreground">
                              <Newspaper className="w-6 h-6" />
                              مقالات ({results.totalArticles})
                            </div>
                            <Link
                              href={`/articles?search=${encodeURIComponent(query)}`}
                              onClick={closeSearch}
                              className="text-sm text-primary hover:underline"
                            >
                              مشاهده همه
                            </Link>
                          </div>
                          
                          <div className="space-y-3">
                            {results.articles.map((article) => (
                              <Link
                                key={article.id}
                                href={`/articles/${article.slug}`}
                                onClick={closeSearch}
                                className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted transition-colors"
                              >
                                <div className="w-20 h-20 rounded-lg overflow-hidden bg-muted shrink-0">
                                  <Image
                                    src={getImageUrl(article.cover?.url || null, true)}
                                    alt={article.cover?.alternativeText || article.title}
                                    width={80}
                                    height={80}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <h4 className="font-medium text-base text-foreground truncate">
                                    {article.title}
                                  </h4>
                                  <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                                    {article.category && (
                                      <Badge variant="outline" className="text-xs">
                                        {article.category.name}
                                      </Badge>
                                    )}
                                    {article.author && (
                                      <span>{article.author.name}</span>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                                    <Clock className="w-4 h-4" />
                                    <span>{formatDate(article.publishedAt)}</span>
                                    {article.viewCount && (
                                      <>
                                        <Eye className="w-4 h-4" />
                                        <span>{article.viewCount} بازدید</span>
                                      </>
                                    )}
                                  </div>
                                </div>
                                <ArrowRight className="w-5 h-5 text-muted-foreground shrink-0" />
                              </Link>
                            ))}
                          </div>

                          {/* Article Pagination */}
                          {articleTotalPages > 1 && (
                            <div className="flex items-center justify-center gap-2 mt-4">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleArticlePageChange(pagination.articlePage - 1)}
                                disabled={pagination.articlePage === 1}
                              >
                                <ChevronRight className="w-4 h-4" />
                              </Button>
                              
                              <div className="flex items-center gap-1">
                                {Array.from({ length: Math.min(5, articleTotalPages) }, (_, i) => {
                                  let pageNum;
                                  if (articleTotalPages <= 5) {
                                    pageNum = i + 1;
                                  } else if (pagination.articlePage <= 3) {
                                    pageNum = i + 1;
                                  } else if (pagination.articlePage >= articleTotalPages - 2) {
                                    pageNum = articleTotalPages - 4 + i;
                                  } else {
                                    pageNum = pagination.articlePage - 2 + i;
                                  }
                                  
                                  return (
                                    <Button
                                      key={pageNum}
                                      variant={pagination.articlePage === pageNum ? "default" : "outline"}
                                      size="sm"
                                      onClick={() => handleArticlePageChange(pageNum)}
                                      className="w-8 h-8 p-0"
                                    >
                                      {pageNum}
                                    </Button>
                                  );
                                })}
                              </div>
                              
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleArticlePageChange(pagination.articlePage + 1)}
                                disabled={pagination.articlePage === articleTotalPages}
                              >
                                <ChevronLeft className="w-4 h-4" />
                              </Button>
                            </div>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
} 