"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Search, 
  Filter, 
  Grid3X3, 
  List, 
  ChevronLeft, 
  ChevronRight,
  Package,
  Eye,
  Star,
  TrendingUp,
  ArrowUpDown,
  Tag,
  Calendar,
  User,
  Zap,
  Settings,
  Thermometer
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface DeviceType {
  id: number;
  name: string;
  description: string | null;
  parent?: DeviceType | null;
  children?: DeviceType[];
  _count: {
    devices: number;
    children: number;
  };
}

interface DeviceCategory {
  id: number;
  name: string;
  description: string | null;
}

interface DeviceGallery {
  id: number;
  name: string | null;
  imageAddress: string;
  alt: string | null;
}

interface DeviceModel {
  id: number;
  modelName: string;
  powerWatt: number | null;
  sourceType: string | null;
  price: string | null;
  workTemperatureMin: number | null;
  workTemperatureMax: number | null;
  materialCapabilities: Array<{
    material: {
      id: number;
      materialName: string;
    };
    minThickness: number | null;
    maxThickness: number | null;
  }>;
  performance: {
    id: number;
    cuttingSpeed: number | null;
    engravingSpeed: number | null;
    accuracy: string | null;
  } | null;
  applications: Array<{
    id: number;
    applicationName: string;
  }>;
}

interface DeviceTag {
  id: number;
  name: string;
}

interface Device {
  id: number;
  name: string;
  slug: string | null;
  type: string;
  description: string | null;
  weight: number | null;
  length: number | null;
  width: number | null;
  height: number | null;
  voltage: string | null;
  image: string | null;
  deviceType: DeviceType | null;
  category: DeviceCategory | null;
  models: DeviceModel[];
  deviceGallery: DeviceGallery[];
  tags: {
    tag: DeviceTag;
  }[];
  _count: {
    models: number;
    deviceGallery: number;
  };
  createdAt: string;
  updatedAt: string;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

interface DevicesResponse {
  devices: Device[];
  pagination: Pagination;
}

export default function ProductsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const [devices, setDevices] = useState<Device[]>([]);
  const [deviceTypes, setDeviceTypes] = useState<DeviceType[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  
  // Filter states
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [selectedType, setSelectedType] = useState(searchParams.get('type') || 'all');
  const [selectedDeviceType, setSelectedDeviceType] = useState(searchParams.get('deviceTypeId') || 'all');
  const [sortBy, setSortBy] = useState(searchParams.get('sortBy') || 'createdAt');
  const [sortOrder, setSortOrder] = useState(searchParams.get('sortOrder') || 'desc');
  const [currentPage, setCurrentPage] = useState(parseInt(searchParams.get('page') || '1'));

  // Fetch device types
  useEffect(() => {
    const fetchDeviceTypes = async () => {
      try {
        const response = await fetch('/api/devices/types/public');
        if (response.ok) {
          const data = await response.json();
          setDeviceTypes(data);
        }
      } catch (error) {
        console.error('Error fetching device types:', error);
      }
    };

    fetchDeviceTypes();
  }, []);

  // Fetch devices (public API without authentication)
  useEffect(() => {
    const fetchDevices = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          page: currentPage.toString(),
          limit: '12',
          ...(searchTerm && { search: searchTerm }),
          ...(selectedType !== 'all' && { type: selectedType }),
          ...(selectedDeviceType !== 'all' && { deviceTypeId: selectedDeviceType }),
          sortBy,
          sortOrder
        });

        const response = await fetch(`/api/devices/public?${params}`);
        if (response.ok) {
          const data: DevicesResponse = await response.json();
          setDevices(data.devices);
          setPagination(data.pagination);
        }
      } catch (error) {
        console.error('Error fetching devices:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDevices();
  }, [currentPage, searchTerm, selectedType, selectedDeviceType, sortBy, sortOrder]);

