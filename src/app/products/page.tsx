"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSearchParams, useRouter } from "next/navigation";
import { 
  Search, 
  Filter, 
  Grid, 
  List, 
  X,
  Settings,
  Package,
  SlidersHorizontal,
  Tag,
  Loader2,
  ChevronRight,
  ChevronLeft
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { DeviceTypeTreeSelector } from "@/components/DeviceTypeTreeSelector";
import { ProductCard } from "@/components/product-card";
import { SearchParamsWrapper } from "@/app/_components/SearchParamsWrapper";

interface ProductsDeviceType {
  id: number;
  name: string;
  description: string | null;
  parent?: ProductsDeviceType | null;
  children?: ProductsDeviceType[];
  _count: {
    devices: number;
    children: number;
  };
}

interface ProductsDevice {
  id: number;
  name: string;
  slug: string | null;
  type: string;
  description: string | null;
  image: string | null;
  isSparepart: boolean;
  deviceType: ProductsDeviceType | null;
  models: Array<{
    id: number;
    modelName: string;
    powerWatt: number | null;
    price: any;
  }>;
  deviceGallery: Array<{
    id: number;
    mediaUrl: string;
    altText: string | null;
  }>;
  tags: Array<{
    tag: {
      id: number;
      name: string;
    };
  }>;
  _count: {
    models: number;
    deviceGallery: number;
  };
}

interface Filters {
  search: string;
  deviceType: string;
  type: string;
  applications: string[];
  inStock: boolean;
  hasDiscount: boolean;
}

interface Pagination {
  page: number;
  pages: number;
  total: number;
  limit: number;
}

function ProductsPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const [devices, setDevices] = useState<ProductsDevice[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  
  const [filters, setFilters] = useState<Filters>({
    search: '',
    deviceType: 'all',
    type: 'all',
    applications: [],
    inStock: false,
    hasDiscount: false
  });

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchInput);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchInput]);

  // Update filters when debounced search term changes
  useEffect(() => {
    if (debouncedSearchTerm !== filters.search) {
      setFilters(prev => ({ ...prev, search: debouncedSearchTerm }));
      setCurrentPage(1);
    }
  }, [debouncedSearchTerm, filters.search]);

  const fetchDevices = useCallback(async () => {
    try {
      setSearchLoading(true);
      
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: '12',
        search: filters.search,
        deviceType: filters.deviceType !== 'all' ? filters.deviceType : '',
        type: filters.type !== 'all' ? filters.type : '',
        sortBy,
        sortOrder,
        applications: filters.applications.join(','),
        inStock: filters.inStock.toString(),
        hasDiscount: filters.hasDiscount.toString()
      });

      const response = await fetch(`/api/devices?${params}`);
      const data = await response.json();
      
      if (data.success) {
        setDevices(data.devices || []);
        setPagination(data.pagination);
      }
    } catch (error) {
      console.error('Error fetching devices:', error);
      setDevices([]);
    } finally {
      setLoading(false);
      setSearchLoading(false);
    }
  }, [currentPage, filters, sortBy, sortOrder]);

  useEffect(() => {
    fetchDevices();
  }, [fetchDevices]);

  // Initialize from URL params
  useEffect(() => {
    const searchQuery = searchParams.get('search');
    if (searchQuery) {
      setFilters(prev => ({ ...prev, search: searchQuery }));
      setSearchInput(searchQuery);
    }
  }, [searchParams]);

  const handleFilterChange = (key: keyof Filters, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  const handleArrayFilterChange = (key: keyof Filters, value: string, checked: boolean) => {
    setFilters(prev => ({
      ...prev,
      [key]: checked 
        ? [...(prev[key] as string[]), value]
        : (prev[key] as string[]).filter(item => item !== value)
    }));
    setCurrentPage(1);
  };

  const handleSearchInput = (value: string) => {
    setSearchInput(value);
  };

  const handleDeviceTypeChange = (value: string) => {
    setFilters(prev => ({ ...prev, deviceType: value }));
    setCurrentPage(1);
  };

  const handleTypeChange = (value: string) => {
    setFilters(prev => ({ ...prev, type: value }));
    setCurrentPage(1);
  };

  const handleSortChange = (value: string) => {
    const parts = value.split('-');
    const newSortBy = parts[0] || 'createdAt';
    const newSortOrder = parts[1] || 'desc';
    setSortBy(newSortBy);
    setSortOrder(newSortOrder as 'asc' | 'desc');
    setCurrentPage(1);
  };

  const clearAllFilters = () => {
    setFilters({
      search: '',
      deviceType: 'all',
      type: 'all',
      applications: [],
      inStock: false,
      hasDiscount: false
    });
    setSearchInput('');
    setCurrentPage(1);
    router.push('/products', { scroll: false });
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    if (filters.search) count++;
    if (filters.deviceType !== 'all') count++;
    if (filters.type !== 'all') count++;
    if (filters.applications.length > 0) count++;
    if (filters.inStock) count++;
    if (filters.hasDiscount) count++;
    return count;
  };

  const getUniqueTypes = () => {
    const types = new Set<string>();
    devices.forEach(device => {
      if (device.type) types.add(device.type);
    });
    return Array.from(types).sort();
  };

  const getUniqueApplications = () => {
    const applications = new Set<string>();
    devices.forEach(device => {
      device.models.forEach(model => {
        // Add logic to extract applications if available in model
      });
    });
    return Array.from(applications).sort();
  };

  if (loading && (!devices || devices.length === 0)) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Card key={i} className="animate-pulse">
                <div className="aspect-square bg-muted rounded-t-lg" />
                <CardContent className="p-4">
                  <div className="h-4 bg-muted rounded mb-2" />
                  <div className="h-3 bg-muted rounded mb-4" />
                  <div className="h-3 bg-muted rounded w-1/2" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground sm:text-4xl">
            محصولات
          </h1>
          <p className="mt-2 text-muted-foreground">
            مجموعه کاملی از دستگاه‌های لیزر و تجهیزات مرتبط
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Filters */}
          <div className="lg:col-span-1">
            {/* Mobile Filter Toggle */}
            <div className="lg:hidden mb-4">
              <Sheet open={showFilters} onOpenChange={setShowFilters}>
                <SheetTrigger asChild>
                  <Button variant="outline" className="w-full">
                    <SlidersHorizontal className="h-4 w-4 ml-2" />
                    فیلترها
                    {getActiveFiltersCount() > 0 && (
                      <Badge variant="secondary" className="mr-2">
                        {getActiveFiltersCount()}
                      </Badge>
                    )}
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-80">
                  <SheetHeader>
                    <SheetTitle>فیلترها</SheetTitle>
                    <SheetDescription>
                      محصولات را بر اساس نیاز خود فیلتر کنید
                    </SheetDescription>
                  </SheetHeader>
                  <div className="mt-6">
                    {/* Mobile filters content */}
                  </div>
                </SheetContent>
              </Sheet>
            </div>

            {/* Filters Panel - Desktop */}
            <div className="hidden lg:block space-y-6">
              {/* Search */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">جستجو</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder="نام دستگاه، مدل، برند..."
                      value={searchInput}
                      onChange={(e) => handleSearchInput(e.target.value)}
                      className="pl-10"
                    />
                    {searchLoading && (
                      <Loader2 className="absolute left-10 top-1/2 h-3 w-3 -translate-y-1/2 animate-spin text-muted-foreground" />
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Device Type Tree Selector */}
              <DeviceTypeTreeSelector
                selectedTypeId={filters.deviceType}
                onTypeSelect={handleDeviceTypeChange}
              />

              {/* Type Filter */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">نوع محصول</CardTitle>
                </CardHeader>
                <CardContent>
                  <Select value={filters.type} onValueChange={handleTypeChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="انتخاب نوع" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">همه انواع</SelectItem>
                      {getUniqueTypes().map((type) => (
                        <SelectItem key={type} value={type}>
                          {type}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </CardContent>
              </Card>

              {/* Additional Options */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">گزینه‌های اضافی</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center space-x-2 space-x-reverse">
                    <Checkbox
                      id="inStock"
                      checked={filters.inStock}
                      onCheckedChange={(checked) => handleFilterChange('inStock', checked)}
                    />
                    <label htmlFor="inStock" className="text-sm">
                      فقط موجود در انبار
                    </label>
                  </div>
                  <div className="flex items-center space-x-2 space-x-reverse">
                    <Checkbox
                      id="hasDiscount"
                      checked={filters.hasDiscount}
                      onCheckedChange={(checked) => handleFilterChange('hasDiscount', checked)}
                    />
                    <label htmlFor="hasDiscount" className="text-sm">
                      فقط محصولات تخفیف‌دار
                    </label>
                  </div>
                </CardContent>
              </Card>

              {/* Clear Filters */}
              {getActiveFiltersCount() > 0 && (
                <Card>
                  <CardContent className="p-4">
                    <Button
                      variant="outline"
                      onClick={clearAllFilters}
                      className="w-full"
                    >
                      <X className="h-4 w-4 ml-2" />
                      پاک کردن همه فیلترها
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Top Controls */}
            <Card className="mb-6">
              <CardContent className="p-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  {/* Results Info */}
                  {pagination && (
                    <div className="flex items-center gap-4">
                      <p className="text-sm text-muted-foreground">
                        نمایش {((pagination.page - 1) * pagination.limit) + 1} تا {Math.min(pagination.page * pagination.limit, pagination.total)} از {pagination.total} محصول
                      </p>
                      
                      {/* Active Filters */}
                      {getActiveFiltersCount() > 0 && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Filter className="h-4 w-4" />
                          <span>فیلترهای فعال:</span>
                          {filters.search && <Badge variant="secondary">جستجو: {filters.search}</Badge>}
                          {filters.type !== 'all' && <Badge variant="secondary">نوع: {filters.type}</Badge>}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Sort and View Controls */}
                  <div className="flex items-center gap-2">
                    {/* Sort */}
                    <Select value={`${sortBy}-${sortOrder}`} onValueChange={handleSortChange}>
                      <SelectTrigger className="w-40">
                        <SelectValue placeholder="مرتب‌سازی" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="createdAt-desc">جدیدترین</SelectItem>
                        <SelectItem value="createdAt-asc">قدیمی‌ترین</SelectItem>
                        <SelectItem value="name-asc">نام (الف-ی)</SelectItem>
                        <SelectItem value="name-desc">نام (ی-الف)</SelectItem>
                      </SelectContent>
                    </Select>

                    {/* View Mode */}
                    <div className="flex items-center space-x-1 space-x-reverse">
                      <Button
                        variant={viewMode === 'grid' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setViewMode('grid')}
                      >
                        <Grid className="h-4 w-4" />
                      </Button>
                      <Button
                        variant={viewMode === 'list' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setViewMode('list')}
                      >
                        <List className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Search Loading Overlay */}
            {searchLoading && (
              <div className="relative">
                <div className="absolute inset-0 bg-background/50 backdrop-blur-sm z-10 flex items-center justify-center rounded-lg">
                  <div className="flex items-center gap-2 bg-card px-4 py-2 rounded-lg shadow-lg border">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="text-sm">در حال جستجو...</span>
                  </div>
                </div>
              </div>
            )}

            {/* Devices Grid/List */}
            <div className={searchLoading ? 'opacity-50 pointer-events-none' : ''}>
              <AnimatePresence mode="wait">
                {devices && devices.length > 0 ? (
                  <motion.div
                    key={viewMode}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.2 }}
                    className={
                      viewMode === 'grid'
                        ? "grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3"
                        : "space-y-6"
                    }
                  >
                    {devices.map((device) => (
                      <ProductCard
                        key={device.id}
                        device={device as any}
                        viewMode={viewMode}
                      />
                    ))}
                  </motion.div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-12"
                  >
                    <Package className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium text-foreground mb-2">
                      محصولی یافت نشد
                    </h3>
                    <p className="text-muted-foreground mb-4">
                      با فیلترهای مختلف جستجو کنید یا فیلترها را پاک کنید
                    </p>
                    <Button
                      variant="outline"
                      onClick={clearAllFilters}
                    >
                      پاک کردن فیلترها
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Pagination */}
            {pagination && pagination.pages > 1 && (
              <div className="mt-8 flex items-center justify-center space-x-2 space-x-reverse">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  <ChevronRight className="h-4 w-4" />
                  قبلی
                </Button>
                
                <div className="flex items-center space-x-1 space-x-reverse">
                  {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => {
                    let pageNum;
                    if (pagination.pages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= pagination.pages - 2) {
                      pageNum = pagination.pages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }
                    
                    return (
                      <Button
                        key={pageNum}
                        variant={currentPage === pageNum ? "default" : "outline"}
                        size="sm"
                        onClick={() => setCurrentPage(pageNum)}
                      >
                        {pageNum}
                      </Button>
                    );
                  })}
                </div>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(currentPage + 1)}
                  disabled={currentPage === pagination.pages}
                >
                  بعدی
                  <ChevronLeft className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <SearchParamsWrapper>
      <ProductsPageContent />
    </SearchParamsWrapper>
  );
} 