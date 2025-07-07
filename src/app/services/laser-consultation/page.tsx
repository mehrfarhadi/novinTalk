"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Search, 
  Filter, 
  Zap,
  Thermometer,
  Droplets,
  Gauge,
  Battery,
  Cpu,
  Settings,
  Package,
  SlidersHorizontal,
  Tag,
  Loader2,
  Eye,
  ChevronRight,
  ChevronLeft,
  X,
  CheckCircle,
  AlertCircle,
  Calculator,
  Target,
  Layers,
  Scissors,
  Wind,
  Snowflake,
  Flame,
  Activity,
  Grid,
  List
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DeviceTypeTreeSelector } from "@/components/device-type-tree-selector";
import { ProductCard } from "@/components/product-card";
import { SearchParamsWrapper } from "@/app/_components/SearchParamsWrapper";
import Link from "next/link";
import Image from "next/image";
import Head from "next/head";
import { useRouter, useSearchParams } from "next/navigation";

// Helper function to parse Prisma Decimal objects
const parseDecimalPrice = (decimalObj: any): number | null => {
  if (!decimalObj) {
    return null;
  }
  
  // If it's already a number
  if (typeof decimalObj === 'number') {
    return decimalObj;
  }
  
  // If it's a string, try to parse it
  if (typeof decimalObj === 'string') {
    const numPrice = parseFloat(decimalObj);
    return isNaN(numPrice) ? null : numPrice;
  }
  
  // If it's a Prisma Decimal object
  if (decimalObj && typeof decimalObj === 'object') {
    // Handle serialized Decimal object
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
    
    // Handle other object formats
    if (decimalObj.toString && typeof decimalObj.toString === 'function') {
      const strValue = decimalObj.toString();
      const numPrice = parseFloat(strValue);
      return isNaN(numPrice) ? null : numPrice;
    }
  }
  
  return null;
};

// Types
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
  isSparepart: boolean;
  deviceType: {
    id: number;
    name: string;
    description: string | null;
  } | null;
  models: DeviceModel[];
  deviceGallery: {
    id: number;
    imageAddress: string;
    altText: string | null;
  }[];
  tags: {
    tag: {
      id: number;
      name: string;
    };
  }[];
  _count: {
    models: number;
    deviceGallery: number;
  };
}

interface DeviceModel {
  id: number;
  modelName: string;
  powerWatt: number | null;
  sourceType: string | null;
  price: string | number | { s: number; e: number; d: number[] } | null;
  workTemperatureMin: number | null;
  workTemperatureMax: number | null;
  humidityMin: number | null;
  humidityMax: number | null;
  laserWavelength: string | null;
  coolingType: string | null;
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
  } | null;
  applications: Array<{
    id: number;
    application: string;
  }>;
  coolingSystems: Array<{
    id: number;
    type: string;
    coolingTemperatureMin: number | null;
    coolingTemperatureMax: number | null;
  }>;
  consumableGases: Array<{
    id: number;
    gasType: string;
  }>;
}

interface ConsultationFilters {
  search: string;
  deviceType: string;
  type: string;
  powerRange: [number, number];
  workTemperatureRange: [number, number];
  humidityRange: [number, number];
  speedRange: [number, number];
  accelerationRange: [number, number];
  materialName: string;
  thicknessRange: [number, number];
  applications: string[];
  priceRange: [number, number];
  sourceTypes: string[];
  coolingTypes: string[];
  laserWavelengths: string[];
  gasTypes: string[];
  inStock: boolean;
  hasDiscount: boolean;
}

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

interface DualRangeSliderProps {
  min: number;
  max: number;
  step?: number;
  value: [number, number];
  onValueChange: (value: [number, number]) => void;
  className?: string;
}