  // Update URL params
  useEffect(() => {
    const params = new URLSearchParams();
    if (searchTerm) params.set('search', searchTerm);
    if (selectedType !== 'all') params.set('type', selectedType);
    if (selectedDeviceType !== 'all') params.set('deviceTypeId', selectedDeviceType);
    if (sortBy !== 'createdAt') params.set('sortBy', sortBy);
    if (sortOrder !== 'desc') params.set('sortOrder', sortOrder);
    if (currentPage !== 1) params.set('page', currentPage.toString());

    const newUrl = `/products${params.toString() ? `?${params.toString()}` : ''}`;
    router.replace(newUrl, { scroll: false });
  }, [searchTerm, selectedType, selectedDeviceType, sortBy, sortOrder, currentPage, router]);

  const handleSearch = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const handleTypeChange = (value: string) => {
    setSelectedType(value);
    setCurrentPage(1);
  };

  const handleDeviceTypeChange = (value: string) => {
    setSelectedDeviceType(value);
    setCurrentPage(1);
  };

  const handleSortChange = (value: string) => {
    const [field, order] = value.split('-');
    setSortBy(field);
    setSortOrder(order);
    setCurrentPage(1);
  };

  const getDeviceImage = (device: Device) => {
    if (device.deviceGallery?.[0]?.imageAddress) {
      return device.deviceGallery[0].imageAddress;
    }
    if (device.image) {
      return device.image;
    }
    return '/placeholder-device.svg';
  };

  const getPowerRange = (models: DeviceModel[]) => {
    if (models.length === 0) return null;
    
    const powers = models.map(model => model.powerWatt).filter(power => power !== null) as number[];
    if (powers.length === 0) return null;
    
    const min = Math.min(...powers);
    const max = Math.max(...powers);
    
    if (min === max) {
      return `${min}W`;
    }
    return `${min}W - ${max}W`;
  };

  const getPriceRange = (models: DeviceModel[]) => {
    if (models.length === 0) return null;
    
    const prices = models.map(model => model.price ? parseFloat(model.price) : null).filter(price => price !== null) as number[];
    if (prices.length === 0) return null;
    
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    
    const formatPrice = (price: number) => {
      return new Intl.NumberFormat('fa-IR').format(price) + ' تومان';
    };
    
    if (min === max) {
      return formatPrice(min);
    }
    return `${formatPrice(min)} - ${formatPrice(max)}`;
  };

