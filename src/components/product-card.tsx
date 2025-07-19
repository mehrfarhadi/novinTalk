"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { 
  Zap,
  Settings,
  Eye,
  ArrowUpDown,
  Tag
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import Image from "next/image";

interface DeviceType {
  id: number;
  name: string;
  description?: string | null;
  image?: string | null;
  parentId?: number | null;
  createdAt?: string;
  updatedAt?: string;
  devices?: any[];
  parent?: DeviceType;
  children?: DeviceType[];
  _count?: {
    devices: number;
    children: number;
  };
}

interface DeviceModel {
  id: number;
  deviceId?: number;
  modelName: string;
  powerWatt?: number | null;
  sourceType?: string | null;
  price?: string | number | { s: number; e: number; d: number[] } | null;
  workTemperatureMin?: number | null;
  workTemperatureMax?: number | null;
  humidityMin?: number | null;
  humidityMax?: number | null;
  laserWavelength?: string | null;
  coolingType?: string | null;
  additionalSpecs?: string | null;
  createdAt?: string;
  updatedAt?: string;
  device?: any;
  materialCapabilities?: any[];
  applications?: any[];
  lensHeads?: any[];
  coolingSystems?: any[];
  consumableGases?: any[];
  performance?: any;
}

interface Device {
  id: number;
  name: string;
  slug?: string | null;
  type: string;
  description?: string | null;
  weight?: number | null;
  length?: number | null;
  width?: number | null;
  height?: number | null;
  voltage?: string | null;
  image?: string | null;
  categoryId?: number | null;
  galleryId?: number | null;
  deviceTypeId?: number | null;
  isSparepart?: boolean;
  price?: number | null;
  createdAt?: string;
  updatedAt?: string;
  category?: any;
  gallery?: any;
  deviceType?: DeviceType | null;
  models?: DeviceModel[];
  deviceGallery?: {
    id: number;
    mediaUrl: string;
    altText?: string | null;
  }[];
  tags?: {
    tag: {
      id: number;
      name: string;
    };
  }[];
  _count?: {
    models: number;
    deviceGallery: number;
  };
}

interface ProductCardProps {
  device: Device;
  viewMode?: 'grid' | 'list';
}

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
      try {
        const strValue = decimalObj.toString();
        const numPrice = parseFloat(strValue);
        return isNaN(numPrice) ? null : numPrice;
      } catch (error) {
        console.error('Error parsing decimal toString:', error, decimalObj);
        return null;
      }
    }
  }
  
  return null;
};