const DualRangeSlider: React.FC<DualRangeSliderProps> = ({
  min,
  max,
  step = 1,
  value,
  onValueChange,
  className = ""
}) => {
  const [isDragging, setIsDragging] = useState<'min' | 'max' | null>(null);
  
  const getPercentage = (val: number) => ((val - min) / (max - min)) * 100;
  
  const handleMouseDown = (type: 'min' | 'max') => (e: React.MouseEvent) => {
    setIsDragging(type);
    e.preventDefault();
  };
  
  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging) return;
    
    const rect = (e.target as HTMLElement).closest('.slider-track')?.getBoundingClientRect();
    if (!rect) return;
    
    const percentage = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const newValue = min + (percentage / 100) * (max - min);
    const steppedValue = Math.round(newValue / step) * step;
    
    if (isDragging === 'min') {
      onValueChange([Math.min(steppedValue, value[1]), value[1]]);
    } else {
      onValueChange([value[0], Math.max(steppedValue, value[0])]);
    }
  };
  
  const handleMouseUp = () => {
    setIsDragging(null);
  };
  
  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, value, min, max, step]);

  return (
    <div className={`relative ${className}`} dir="ltr">
      <div className="slider-track relative h-2 bg-gray-200 rounded-full cursor-pointer">
        {/* Active range */}
        <div
          className="absolute h-2 bg-blue-500 rounded-full"
          style={{
            left: `${getPercentage(value[0])}%`,
            width: `${getPercentage(value[1]) - getPercentage(value[0])}%`
          }}
        />
        
        {/* Min thumb */}
        <div
          className="absolute w-5 h-5 bg-white border-2 border-blue-500 rounded-full cursor-grab active:cursor-grabbing transform -translate-y-1.5 hover:scale-110 transition-transform"
          style={{ left: `${getPercentage(value[0])}%`, transform: 'translateX(-50%) translateY(-6px)' }}
          onMouseDown={handleMouseDown('min')}
        />
        
        {/* Max thumb */}
        <div
          className="absolute w-5 h-5 bg-white border-2 border-blue-500 rounded-full cursor-grab active:cursor-grabbing transform -translate-y-1.5 hover:scale-110 transition-transform"
          style={{ left: `${getPercentage(value[1])}%`, transform: 'translateX(-50%) translateY(-6px)' }}
          onMouseDown={handleMouseDown('max')}
        />
      </div>
    </div>
  );
};

function LaserConsultationPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalDevices, setTotalDevices] = useState(0);
  
  // Initialize filters from URL parameters
  const initializeFiltersFromURL = () => {
    return {
      search: searchParams.get('search') || "",
      deviceType: searchParams.get('deviceType') || "all",
      type: searchParams.get('type') || "all",
      powerRange: [
        parseInt(searchParams.get('minPower') || '0'),
        parseInt(searchParams.get('maxPower') || '10000')
      ] as [number, number],
      workTemperatureRange: [
        parseInt(searchParams.get('minTemp') || '-50'),
        parseInt(searchParams.get('maxTemp') || '100')
      ] as [number, number],
      humidityRange: [
        parseInt(searchParams.get('minHumidity') || '0'),
        parseInt(searchParams.get('maxHumidity') || '100')
      ] as [number, number],
      speedRange: [
        parseInt(searchParams.get('minSpeed') || '0'),
        parseInt(searchParams.get('maxSpeed') || '2000')
      ] as [number, number],
      accelerationRange: [
        parseInt(searchParams.get('minAcceleration') || '0'),
        parseInt(searchParams.get('maxAcceleration') || '100')
      ] as [number, number],
      materialName: searchParams.get('materialName') || "all",
      thicknessRange: [
        parseInt(searchParams.get('minThickness') || '0'),
        parseInt(searchParams.get('maxThickness') || '100')
      ] as [number, number],
      applications: searchParams.get('applications')?.split(',').filter(Boolean) || [],
      priceRange: [
        parseInt(searchParams.get('minPrice') || '0'),
        parseInt(searchParams.get('maxPrice') || '1000000000')
      ] as [number, number],
      sourceTypes: searchParams.get('sourceTypes')?.split(',').filter(Boolean) || [],
      coolingTypes: searchParams.get('coolingTypes')?.split(',').filter(Boolean) || [],
      laserWavelengths: searchParams.get('laserWavelengths')?.split(',').filter(Boolean) || [],
      gasTypes: searchParams.get('gasTypes')?.split(',').filter(Boolean) || [],
      inStock: searchParams.get('inStock') === 'true',
      hasDiscount: searchParams.get('hasDiscount') === 'true'
    };
  };

  const [filters, setFilters] = useState<ConsultationFilters>(initializeFiltersFromURL());

  const debouncedSearch = useDebounce(filters.search, 500);

  // Update URL when filters change
  const updateURL = useCallback((newFilters: ConsultationFilters) => {
    const params = new URLSearchParams();
    
    if (newFilters.search) params.set('search', newFilters.search);
    if (newFilters.deviceType !== 'all') params.set('deviceType', newFilters.deviceType);
    if (newFilters.type !== 'all') params.set('type', newFilters.type);
    if (newFilters.powerRange[0] > 0) params.set('minPower', newFilters.powerRange[0].toString());
    if (newFilters.powerRange[1] < 10000) params.set('maxPower', newFilters.powerRange[1].toString());
    if (newFilters.workTemperatureRange[0] > -50) params.set('minTemp', newFilters.workTemperatureRange[0].toString());
    if (newFilters.workTemperatureRange[1] < 100) params.set('maxTemp', newFilters.workTemperatureRange[1].toString());
    if (newFilters.humidityRange[0] > 0) params.set('minHumidity', newFilters.humidityRange[0].toString());
    if (newFilters.humidityRange[1] < 100) params.set('maxHumidity', newFilters.humidityRange[1].toString());
    if (newFilters.speedRange[0] > 0) params.set('minSpeed', newFilters.speedRange[0].toString());
    if (newFilters.speedRange[1] < 2000) params.set('maxSpeed', newFilters.speedRange[1].toString());
    if (newFilters.accelerationRange[0] > 0) params.set('minAcceleration', newFilters.accelerationRange[0].toString());
    if (newFilters.accelerationRange[1] < 100) params.set('maxAcceleration', newFilters.accelerationRange[1].toString());
    if (newFilters.materialName && newFilters.materialName !== 'all') params.set('materialName', newFilters.materialName);
    if (newFilters.thicknessRange[0] > 0) params.set('minThickness', newFilters.thicknessRange[0].toString());
    if (newFilters.thicknessRange[1] < 100) params.set('maxThickness', newFilters.thicknessRange[1].toString());
    if (newFilters.applications.length > 0) params.set('applications', newFilters.applications.join(','));
    if (newFilters.priceRange[0] > 0) params.set('minPrice', newFilters.priceRange[0].toString());
    if (newFilters.priceRange[1] < 1000000000) params.set('maxPrice', newFilters.priceRange[1].toString());
    if (newFilters.sourceTypes.length > 0) params.set('sourceTypes', newFilters.sourceTypes.join(','));
    if (newFilters.coolingTypes.length > 0) params.set('coolingTypes', newFilters.coolingTypes.join(','));
    if (newFilters.laserWavelengths.length > 0) params.set('laserWavelengths', newFilters.laserWavelengths.join(','));
    if (newFilters.gasTypes.length > 0) params.set('gasTypes', newFilters.gasTypes.join(','));
    if (newFilters.inStock) params.set('inStock', 'true');
    if (newFilters.hasDiscount) params.set('hasDiscount', 'true');
    if (currentPage > 1) params.set('page', currentPage.toString());

    const newURL = params.toString() ? `?${params.toString()}` : '/services/laser-consultation';
    router.push(newURL, { scroll: false });
  }, [router, currentPage]);

  useEffect(() => {
    const page = parseInt(searchParams.get('page') || '1');
    setCurrentPage(page);
  }, [searchParams]);

  useEffect(() => {
    fetchDevices();
  }, [debouncedSearch, filters, currentPage]);

  useEffect(() => {
    updateURL(filters);
  }, [filters, updateURL]);

  const fetchDevices = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        page: currentPage.toString(),
        limit: "12",
        search: debouncedSearch,
        deviceType: filters.deviceType !== "all" ? filters.deviceType : "",
        type: filters.type !== "all" ? filters.type : "",
        minPower: filters.powerRange[0].toString(),
        maxPower: filters.powerRange[1].toString(),
        minTemp: filters.workTemperatureRange[0].toString(),
        maxTemp: filters.workTemperatureRange[1].toString(),
        minHumidity: filters.humidityRange[0].toString(),
        maxHumidity: filters.humidityRange[1].toString(),
        minSpeed: filters.speedRange[0].toString(),
        maxSpeed: filters.speedRange[1].toString(),
        minAcceleration: filters.accelerationRange[0].toString(),
        maxAcceleration: filters.accelerationRange[1].toString(),
        materialName: filters.materialName !== "all" ? filters.materialName : "",
        minThickness: filters.thicknessRange[0].toString(),
        maxThickness: filters.thicknessRange[1].toString(),
        minPrice: filters.priceRange[0].toString(),
        maxPrice: filters.priceRange[1].toString(),
        applications: filters.applications.join(","),
        sourceTypes: filters.sourceTypes.join(","),
        coolingTypes: filters.coolingTypes.join(","),
        laserWavelengths: filters.laserWavelengths.join(","),
        gasTypes: filters.gasTypes.join(","),
        inStock: filters.inStock.toString(),
        hasDiscount: filters.hasDiscount.toString()
      });

      const response = await fetch(`/api/devices/consultation?${queryParams}`);
      const data = await response.json();
      
      if (data.success) {
        // Ensure isSparepart field is always present with a default value
        const devicesWithDefaults = data.devices.map((device: any) => ({
          ...device,
          isSparepart: device.isSparepart ?? false
        }));
        setDevices(devicesWithDefaults);
        setTotalPages(data.pagination.pages);
        setTotalDevices(data.pagination.total);
      }
    } catch (error) {
      console.error('Error fetching devices:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key: keyof ConsultationFilters, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  const handleArrayFilterChange = (key: keyof ConsultationFilters, value: string, checked: boolean) => {
    setFilters(prev => ({
      ...prev,
      [key]: checked 
        ? [...(prev[key] as string[]), value]
        : (prev[key] as string[]).filter(item => item !== value)
    }));
    setCurrentPage(1);
  };

  const clearAllFilters = () => {
    const clearedFilters = {
      search: "",
      deviceType: "all",
      type: "all",
      powerRange: [0, 10000] as [number, number],
      workTemperatureRange: [-50, 100] as [number, number],
      humidityRange: [0, 100] as [number, number],
      speedRange: [0, 2000] as [number, number],
      accelerationRange: [0, 100] as [number, number],
      materialName: "all",
      thicknessRange: [0, 100] as [number, number],
      applications: [],
      priceRange: [0, 1000000000] as [number, number],
      sourceTypes: [],
      coolingTypes: [],
      laserWavelengths: [],
      gasTypes: [],
      inStock: false,
      hasDiscount: false
    };
    setFilters(clearedFilters);
    setCurrentPage(1);
    router.push('/services/laser-consultation', { scroll: false });
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    if (filters.search) count++;
    if (filters.deviceType !== "all") count++;
    if (filters.type !== "all") count++;
    if (filters.powerRange[0] > 0 || filters.powerRange[1] < 10000) count++;
    if (filters.workTemperatureRange[0] > -50 || filters.workTemperatureRange[1] < 100) count++;
    if (filters.humidityRange[0] > 0 || filters.humidityRange[1] < 100) count++;
    if (filters.speedRange[0] > 0 || filters.speedRange[1] < 2000) count++;
    if (filters.accelerationRange[0] > 0 || filters.accelerationRange[1] < 100) count++;
    if (filters.materialName && filters.materialName !== "all") count++;
    if (filters.thicknessRange[0] > 0 || filters.thicknessRange[1] < 100) count++;
    if (filters.applications.length > 0) count++;
    if (filters.priceRange[0] > 0 || filters.priceRange[1] < 1000000000) count++;
    if (filters.sourceTypes.length > 0) count++;
    if (filters.coolingTypes.length > 0) count++;
    if (filters.laserWavelengths.length > 0) count++;
    if (filters.gasTypes.length > 0) count++;
    if (filters.inStock) count++;
    if (filters.hasDiscount) count++;
    return count;
  };

  const getUniqueValues = (field: string) => {
    const values = new Set<string>();
    devices.forEach(device => {
      device.models.forEach(model => {
        if (field === 'sourceTypes' && model.sourceType) {
          values.add(model.sourceType);
        } else if (field === 'coolingTypes' && model.coolingType) {
          values.add(model.coolingType);
        } else if (field === 'laserWavelengths' && model.laserWavelength) {
          values.add(model.laserWavelength);
        } else if (field === 'gasTypes') {
          model.consumableGases.forEach(gas => values.add(gas.gasType));
        } else if (field === 'applications') {
          model.applications.forEach(app => values.add(app.application));
        } else if (field === 'materials') {
          model.materialCapabilities.forEach(cap => values.add(cap.material.materialName));
        }
      });
    });
    return Array.from(values).sort();
  };

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Service",
    "name": "مشاوره خرید دستگاه لیزر",
    "description": "مشاوره تخصصی و انتخاب بهترین دستگاه لیزر برای کسب و کار شما. مقایسه قیمت، مشخصات فنی و کاربردهای مختلف دستگاه‌های لیزر",
    "provider": {
      "@type": "Organization",
      "name": "نوین تاک",
      "url": "https://novintalk.com"
    },
    "serviceType": "مشاوره فنی",
    "areaServed": "ایران",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "IRR",
      "description": "مشاوره رایگان خرید دستگاه لیزر"
    }
  };

  return (
    <>
      <Head>
        <title>مشاوره خرید دستگاه لیزر | انتخاب بهترین دستگاه لیزر | نوین تاک</title>
        <meta name="description" content="مشاوره تخصصی خرید دستگاه لیزر با بهترین قیمت. مقایسه مشخصات فنی، کاربردها و قیمت دستگاه‌های لیزر برش، حکاکی و جوشکاری. مشاوره رایگان" />
        <meta name="keywords" content="مشاوره خرید دستگاه لیزر, قیمت دستگاه لیزر, دستگاه لیزر برش, دستگاه لیزر حکاکی, مقایسه دستگاه لیزر, خرید دستگاه لیزر" />
        <meta property="og:title" content="مشاوره خرید دستگاه لیزر | انتخاب بهترین دستگاه لیزر" />
        <meta property="og:description" content="مشاوره تخصصی و انتخاب بهترین دستگاه لیزر برای کسب و کار شما با بهترین قیمت" />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://novintalk.com/services/laser-consultation" />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="https://novintalk.com/services/laser-consultation" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50" dir="rtl">
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="text-center mb-8">
            <motion.h1 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl font-bold text-slate-900 mb-4"
            >
              مشاوره خرید دستگاه لیزر
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-xl text-slate-600 max-w-3xl mx-auto"
            >
              بهترین دستگاه لیزر را برای نیازهای خود پیدا کنید. مقایسه قیمت، مشخصات فنی و کاربردهای مختلف
            </motion.p>
          </div>

          {/* Advanced Filters */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-8"
            dir="rtl"
          >
            <Card className="border-2 border-blue-200 shadow-lg">
              <CardHeader className="pb-4 text-right" dir="rtl">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center text-xl">
                    <Filter className="h-6 w-6 ml-2" />
                    فیلترهای پیشرفته
                  </CardTitle>
                  <div className="flex items-center gap-4">
                    {getActiveFiltersCount() > 0 && (
                      <Badge variant="secondary" className="text-sm">
                        {getActiveFiltersCount()} فیلتر فعال
                      </Badge>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={clearAllFilters}
                      className="text-red-600 hover:text-red-700"
                    >
                      <X className="h-4 w-4 ml-2" />
                      پاک کردن همه
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="text-right" dir="rtl">
                <Tabs defaultValue="category" className="w-full" dir="rtl">
                  <TabsList className="grid w-full grid-cols-3 text-right">
                    <TabsTrigger value="category" className="text-right">دسته‌بندی و کاربرد</TabsTrigger>
                    <TabsTrigger value="specs" className="text-right">مشخصات فنی</TabsTrigger>
                    <TabsTrigger value="material" className="text-right">مواد و قیمت</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="category" className="space-y-6 mt-6 text-right" dir="rtl">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {/* Search */}
                      <div className="space-y-2 text-right">
                        <label className="text-sm font-medium text-slate-700 block text-right">جستجو</label>
                        <div className="relative">
                          <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                          <Input
                            placeholder="نام دستگاه، برند یا مدل..."
                            value={filters.search}
                            onChange={(e) => handleFilterChange('search', e.target.value)}
                            className="pr-10 h-12 text-lg text-right"
                            dir="rtl"
                          />
                        </div>
                      </div>

                      {/* Device Type */}
                      <div className="space-y-2 text-right">
                        <label className="text-sm font-medium text-slate-700 block text-right">نوع دستگاه</label>
                        <div dir="rtl">
                          <DeviceTypeTreeSelector
                            selectedTypeId={filters.deviceType}
                            onTypeSelect={(value: string) => handleFilterChange('deviceType', value)}
                          />
                        </div>
                      </div>

                      {/* Applications */}
                      <div className="space-y-2 text-right">
                        <label className="text-sm font-medium text-slate-700 block text-right">کاربردها</label>
                        <div className="max-h-32 overflow-y-auto space-y-2 border rounded-md p-2 text-right" dir="rtl">
                          {getUniqueValues('applications').map((app) => (
                            <div key={app} className="flex items-center justify-start gap-2">
                              <Checkbox
                                id={`app-${app}`}
                                checked={filters.applications.includes(app)}
                                onCheckedChange={(checked) => 
                                  handleArrayFilterChange('applications', app, checked as boolean)
                                }
                              />
                              <label htmlFor={`app-${app}`} className="text-sm text-right cursor-pointer">{app}</label>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="specs" className="space-y-6 mt-6 text-right" dir="rtl">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Power Range */}
                      <div className="space-y-3 text-right">
                        <label className="text-sm font-medium text-slate-700 block text-right">قدرت (وات)</label>
                        <DualRangeSlider
                          min={0}
                          max={10000}
                          step={100}
                          value={filters.powerRange}
                          onValueChange={(value) => handleFilterChange('powerRange', value)}
                        />
                        <div className="flex justify-between text-sm text-slate-600">
                          <span>{filters.powerRange[1]} وات</span>
                          <span>{filters.powerRange[0]} وات</span>
                        </div>
                      </div>

                      {/* Temperature Range */}
                      <div className="space-y-3 text-right">
                        <label className="text-sm font-medium text-slate-700 block text-right">دمای کاری (°C)</label>
                        <DualRangeSlider
                          min={-50}
                          max={100}
                          step={5}
                          value={filters.workTemperatureRange}
                          onValueChange={(value) => handleFilterChange('workTemperatureRange', value)}
                        />
                        <div className="flex justify-between text-sm text-slate-600">
                          <span>{filters.workTemperatureRange[1]}°C</span>
                          <span>{filters.workTemperatureRange[0]}°C</span>
                        </div>
                      </div>

                      {/* Humidity Range */}
                      <div className="space-y-3 text-right">
                        <label className="text-sm font-medium text-slate-700 block text-right">رطوبت (%)</label>
                        <DualRangeSlider
                          min={0}
                          max={100}
                          step={5}
                          value={filters.humidityRange}
                          onValueChange={(value) => handleFilterChange('humidityRange', value)}
                        />
                        <div className="flex justify-between text-sm text-slate-600">
                          <span>{filters.humidityRange[1]}%</span>
                          <span>{filters.humidityRange[0]}%</span>
                        </div>
                      </div>

                      {/* Speed Range */}
                      <div className="space-y-3 text-right">
                        <label className="text-sm font-medium text-slate-700 block text-right">سرعت (متر/دقیقه)</label>
                        <DualRangeSlider
                          min={0}
                          max={2000}
                          step={50}
                          value={filters.speedRange}
                          onValueChange={(value) => handleFilterChange('speedRange', value)}
                        />
                        <div className="flex justify-between text-sm text-slate-600">
                          <span>{filters.speedRange[1]} م/د</span>
                          <span>{filters.speedRange[0]} م/د</span>
                        </div>
                      </div>

                      {/* Acceleration Range */}
                      <div className="space-y-3 text-right">
                        <label className="text-sm font-medium text-slate-700 block text-right">شتاب</label>
                        <DualRangeSlider
                          min={0}
                          max={100}
                          step={1}
                          value={filters.accelerationRange}
                          onValueChange={(value) => handleFilterChange('accelerationRange', value)}
                        />
                        <div className="flex justify-between text-sm text-slate-600">
                          <span>{filters.accelerationRange[1]}</span>
                          <span>{filters.accelerationRange[0]}</span>
                        </div>
                      </div>

                      {/* Source Types */}
                      <div className="space-y-2 text-right">
                        <label className="text-sm font-medium text-slate-700 block text-right">نوع منبع لیزر</label>
                        <div className="max-h-32 overflow-y-auto space-y-2 border rounded-md p-2 text-right" dir="rtl">
                          {getUniqueValues('sourceTypes').map((source) => (
                            <div key={source} className="flex items-center justify-start gap-2">
                              <Checkbox
                                id={`source-${source}`}
                                checked={filters.sourceTypes.includes(source)}
                                onCheckedChange={(checked) => 
                                  handleArrayFilterChange('sourceTypes', source, checked as boolean)
                                }
                              />
                              <label htmlFor={`source-${source}`} className="text-sm text-right cursor-pointer">{source}</label>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="material" className="space-y-6 mt-6 text-right" dir="rtl">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Material Name */}
                      <div className="space-y-2 text-right">
                        <label className="text-sm font-medium text-slate-700 block text-right">نوع ماده</label>
                        <div dir="rtl">
                          <Select value={filters.materialName} onValueChange={(value) => handleFilterChange('materialName', value)}>
                            <SelectTrigger className="text-right" dir="rtl">
                              <SelectValue placeholder="انتخاب ماده" />
                            </SelectTrigger>
                            <SelectContent dir="rtl">
                              <SelectItem value="all">همه مواد</SelectItem>
                              {getUniqueValues('materials').map((material) => (
                                <SelectItem key={material} value={material}>
                                  {material}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        {filters.materialName && filters.materialName !== 'all' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleFilterChange('materialName', 'all')}
                            className="text-red-600 hover:text-red-700"
                          >
                            <X className="h-4 w-4 ml-1" />
                            حذف انتخاب
                          </Button>
                        )}
                      </div>

                      {/* Thickness Range */}
                      <div className="space-y-3 text-right">
                        <label className="text-sm font-medium text-slate-700 block text-right">ضخامت (میلی‌متر)</label>
                        <DualRangeSlider
                          min={0}
                          max={100}
                          step={1}
                          value={filters.thicknessRange}
                          onValueChange={(value) => handleFilterChange('thicknessRange', value)}
                        />
                        <div className="flex justify-between text-sm text-slate-600">
                          <span>{filters.thicknessRange[1]} میلی‌متر</span>
                          <span>{filters.thicknessRange[0]} میلی‌متر</span>
                        </div>
                      </div>

                      {/* Price Range */}
                      <div className="space-y-3 text-right">
                        <label className="text-sm font-medium text-slate-700 block text-right">قیمت (تومان)</label>
                        <DualRangeSlider
                          min={0}
                          max={1000000000}
                          step={1000000}
                          value={filters.priceRange}
                          onValueChange={(value) => handleFilterChange('priceRange', value)}
                        />
                        <div className="flex justify-between text-sm text-slate-600">
                          <span>{new Intl.NumberFormat('fa-IR').format(filters.priceRange[1])}</span>
                          <span>{new Intl.NumberFormat('fa-IR').format(filters.priceRange[0])}</span>
                        </div>
                      </div>

                      {/* Additional Options */}
                      <div className="space-y-3 text-right">
                        <label className="text-sm font-medium text-slate-700 block text-right">گزینه‌های اضافی</label>
                        <div className="space-y-2 text-right" dir="rtl">
                          <div className="flex items-center justify-start gap-2">
                            <Checkbox
                              id="inStock"
                              checked={filters.inStock}
                              onCheckedChange={(checked) => handleFilterChange('inStock', checked)}
                            />
                            <label htmlFor="inStock" className="text-sm text-right cursor-pointer">فقط موجود در انبار</label>
                          </div>
                          <div className="flex items-center justify-start gap-2">
                            <Checkbox
                              id="hasDiscount"
                              checked={filters.hasDiscount}
                              onCheckedChange={(checked) => handleFilterChange('hasDiscount', checked)}
                            />
                            <label htmlFor="hasDiscount" className="text-sm text-right cursor-pointer">دارای تخفیف</label>
                          </div>
                        </div>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </motion.div>

          {/* Results Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <h2 className="text-2xl font-semibold text-slate-900">
                نتایج جستجو
              </h2>
              <Badge variant="outline" className="text-lg px-3 py-1">
                {totalDevices} دستگاه یافت شد
              </Badge>
            </div>
            <div className="flex items-center gap-2">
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

          {/* Results */}
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center justify-center py-20"
              >
                <div className="text-center">
                  <Loader2 className="h-12 w-12 animate-spin text-blue-500 mx-auto mb-4" />
                  <p className="text-slate-600">در حال جستجو...</p>
                </div>
              </motion.div>
            ) : devices.length > 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className={viewMode === 'grid' 
                  ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                  : "space-y-6"
                }
              >
                {devices.map((device) => (
                  <ProductCard
                    key={device.id}
                    device={device}
                    viewMode={viewMode}
                  />
                ))}
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-20"
              >
                <Package className="mx-auto h-16 w-16 text-slate-400 mb-4" />
                <h3 className="text-xl font-medium text-slate-900 mb-2">
                  دستگاهی یافت نشد
                </h3>
                <p className="text-slate-600 mb-6">
                  با تنظیم مجدد فیلترها یا تغییر کلمات کلیدی دوباره جستجو کنید
                </p>
                <Button onClick={clearAllFilters} variant="outline">
                  پاک کردن همه فیلترها
                </Button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Pagination */}
          {totalPages > 1 && !loading && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-12 flex items-center justify-center space-x-2 space-x-reverse"
            >
              <Button
                variant="outline"
                onClick={() => setCurrentPage(currentPage - 1)}
                disabled={currentPage === 1}
              >
                <ChevronRight className="h-4 w-4" />
                قبلی
              </Button>
              
              <div className="flex items-center space-x-1 space-x-reverse">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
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
                onClick={() => setCurrentPage(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                بعدی
                <ChevronLeft className="h-4 w-4" />
              </Button>
            </motion.div>
          )}
        </div>
      </div>
    </>
  );
}

export default function LaserConsultationPage() {
  return (
    <SearchParamsWrapper>
      <LaserConsultationPageContent />
    </SearchParamsWrapper>
  );
} 