  const getUniqueTypes = () => {
    const types = devices.map(device => device.type).filter(type => type);
    return [...new Set(types)];
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Card key={i} className="animate-pulse">
                <div className="aspect-square bg-slate-200 rounded-t-lg" />
                <CardContent className="p-4">
                  <div className="h-4 bg-slate-200 rounded mb-2" />
                  <div className="h-3 bg-slate-200 rounded mb-4" />
                  <div className="h-3 bg-slate-200 rounded w-1/2" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">
            دستگاه‌های لیزر
          </h1>
          <p className="mt-2 text-lg text-slate-600">
            مجموعه کاملی از دستگاه‌های لیزر برای نیازهای مختلف
          </p>
        </div>

        {/* Filters */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  placeholder="جستجو در دستگاه‌ها..."
                  value={searchTerm}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="pl-10"
                />
              </div>

              {/* Type Filter */}
              <Select value={selectedType} onValueChange={handleTypeChange}>
                <SelectTrigger>
                  <SelectValue placeholder="نوع دستگاه" />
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

              {/* Device Type Filter */}
              <Select value={selectedDeviceType} onValueChange={handleDeviceTypeChange}>
                <SelectTrigger>
                  <SelectValue placeholder="دسته‌بندی" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">همه دسته‌ها</SelectItem>
                  {deviceTypes.map((deviceType) => (
                    <SelectItem key={deviceType.id} value={deviceType.id.toString()}>
                      {deviceType.name} ({deviceType._count.devices})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Sort */}
              <Select value={`${sortBy}-${sortOrder}`} onValueChange={handleSortChange}>
                <SelectTrigger>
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
              <div className="flex items-center space-x-2 space-x-reverse">
                <Button
                  variant={viewMode === 'grid' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('grid')}
                >
                  <Grid3X3 className="h-4 w-4" />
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
          </CardContent>
        </Card>

        {/* Results Info */}
        {pagination && (
          <div className="mb-6 flex items-center justify-between">
            <p className="text-sm text-slate-600">
              نمایش {((pagination.page - 1) * pagination.limit) + 1} تا {Math.min(pagination.page * pagination.limit, pagination.total)} از {pagination.total} دستگاه
            </p>
            <div className="flex items-center space-x-2 space-x-reverse text-sm text-slate-600">
              <Filter className="h-4 w-4" />
              <span>فیلترهای فعال:</span>
              {searchTerm && <Badge variant="secondary">جستجو: {searchTerm}</Badge>}
              {selectedType !== 'all' && <Badge variant="secondary">نوع: {selectedType}</Badge>}
              {selectedDeviceType !== 'all' && (
                <Badge variant="secondary">
                  دسته: {deviceTypes.find(dt => dt.id.toString() === selectedDeviceType)?.name}
                </Badge>
              )}
            </div>
          </div>
        )}

        {/* Devices Grid/List */}
        <AnimatePresence mode="wait">
          {devices.length > 0 ? (
            <motion.div
              key={viewMode}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
              className={
                viewMode === 'grid'
                  ? "grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                  : "space-y-6"
              }
            >
              {devices.map((device) => (
                <motion.div
                  key={device.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.2 }}
                >
                  {viewMode === 'grid' ? (
                    <Card className="group overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                      <div className="aspect-square overflow-hidden bg-slate-100">
                        <Image
                          src={getDeviceImage(device)}
                          alt={device.name}
                          width={300}
                          height={300}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                      <CardContent className="p-4">
                        <div className="mb-2 flex items-start justify-between">
                          <h3 className="font-semibold text-slate-900 line-clamp-2">
                            {device.name}
                          </h3>
                          {device.deviceType && (
                            <Badge variant="outline" className="ml-2 shrink-0">
                              {device.deviceType.name}
                            </Badge>
                          )}
                        </div>
                        
                        {device.type && (
                          <p className="text-sm text-slate-600 mb-2">
                            {device.type}
                          </p>
                        )}

                        {device.description && (
                          <p className="text-sm text-slate-600 line-clamp-2 mb-3">
                            {device.description.replace(/<[^>]*>/g, '')}
                          </p>
                        )}

                        <div className="space-y-2 mb-4">
                          {getPowerRange(device.models) && (
                            <div className="flex items-center text-sm text-slate-600">
                              <Zap className="h-4 w-4 ml-1" />
                              <span>{getPowerRange(device.models)}</span>
                            </div>
                          )}
                          
                          {getPriceRange(device.models) && (
                            <div className="text-sm font-medium text-green-600">
                              {getPriceRange(device.models)}
                            </div>
                          )}
                          
                          <div className="flex items-center text-sm text-slate-500">
                            <Settings className="h-4 w-4 ml-1" />
                            <span>{device._count.models} مدل</span>
                            {device._count.deviceGallery > 0 && (
                              <>
                                <span className="mx-2 text-slate-300">|</span>
                                <Eye className="h-4 w-4 ml-1" />
                                <span>{device._count.deviceGallery} تصویر</span>
                              </>
                            )}
                          </div>
                        </div>

                        {device.tags.length > 0 && (
                          <div className="mb-4 flex flex-wrap gap-1">
                            {device.tags.slice(0, 3).map((tagRelation) => (
                              <Badge key={tagRelation.tag.id} variant="secondary" className="text-xs">
                                {tagRelation.tag.name}
                              </Badge>
                            ))}
                            {device.tags.length > 3 && (
                              <Badge variant="secondary" className="text-xs">
                                +{device.tags.length - 3}
                              </Badge>
                            )}
                          </div>
                        )}

                        <Link
                          href={`/products/${device.slug || device.id}`}
                          className="block"
                        >
                          <Button className="w-full">
                            مشاهده جزئیات
                            <ArrowUpDown className="h-4 w-4 mr-2" />
                          </Button>
                        </Link>
                      </CardContent>
                    </Card>
                  ) : (
                    <Card className="group overflow-hidden transition-all duration-300 hover:shadow-lg">
                      <div className="flex">
                        <div className="w-48 shrink-0 overflow-hidden bg-slate-100">
                          <Image
                            src={getDeviceImage(device)}
                            alt={device.name}
                            width={200}
                            height={200}
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        </div>
                        <CardContent className="flex-1 p-6">
                          <div className="mb-2 flex items-start justify-between">
                            <h3 className="text-xl font-semibold text-slate-900">
                              {device.name}
                            </h3>
                            <div className="flex items-center space-x-2 space-x-reverse">
                              {device.deviceType && (
                                <Badge variant="outline">
                                  {device.deviceType.name}
                                </Badge>
                              )}
                            </div>
                          </div>
                          
                          {device.type && (
                            <p className="text-slate-600 mb-2">
                              {device.type}
                            </p>
                          )}

                          {device.description && (
                            <p className="text-slate-600 line-clamp-3 mb-4">
                              {device.description.replace(/<[^>]*>/g, '')}
                            </p>
                          )}

                          <div className="grid grid-cols-2 gap-4 mb-4">
                            {getPowerRange(device.models) && (
                              <div className="flex items-center text-sm text-slate-600">
                                <Zap className="h-4 w-4 ml-2" />
                                <span>قدرت: {getPowerRange(device.models)}</span>
                              </div>
                            )}
                            
                            <div className="flex items-center text-sm text-slate-600">
                              <Settings className="h-4 w-4 ml-2" />
                              <span>{device._count.models} مدل موجود</span>
                            </div>
                            
                            {device._count.deviceGallery > 0 && (
                              <div className="flex items-center text-sm text-slate-600">
                                <Eye className="h-4 w-4 ml-2" />
                                <span>{device._count.deviceGallery} تصویر</span>
                              </div>
                            )}

                            {getPriceRange(device.models) && (
                              <div className="text-sm font-medium text-green-600">
                                قیمت: {getPriceRange(device.models)}
                              </div>
                            )}
                          </div>

                          {device.tags.length > 0 && (
                            <div className="mb-4 flex flex-wrap gap-2">
                              {device.tags.map((tagRelation) => (
                                <Badge key={tagRelation.tag.id} variant="secondary">
                                  {tagRelation.tag.name}
                                </Badge>
                              ))}
                            </div>
                          )}

                          <Link
                            href={`/products/${device.slug || device.id}`}
                            className="block"
                          >
                            <Button>
                              مشاهده جزئیات
                              <ArrowUpDown className="h-4 w-4 mr-2" />
                            </Button>
                          </Link>
                        </CardContent>
                      </div>
                    </Card>
                  )}
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-12"
            >
              <Package className="mx-auto h-12 w-12 text-slate-400 mb-4" />
              <h3 className="text-lg font-medium text-slate-900 mb-2">
                دستگاهی یافت نشد
              </h3>
              <p className="text-slate-600 mb-4">
                با فیلترهای مختلف جستجو کنید یا فیلترها را پاک کنید
              </p>
              <Button
                variant="outline"
                onClick={() => {
                  setSearchTerm('');
                  setSelectedType('all');
                  setSelectedDeviceType('all');
                  setCurrentPage(1);
                }}
              >
                پاک کردن فیلترها
              </Button>
            </motion.div>
          )}
        </AnimatePresence>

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
  );
} 