export function ProductCard({ device, viewMode = 'grid' }: ProductCardProps) {
  const [deviceImageIndexes, setDeviceImageIndexes] = useState<Record<number, number>>({});

  // Helper function to process image URLs
  const processImageUrl = (url: string | null): string => {
    if (!url) return '/placeholder-device.jpg';
    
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

  const getDeviceImages = (device: Device) => {
    const images = [];
    if (device.image) {
      images.push(processImageUrl(device.image));
    }
    if (device.deviceGallery && device.deviceGallery.length > 0) {
      device.deviceGallery.forEach(gallery => {
        if (gallery.mediaUrl && gallery.mediaUrl !== device.image) {
          images.push(processImageUrl(gallery.mediaUrl));
        }
      });
    }
    return images.length > 0 ? images : ['/placeholder-device.jpg'];
  };

  const getCurrentDeviceImage = (device: Device): string => {
    const images = getDeviceImages(device);
    const currentIndex = deviceImageIndexes[device.id] || 0;
    return images[currentIndex] || '/placeholder-device.jpg';
  };

  const handleImageClick = (device: Device) => {
    const images = getDeviceImages(device);
    if (images.length > 1) {
      const currentIndex = deviceImageIndexes[device.id] || 0;
      const nextIndex = (currentIndex + 1) % images.length;
      setDeviceImageIndexes(prev => ({
        ...prev,
        [device.id]: nextIndex
      }));
    }
  };

  const getPowerRange = (models: DeviceModel[]) => {
    if (!models || models.length === 0) return null;
    
    const powers = models
      .map(model => model.powerWatt)
      .filter(power => power !== null && power !== undefined && isFinite(power)) as number[];
    
    if (powers.length === 0) return null;
    
    const min = Math.min(...powers);
    const max = Math.max(...powers);
    
    if (min === max) {
      return `${min} وات`;
    }
    return `${min} - ${max} وات`;
  };

  const getPriceRange = (models: DeviceModel[]) => {
    if (!models || models.length === 0) return null;
    
    const prices: number[] = [];
    
    models.forEach(model => {
      if (model.price) {
        try {
          const price = parseDecimalPrice(model.price);
          if (price && price > 0 && isFinite(price)) {
            prices.push(price);
          }
        } catch (error) {
          console.error('Error parsing price for model:', model.id, error);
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

  if (viewMode === 'grid') {
    return (
      <motion.div
        layout
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        transition={{ duration: 0.3 }}
      >
        <Link href={`/products/${device.slug || device.id}`} className="block">
          <Card className={`group overflow-hidden transition-all duration-300 hover:shadow-lg cursor-pointer h-[500px] flex flex-col ${
            device.isSparepart ? 'border-blue-200 bg-blue-50/30 dark:border-blue-800 dark:bg-blue-950/30' : ''
          }`}>
            <div 
              className="aspect-square overflow-hidden bg-slate-100 dark:bg-slate-800 relative"
              onClick={(e) => {
                e.stopPropagation();
                handleImageClick(device);
              }}
            >
              <Image
                src={getCurrentDeviceImage(device)}
                alt={device.name}
                width={400}
                height={400}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              {device.isSparepart && (
                <div className="absolute top-2 left-2 bg-blue-600 text-white text-xs px-2 py-1 rounded">
                  قطعه یدکی
                </div>
              )}
              {getDeviceImages(device).length > 1 && (
                <div className="absolute top-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded">
                  {(deviceImageIndexes[device.id] || 0) + 1} / {getDeviceImages(device).length}
                </div>
              )}
              {getDeviceImages(device).length > 1 && (
                <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity bg-black/20">
                  <div className="bg-white/90 dark:bg-black/90 text-black dark:text-white text-xs px-2 py-1 rounded">
                    کلیک برای تصویر بعدی
                  </div>
                </div>
              )}
            </div>
            <CardContent className="p-4 flex-1 flex flex-col">
              <div className="mb-2 flex items-start justify-between">
                <h3 className="text-lg font-semibold text-foreground line-clamp-2">
                  {device.name}
                </h3>
                <div className="flex items-center space-x-2 space-x-reverse">
                  {device.deviceType && (
                    <Badge variant={device.isSparepart ? "default" : "outline"} className={`text-xs ${
                      device.isSparepart ? 'bg-blue-600 hover:bg-blue-700' : ''
                    }`}>
                      {device.deviceType.name}
                    </Badge>
                  )}
                </div>
              </div>
              
              {device.type && (
                <p className="text-muted-foreground text-sm mb-2">
                  {device.type}
                </p>
              )}

              {device.description && (
                <p className="text-muted-foreground text-sm line-clamp-2 mb-3 flex-1">
                  {device.description.replace(/<[^>]*>/g, '')}
                </p>
              )}

              <div className="space-y-2 mb-4">
                {!device.isSparepart && getPowerRange(device.models || []) && (
                  <div className="flex items-center text-sm text-muted-foreground">
                    <Zap className="h-4 w-4 ml-2" />
                    <span>قدرت: {getPowerRange(device.models || [])}</span>
                  </div>
                )}
                
                <div className="flex items-center text-sm text-muted-foreground">
                  <Settings className="h-4 w-4 ml-2" />
                  <span>{device._count?.models ?? 0} مدل موجود</span>
                </div>
                
                {(device._count?.deviceGallery ?? 0) > 0 && (
                  <div className="flex items-center text-sm text-muted-foreground">
                    <Eye className="h-4 w-4 ml-2" />
                    <span>{device._count?.deviceGallery ?? 0} تصویر</span>
                  </div>
                )}
              </div>

              {getPriceRange(device.models || []) && (
                <div className={`mb-4 p-2 rounded-lg ${
                  device.isSparepart 
                    ? 'bg-blue-50 border border-blue-200 dark:bg-blue-950/50 dark:border-blue-800' 
                    : 'bg-green-50 dark:bg-green-950/50'
                }`}>
                  <Tag className="h-4 w-4 ml-2 text-green-600 dark:text-green-400" />
                  <span className="text-foreground">قیمت: {getPriceRange(device.models || [])}</span>
                </div>
              )}

              {(device.tags?.length ?? 0) > 0 && (
                <div className="mb-4 flex flex-wrap gap-1">
                  {(device.tags || []).slice(0, 3).map((tagRelation) => (
                    <Badge key={tagRelation.tag.id} variant="secondary" className="text-xs">
                      {tagRelation.tag.name}
                    </Badge>
                  ))}
                  {(device.tags?.length ?? 0) > 3 && (
                    <Badge variant="secondary" className="text-xs">
                      +{(device.tags?.length ?? 0) - 3}
                    </Badge>
                  )}
                </div>
              )}

              <Button 
                className={`w-full mt-auto ${
                  device.isSparepart ? 'bg-blue-600 hover:bg-blue-700' : ''
                }`}
                onClick={(e) => e.stopPropagation()}
              >
                مشاهده جزئیات
                <ArrowUpDown className="h-4 w-4 mr-2" />
              </Button>
            </CardContent>
          </Card>
        </Link>
      </motion.div>
    );
  }

  // List view mode
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
    >
      <Link href={`/products/${device.slug || device.id}`} className="block">
        <Card className="group overflow-hidden transition-all duration-300 hover:shadow-lg cursor-pointer">
          <div className="flex">
            <div 
              className="w-48 shrink-0 overflow-hidden bg-slate-100 dark:bg-slate-800 relative"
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
                  <div className="bg-white/90 dark:bg-black/90 text-black dark:text-white text-xs px-2 py-1 rounded">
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
                {getPowerRange(device.models || []) && (
                  <div className="flex items-center text-sm text-muted-foreground">
                    <Zap className="h-4 w-4 ml-2" />
                    <span>قدرت: {getPowerRange(device.models || [])}</span>
                  </div>
                )}
                
                <div className="flex items-center text-sm text-muted-foreground">
                  <Settings className="h-4 w-4 ml-2" />
                  <span>{device._count?.models ?? 0} مدل موجود</span>
                </div>
                
                {(device._count?.deviceGallery ?? 0) > 0 && (
                  <div className="flex items-center text-sm text-muted-foreground">
                    <Eye className="h-4 w-4 ml-2" />
                    <span>{device._count?.deviceGallery ?? 0} تصویر</span>
                  </div>
                )}

                {getPriceRange(device.models || []) && (
                  <div className="text-sm font-medium text-green-600 dark:text-green-400">
                    قیمت: {getPriceRange(device.models || [])}
                  </div>
                )}
              </div>

              {(device.tags?.length ?? 0) > 0 && (
                <div className="mb-4 flex flex-wrap gap-2">
                  {(device.tags || []).map((tagRelation) => (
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
    </motion.div>
  );
} 