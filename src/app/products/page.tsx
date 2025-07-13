"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { 
  Search, 
  Filter, 
  Grid, 
  List, 
  ChevronDown, 
  X,
  MessageCircle,
  Phone,
  Star,
  Zap,
  Thermometer,
  Droplets,
  Gauge,
  Battery,
  Cpu,
  Settings,
  Package,
  ArrowUpDown,
  SlidersHorizontal,
  CheckCircle,
  AlertCircle,
  Tag,
  Loader2,
  Grid3X3,
  Eye,
  ChevronRight,
  ChevronLeft
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { DeviceTypeTreeSelector } from "@/components/device-type-tree-selector";
import { SearchParamsWrapper } from "@/app/_components/SearchParamsWrapper";
import Link from "next/link";
import Image from "next/image";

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
    maxSpeedMeterPerMin: number | null;
    maxAcceleration: string | null;
    cuttingSpeed: number | null;
    engravingSpeed: number | null;
    accuracy: string | null;
  } | null;
  applications: Array<{
    id: number;
    application: string;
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

interface AdvancedFilters {
  search: string;
  deviceType: string;
  type: string;
  priceRange: [number, number];
  powerRange: [number, number];
  temperatureRange: [number, number];
  speedRange: [number, number];
  accelerationRange: [number, number];
  materials: string[];
  applications: string[];
  features: string[];
  inStock: boolean;
  hasDiscount: boolean;
}

const initialFilters: AdvancedFilters = {
  search: "",
  deviceType: "all",
  type: "all",
  priceRange: [0, 1000000000],
  powerRange: [0, 10000],
  temperatureRange: [-50, 100],
  speedRange: [0, 2000],
  accelerationRange: [0, 100],
  materials: [],
  applications: [],
  features: [],
  inStock: false,
  hasDiscount: false
};

const sortOptions = [
  { value: "newest", label: "جدیدترین" },
  { value: "price-low", label: "قیمت: کم به زیاد" },
  { value: "price-high", label: "قیمت: زیاد به کم" },
  { value: "power-high", label: "قدرت: زیاد به کم" },
  { value: "popular", label: "محبوب‌ترین" },
  { value: "name", label: "نام محصول" }
];

function useDebounce(value: string, delay: number) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

function ProductsPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);
  const [filters, setFilters] = useState<AdvancedFilters>(initialFilters);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState('newest');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [selectedDeviceType, setSelectedDeviceType] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [searchInput, setSearchInput] = useState<string>('');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 12,
    total: 0,
    pages: 0
  });

  const debouncedSearchTerm = useDebounce(filters.search, 500);

  // Helper function to process image URLs
  const processImageUrl = (url: string | null): string => {
    if (!url) return '/placeholder-device.svg';
    
    // If it's already a full URL, return as is
    if (url.startsWith('http')) {
      return url;
    }
    
    // If it's a local upload path (starts with /uploads/), return as is
    if (url.startsWith('/uploads/')) {
      return url;
    }
    
    // If it's a relative URL that doesn't start with /uploads/, 
    // it might be from Strapi, so prepend the API URL
    const apiUrl = process.env.NEXT_PUBLIC_STRAPI_API_URL || 'https://strapi.dglaser.ir';
    return `${apiUrl}${url}`;
  };

  const getDeviceImage = (device: Device) => {
    // First check if device has a gallery with images
    if (device?.deviceGallery && device.deviceGallery.length > 0) {
      return processImageUrl(device.deviceGallery[0]?.imageAddress || null);
    }
    
    // Then check the main image
    if (device?.image) {
      return processImageUrl(device.image);
    }
    
    return '/placeholder-device.svg';
  };

  // Get all images for a device
  const getDeviceImages = (device: Device) => {
    const images: string[] = [];
    
    // Add main image first if exists
    if (device?.image) {
      images.push(processImageUrl(device.image));
    }
    
    // Add gallery images from deviceGallery
    if (device?.deviceGallery && device.deviceGallery.length > 0) {
      device.deviceGallery.forEach((galleryItem: any) => {
        if (galleryItem.imageAddress && !images.includes(processImageUrl(galleryItem.imageAddress))) {
          images.push(processImageUrl(galleryItem.imageAddress));
        }
      });
    }
    
    // Add placeholder if no images
    if (images.length === 0) {
      images.push('/placeholder-device.svg');
    }
    
    return images;
  };

  // Get current image for a device
  const getCurrentDeviceImage = (device: Device): string => {
    const images = getDeviceImages(device);
    const currentIndex = deviceImageIndexes[device.id] || 0;
    return images[currentIndex] || '/placeholder-device.svg';
  };

  // Handle image click to cycle through images
  const handleImageClick = (device: Device) => {
    const images = getDeviceImages(device);
    if (images.length <= 1) return;
    
    const currentIndex = deviceImageIndexes[device.id] || 0;
    const nextIndex = (currentIndex + 1) % images.length;
    
    setDeviceImageIndexes(prev => ({
      ...prev,
      [device.id]: nextIndex
    }));
  };

  // Swipe Gallery Component
  const SwipeGallery = ({ device }: { device: Device }) => {
    const images = getDeviceImages(device);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [startX, setStartX] = useState(0);
    const [isDragging, setIsDragging] = useState(false);

    const handleTouchStart = (e: React.TouchEvent) => {
      setStartX(e.touches[0]?.clientX || 0);
      setIsDragging(true);
    };

    const handleTouchMove = (e: React.TouchEvent) => {
      if (!isDragging) return;
      // Prevent default scrolling behavior
      e.preventDefault();
    };

    const handleTouchEnd = (e: React.TouchEvent) => {
      if (!isDragging) return;
      setIsDragging(false);
      
      const endX = e.changedTouches[0]?.clientX || 0;
      const diffX = startX - endX;
      
      // Minimum swipe distance threshold
      if (Math.abs(diffX) > 50) {
        if (diffX > 0 && currentIndex < images.length - 1) {
          // Swipe left - next image
          setCurrentIndex(currentIndex + 1);
        } else if (diffX < 0 && currentIndex > 0) {
          // Swipe right - previous image
          setCurrentIndex(currentIndex - 1);
        }
      }
    };

    const handleMouseDown = (e: React.MouseEvent) => {
      e.preventDefault();
      setStartX(e.clientX);
      setIsDragging(true);
    };

    const handleMouseMove = (e: React.MouseEvent) => {
      if (!isDragging) return;
      e.preventDefault();
    };

    const handleMouseUp = (e: React.MouseEvent) => {
      if (!isDragging) return;
      setIsDragging(false);
      
      const endX = e.clientX;
      const diffX = startX - endX;
      
      if (Math.abs(diffX) > 50) {
        if (diffX > 0 && currentIndex < images.length - 1) {
          setCurrentIndex(currentIndex + 1);
        } else if (diffX < 0 && currentIndex > 0) {
          setCurrentIndex(currentIndex - 1);
        }
      }
    };

    const handleMouseLeave = () => {
      setIsDragging(false);
    };

    const goToNext = () => {
      if (currentIndex < images.length - 1) {
        setCurrentIndex(currentIndex + 1);
      }
    };

    const goToPrevious = () => {
      if (currentIndex > 0) {
        setCurrentIndex(currentIndex - 1);
      }
    };

    const goToSlide = (index: number) => {
      setCurrentIndex(index);
    };

    return (
      <div className="relative aspect-square overflow-hidden bg-muted group">
        <div 
          className="flex transition-transform duration-300 ease-out h-full select-none"
          style={{ 
            transform: `translateX(-${currentIndex * 100}%)`,
            cursor: isDragging ? 'grabbing' : 'grab'
          }}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseLeave}
          onDragStart={(e) => e.preventDefault()} // Prevent image drag
        >
          {images.map((image, index) => (
            <div key={index} className="w-full h-full flex-shrink-0">
              <Image
                src={image}
                alt={`${device.name} - تصویر ${index + 1}`}
                width={300}
                height={300}
                className="h-full w-full object-cover pointer-events-none"
                draggable={false}
              />
            </div>
          ))}
        </div>
        
        {images.length > 1 && (
          <>
            {/* Navigation dots */}
            <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 flex space-x-1 space-x-reverse bg-black/30 rounded-full px-2 py-1">
              {images.map((_, index) => (
                <button
                  key={index}
                  onClick={() => goToSlide(index)}
                  className={`w-2 h-2 rounded-full transition-colors ${
                    index === currentIndex ? 'bg-white' : 'bg-white/50'
                  }`}
                  aria-label={`برو به تصویر ${index + 1}`}
                />
              ))}
            </div>
            
            {/* Navigation arrows */}
            <div className="absolute inset-0 flex items-center justify-between p-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
              <button
                onClick={goToPrevious}
                disabled={currentIndex === 0}
                className="bg-black/50 text-white p-2 rounded-full disabled:opacity-30 hover:bg-black/70 transition-colors pointer-events-auto"
                aria-label="تصویر قبلی"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <button
                onClick={goToNext}
                disabled={currentIndex === images.length - 1}
                className="bg-black/50 text-white p-2 rounded-full disabled:opacity-30 hover:bg-black/70 transition-colors pointer-events-auto"
                aria-label="تصویر بعدی"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            </div>

            {/* Image counter */}
            <div className="absolute top-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded">
              {currentIndex + 1} / {images.length}
            </div>
          </>
        )}
      </div>
    );
  };

  useEffect(() => {
    const searchQuery = searchParams.get('search');
    if (searchQuery) {
      setFilters(prev => ({ ...prev, search: searchQuery }));
      setSearchInput(searchQuery);
    }
  }, [searchParams]);

  // Initialize state from filters
  useEffect(() => {
    setSelectedDeviceType(filters.deviceType);
    setSelectedType(filters.type);
    setSearchInput(filters.search);
  }, []);

  const fetchDevices = useCallback(async () => {
      try {
      setSearchLoading(true);
      
        const params = new URLSearchParams({
          page: currentPage.toString(),
          limit: '12',
        search: debouncedSearchTerm,
        deviceType: filters.deviceType !== 'all' ? filters.deviceType : '',
        type: filters.type !== 'all' ? filters.type : '',
          sortBy,
        minPrice: filters.priceRange[0].toString(),
        maxPrice: filters.priceRange[1].toString(),
        minPower: filters.powerRange[0].toString(),
        maxPower: filters.powerRange[1].toString(),
        minTemp: filters.temperatureRange[0].toString(),
        maxTemp: filters.temperatureRange[1].toString(),
        minSpeed: filters.speedRange[0].toString(),
        maxSpeed: filters.speedRange[1].toString(),
        materials: filters.materials.join(','),
        applications: filters.applications.join(','),
        inStock: filters.inStock.toString(),
        hasDiscount: filters.hasDiscount.toString()
      });

      Array.from(params.entries()).forEach(([key, value]) => {
        if (!value || value === 'false' || value === '0') {
          params.delete(key);
        }
      });

      const response = await fetch(`/api/devices?${params}`);
          const data: DevicesResponse = await response.json();
      
          setDevices(data.devices);
          setPagination(data.pagination);
      } catch (error) {
        console.error('Error fetching devices:', error);
      } finally {
        setLoading(false);
      setSearchLoading(false);
      }
  }, [currentPage, debouncedSearchTerm, filters, sortBy]);

  useEffect(() => {
    fetchDevices();
  }, [fetchDevices]);

  const handleFilterChange = (key: keyof AdvancedFilters, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  const handleArrayFilterChange = (key: keyof AdvancedFilters, value: string, checked: boolean) => {
    setFilters(prev => ({
      ...prev,
      [key]: checked 
        ? [...(prev[key] as string[]), value]
        : (prev[key] as string[]).filter(item => item !== value)
    }));
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setFilters(initialFilters);
    setCurrentPage(1);
  };

  // Handler functions
  const handleSearchInput = (value: string) => {
    setSearchInput(value);
    setFilters(prev => ({ ...prev, search: value }));
    setCurrentPage(1);
  };

  const handleDeviceTypeChange = (value: string) => {
    setSelectedDeviceType(value);
    setFilters(prev => ({ ...prev, deviceType: value }));
    setCurrentPage(1);
  };

  const handleTypeChange = (value: string) => {
    setSelectedType(value);
    setFilters(prev => ({ ...prev, type: value }));
    setCurrentPage(1);
  };

  const handleSortChange = (value: string) => {
    const parts = value.split('-');
    const newSortBy = parts[0] || 'newest';
    const newSortOrder = (parts[1] as 'asc' | 'desc') || 'desc';
    setSortBy(newSortBy);
    setSortOrder(newSortOrder);
    setCurrentPage(1);
  };

  const clearAllFilters = () => {
    setFilters(initialFilters);
    setSelectedDeviceType('all');
    setSelectedType('all');
    setSearchInput('');
    setCurrentPage(1);
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    if (filters.search) count++;
    if (filters.deviceType !== 'all') count++;
    if (filters.type !== 'all') count++;
    if (filters.priceRange[0] > 0 || filters.priceRange[1] < 1000000000) count++;
    if (filters.powerRange[0] > 0 || filters.powerRange[1] < 10000) count++;
    if (filters.temperatureRange[0] > -50 || filters.temperatureRange[1] < 100) count++;
    if (filters.speedRange[0] > 0 || filters.speedRange[1] < 2000) count++;
    if (filters.accelerationRange[0] > 0 || filters.accelerationRange[1] < 100) count++;
    if (filters.materials.length > 0) count++;
    if (filters.applications.length > 0) count++;
    if (filters.features.length > 0) count++;
    if (filters.inStock) count++;
    if (filters.hasDiscount) count++;
    return count;
  };

  const getPowerRange = (models: DeviceModel[]) => {
    if (!models || models.length === 0) return null;
    
    const powers = models.map(model => model.powerWatt).filter(power => power !== null && isFinite(power)) as number[];
    if (powers.length === 0) return null;
    
    const min = Math.min(...powers);
    const max = Math.max(...powers);
    
    if (min === max) {
      return `${min}W`;
    }
    return `${min}W - ${max}W`;
  };

  const getPriceRange = (models: DeviceModel[]) => {
    if (!models || models.length === 0) return null;
    
    const prices = models.map(model => {
      if (model.price) {
        try {
          const price = parseFloat(model.price);
          return isNaN(price) || !isFinite(price) ? null : price;
        } catch (error) {
          console.error('Error parsing price for model:', model.id, error);
          return null;
        }
      }
      return null;
    }).filter(price => price !== null) as number[];
    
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

  const getTemperatureRange = (models: DeviceModel[]) => {
    if (models.length === 0) return null;
    
    const temps = models.flatMap(model => [
      model.workTemperatureMin, 
      model.workTemperatureMax
    ]).filter(temp => temp !== null) as number[];
    
    if (temps.length === 0) return null;
    
    const min = Math.min(...temps);
    const max = Math.max(...temps);
    
    return `${min}°C تا ${max}°C`;
  };

  const getSpeedRange = (models: DeviceModel[]) => {
    if (models.length === 0) return null;
    
    const speeds = models.map(model => model.performance?.maxSpeedMeterPerMin).filter(speed => speed !== null) as number[];
    if (speeds.length === 0) return null;
    
    const min = Math.min(...speeds);
    const max = Math.max(...speeds);
    
    if (min === max) {
      return `${min} m/min`;
    }
    return `${min} - ${max} m/min`;
  };

  const getUniqueTypes = () => {
    if (!devices || devices.length === 0) return [];
    const types = devices.map(device => device.type).filter(type => type);
    return [...new Set(types)];
  };

  const getUniqueMaterials = () => {
    if (!devices || devices.length === 0) return [];
    const materials = devices.flatMap(device => 
      device.models.flatMap(model => 
        model.materialCapabilities.map(cap => cap.material.materialName)
      )
    );
    return [...new Set(materials)];
  };

  const getUniqueApplications = () => {
    if (!devices || devices.length === 0) return [];
    const applications = devices.flatMap(device => 
      device.models.flatMap(model => 
        model.applications.map(app => app.application)
      )
    );
    return [...new Set(applications)];
  };

  const AdvancedFilterSection = () => (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          جستجوی پیشرفته
        </label>
        <div className="relative">
          <Input
            placeholder="نام دستگاه، مدل، برند، توضیحات..."
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
            className="pl-10"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          {searchLoading && (
            <Loader2 className="absolute left-10 top-1/2 -translate-y-1/2 w-3 h-3 animate-spin text-muted-foreground" />
          )}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          دسته‌بندی دستگاه
        </label>
        <DeviceTypeTreeSelector
          selectedTypeId={filters.deviceType}
          onTypeSelect={(value) => handleFilterChange('deviceType', value)}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          نوع محصول
        </label>
        <Select value={filters.type} onValueChange={(value) => handleFilterChange('type', value)}>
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
      </div>

      <Separator />

      <div>
        <label className="block text-sm font-medium text-foreground mb-2 flex items-center gap-2">
          <Package className="w-4 h-4" />
          محدوده قیمت (تومان)
        </label>
        <div className="space-y-2">
          <Slider
            value={filters.priceRange}
            onValueChange={(value) => handleFilterChange('priceRange', value)}
            max={1000000000}
            step={1000000}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{new Intl.NumberFormat('fa-IR').format(filters.priceRange[0])}</span>
            <span>{new Intl.NumberFormat('fa-IR').format(filters.priceRange[1])}</span>
          </div>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-2 flex items-center gap-2">
          <Zap className="w-4 h-4" />
          قدرت (وات)
        </label>
        <div className="space-y-2">
          <Slider
            value={filters.powerRange}
            onValueChange={(value) => handleFilterChange('powerRange', value)}
            max={10000}
            step={10}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{filters.powerRange[0]} وات</span>
            <span>{filters.powerRange[1]} وات</span>
          </div>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-2 flex items-center gap-2">
          <Thermometer className="w-4 h-4" />
          دمای کارکرد (سلسیوس)
        </label>
        <div className="space-y-2">
          <Slider
            value={filters.temperatureRange}
            onValueChange={(value) => handleFilterChange('temperatureRange', value)}
            min={-50}
            max={100}
            step={1}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{filters.temperatureRange[0]}°C</span>
            <span>{filters.temperatureRange[1]}°C</span>
          </div>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-2 flex items-center gap-2">
          <Gauge className="w-4 h-4" />
          حداکثر سرعت (متر در دقیقه)
        </label>
        <div className="space-y-2">
          <Slider
            value={filters.speedRange}
            onValueChange={(value) => handleFilterChange('speedRange', value)}
            max={2000}
            step={10}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{filters.speedRange[0]} m/min</span>
            <span>{filters.speedRange[1]} m/min</span>
          </div>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-2 flex items-center gap-2">
          <Battery className="w-4 h-4" />
          حداکثر شتاب
        </label>
        <div className="space-y-2">
          <Slider
            value={filters.accelerationRange}
            onValueChange={(value) => handleFilterChange('accelerationRange', value)}
            max={100}
            step={0.1}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{filters.accelerationRange[0]}</span>
            <span>{filters.accelerationRange[1]}</span>
          </div>
        </div>
      </div>

      <Separator />

      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          مواد قابل پردازش
        </label>
        <div className="space-y-2 max-h-40 overflow-y-auto">
          {getUniqueMaterials().map(material => (
            <div key={material} className="flex items-center space-x-2 space-x-reverse">
              <Checkbox
                id={`material-${material}`}
                checked={filters.materials.includes(material)}
                onCheckedChange={(checked) => handleArrayFilterChange('materials', material, checked as boolean)}
              />
              <label htmlFor={`material-${material}`} className="text-sm">
                {material}
              </label>
            </div>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          کاربردها
        </label>
        <div className="space-y-2 max-h-40 overflow-y-auto">
          {getUniqueApplications().map(application => (
            <div key={application} className="flex items-center space-x-2 space-x-reverse">
              <Checkbox
                id={`app-${application}`}
                checked={filters.applications.includes(application)}
                onCheckedChange={(checked) => handleArrayFilterChange('applications', application, checked as boolean)}
              />
              <label htmlFor={`app-${application}`} className="text-sm">
                {application}
              </label>
            </div>
          ))}
        </div>
      </div>

      <Separator />

      <div className="space-y-3">
        <div className="flex items-center space-x-2 space-x-reverse">
          <Checkbox
            id="inStock"
            checked={filters.inStock}
            onCheckedChange={(checked) => handleFilterChange('inStock', checked)}
          />
          <label htmlFor="inStock" className="text-sm font-medium">
            فقط موجود در انبار
          </label>
        </div>

        <div className="flex items-center space-x-2 space-x-reverse">
          <Checkbox
            id="hasDiscount"
            checked={filters.hasDiscount}
            onCheckedChange={(checked) => handleFilterChange('hasDiscount', checked)}
          />
          <label htmlFor="hasDiscount" className="text-sm font-medium">
            فقط محصولات تخفیف‌دار
          </label>
        </div>
      </div>

      {getActiveFiltersCount() > 0 && (
        <Button variant="outline" onClick={clearAllFilters} className="w-full">
          <X className="w-4 h-4 ml-2" />
          پاک کردن همه فیلترها ({getActiveFiltersCount()})
        </Button>
      )}
    </div>
  );

  // State for image cycling
  const [deviceImageIndexes, setDeviceImageIndexes] = useState<Record<number, number>>({});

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
          لیست محصولات
          </h1>
        
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Filters */}
          <div className="lg:col-span-1">
            {/* Mobile Filter Toggle */}
            <div className="lg:hidden mb-4">
              <Button
                variant="outline"
                onClick={() => setShowFilters(!showFilters)}
                className="w-full"
              >
                <SlidersHorizontal className="h-4 w-4 ml-2" />
                فیلترها
                {getActiveFiltersCount() > 0 && (
                  <Badge variant="secondary" className="mr-2">
                    {getActiveFiltersCount()}
                  </Badge>
                )}
              </Button>
            </div>

            {/* Filters Panel */}
            <div className={`space-y-6 ${showFilters ? 'block' : 'hidden lg:block'}`}>
              {/* Search */}
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Search className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium text-sm">جستجو</span>
                    {searchLoading && (
                      <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />
                    )}
                  </div>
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
                  {searchInput && searchInput !== debouncedSearchTerm && (
                    <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                      <Loader2 className="h-3 w-3 animate-spin" />
                      در حال جستجو...
                    </p>
                  )}
                </CardContent>
              </Card>

              {/* Device Type Tree Selector */}
              <DeviceTypeTreeSelector
                selectedTypeId={selectedDeviceType}
                onTypeSelect={handleDeviceTypeChange}
              />

              {/* Type Filter */}
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Tag className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium text-sm">نوع محصول</span>
                  </div>
              <Select value={selectedType} onValueChange={handleTypeChange}>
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
                          {searchInput && <Badge variant="secondary">جستجو: {searchInput}</Badge>}
                          {selectedType !== 'all' && <Badge variant="secondary">نوع: {selectedType}</Badge>}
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
                <motion.div
                  key={device.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.2 }}
                >
                  {viewMode === 'grid' ? (
                    <Link href={`/products/${device.slug || device.id}`} className="block">
                      <Card className="group overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1 cursor-pointer">
                        <SwipeGallery device={device} />
                      <CardContent className="p-4">
                        <div className="mb-2 flex items-start justify-between">
                          <h3 className="font-semibold text-foreground line-clamp-2">
                            {device.name}
                          </h3>
                          {device.deviceType && (
                            <Badge variant="outline" className="ml-2 shrink-0">
                              {device.deviceType.name}
                            </Badge>
                          )}
                        </div>
                        
                        {device.type && (
                          <p className="text-sm text-muted-foreground mb-2">
                            {device.type}
                          </p>
                        )}

                        {device.description && (
                          <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                            {device.description.replace(/<[^>]*>/g, '')}
                          </p>
                        )}

                        <div className="space-y-2 mb-4">
                          {getPowerRange(device.models) && (
                            <div className="flex items-center text-sm text-muted-foreground">
                              <Zap className="h-4 w-4 ml-1" />
                              <span>{getPowerRange(device.models)}</span>
                            </div>
                          )}
                          
                          {getPriceRange(device.models) && (
                            <div className="text-sm font-medium text-green-600 dark:text-green-400">
                              {getPriceRange(device.models)}
                            </div>
                          )}
                          
                          <div className="flex items-center text-sm text-muted-foreground">
                            <Settings className="h-4 w-4 ml-1" />
                            <span>{device._count.models} مدل</span>
                            {device._count.deviceGallery > 0 && (
                              <>
                                <span className="mx-2 text-muted-foreground/50">|</span>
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

                          <Button 
                            className="w-full"
                            onClick={(e) => e.stopPropagation()}
                          >
                            مشاهده جزئیات
                            <ArrowUpDown className="h-4 w-4 mr-2" />
                          </Button>
                      </CardContent>
                    </Card>
                    </Link>
                  ) : (
                    <Link href={`/products/${device.slug || device.id}`} className="block">
                      <Card className="group overflow-hidden transition-all duration-300 hover:shadow-lg cursor-pointer">
                      <div className="flex">
                          <div 
                            className="w-48 shrink-0 overflow-hidden bg-muted relative"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleImageClick(device);
                            }}
                          >
                          <Image
                              src={getCurrentDeviceImage(device)}
                            alt={device.name}
                            width={200}
                            height={200}
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                            {getDeviceImages(device).length > 1 && (
                              <div className="absolute top-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded">
                                {(deviceImageIndexes[device.id] || 0) + 1} / {getDeviceImages(device).length}
                              </div>
                            )}
                            {getDeviceImages(device).length > 1 && (
                              <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity bg-black/20">
                                <div className="bg-white/90 dark:bg-black/90 text-foreground text-xs px-2 py-1 rounded">
                                  کلیک برای تصویر بعدی
                                </div>
                              </div>
                            )}
                        </div>
                        <CardContent className="flex-1 p-6">
                          <div className="mb-2 flex items-start justify-between">
                            <h3 className="text-xl font-semibold text-foreground">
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
                            <p className="text-muted-foreground mb-2">
                              {device.type}
                            </p>
                          )}

                          {device.description && (
                            <p className="text-muted-foreground line-clamp-3 mb-4">
                              {device.description.replace(/<[^>]*>/g, '')}
                            </p>
                          )}

                          <div className="grid grid-cols-2 gap-4 mb-4">
                            {getPowerRange(device.models) && (
                              <div className="flex items-center text-sm text-muted-foreground">
                                <Zap className="h-4 w-4 ml-2" />
                                <span>قدرت: {getPowerRange(device.models)}</span>
                              </div>
                            )}
                            
                            <div className="flex items-center text-sm text-muted-foreground">
                              <Settings className="h-4 w-4 ml-2" />
                              <span>{device._count.models} مدل موجود</span>
                            </div>
                            
                            {device._count.deviceGallery > 0 && (
                              <div className="flex items-center text-sm text-muted-foreground">
                                <Eye className="h-4 w-4 ml-2" />
                                <span>{device._count.deviceGallery} تصویر</span>
                              </div>
                            )}

                            {getPriceRange(device.models) && (
                              <div className="text-sm font-medium text-green-600 dark:text-green-400">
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

                            <Button 
                              onClick={(e) => e.stopPropagation()}
                          >
                              مشاهده جزئیات
                              <ArrowUpDown className="h-4 w-4 mr-2" />
                            </Button>
                        </CardContent>
                      </div>
                    </Card>
                    </Link>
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