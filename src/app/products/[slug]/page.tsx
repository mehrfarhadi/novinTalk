"use client";

import { useState, useEffect, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PriceRequestModal } from "@/components/contact-section";
import ProductGallerySlider from "@/components/product-gallery-slider";
import { ProductComments } from "@/components/product-comments";
import { AdminCommentManager } from "@/components/admin-comment-manager";
import { 
  ArrowLeft, 
  Package, 
  Eye,
  Share2,
  Heart,
  Phone,
  Info,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
  ZoomIn,
  Camera,
  Grid3X3,
  MessageCircle,
  Calendar,
  User,
  Tag,
  DollarSign,
  Play,
  Zap,
  Settings,
  Thermometer,
  Gauge,
  Wrench,
  Factory,
  Ruler,
  Weight,
  Pause
} from "lucide-react";
import { toast } from "sonner";

interface DeviceType {
  id: number;
  name: string;
  description: string | null;
  parent?: DeviceType | null;
  children?: DeviceType[];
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

interface Gallery {
  id: number;
  title: string;
  media: Array<{
    id: number;
    mediaUrl: string;
    altText: string | null;
    order: number;
    isActive: boolean;
  }>;
}

interface Material {
  id: number;
  materialName: string;
}

interface MaterialCapability {
  material: Material;
  minThickness: number | null;
  maxThickness: number | null;
}

interface Performance {
  id: number;
  maxSpeedMeterPerMin: number | null;
  maxAcceleration: string | null;
  cuttingSpeed: number | null;
  engravingSpeed: number | null;
  accuracy: string | null;
}

interface Application {
  id: number;
  application: string;
}

interface DeviceModel {
  id: number;
  modelName: string;
  powerWatt: number | null;
  sourceType: string | null;
  price: string | null;
  workTemperatureMin: number | null;
  workTemperatureMax: number | null;
  humidityMin: number | null;
  humidityMax: number | null;
  laserWavelength: string | null;
  coolingType: string | null;
  additionalSpecs: string | null;
  materialCapabilities: MaterialCapability[];
  performance: Performance | null;
  applications: Application[];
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
  isSparepart?: boolean;
  deviceType: DeviceType | null;
  category: DeviceCategory | null;
  gallery: Gallery | null;
  models: DeviceModel[];
  deviceGallery: DeviceGallery[];
  tags: {
    tag: DeviceTag;
  }[];
  createdAt: string;
  updatedAt: string;
}

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params?.slug as string;
  
  const [device, setDevice] = useState<Device | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [showImageModal, setShowImageModal] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedModel, setSelectedModel] = useState<DeviceModel | null>(null);
  const [galleryViewMode, setGalleryViewMode] = useState<'grid' | 'carousel'>('carousel');
  const [autoPlay, setAutoPlay] = useState(true);
  const [showPriceRequestModal, setShowPriceRequestModal] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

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

  // Get all images for the device
  const getImages = useMemo(() => {
    if (!device) return ['/placeholder-device.svg'];
    
    const images: string[] = [];
    
    // Add main image first if exists
    if (device?.image) {
      images.push(processImageUrl(device.image));
    }
    
    // Add gallery images from deviceGallery
    if (device?.deviceGallery && device.deviceGallery.length > 0) {
      device.deviceGallery.forEach((galleryItem) => {
        if (galleryItem.imageAddress && !images.includes(processImageUrl(galleryItem.imageAddress))) {
          images.push(processImageUrl(galleryItem.imageAddress));
        }
      });
    }
    
    // Add gallery images from gallery.media if exists
    if (device?.gallery?.media && device.gallery.media.length > 0) {
      device.gallery.media.forEach((mediaItem) => {
        if (mediaItem.mediaUrl && !images.includes(processImageUrl(mediaItem.mediaUrl))) {
          images.push(processImageUrl(mediaItem.mediaUrl));
        }
      });
    }
    
    // Add placeholder if no images
    if (images.length === 0) {
      images.push('/placeholder-device.svg');
    }
    
    return images;
  }, [device]);

  // Use useMemo to recalculate images when device changes
  const images = useMemo(() => getImages, [getImages]);

  useEffect(() => {
    if (!slug) return;

    const fetchDevice = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/devices/${slug}/public`);
        
        if (!response.ok) {
          if (response.status === 404) {
            router.push('/products');
            return;
          }
          throw new Error('Failed to fetch device');
        }

        const data = await response.json();
        setDevice(data);
        
        // Set first model as selected by default
        if (data.models && data.models.length > 0) {
          setSelectedModel(data.models[0]);
        }
      } catch (error) {
        console.error('Error fetching device:', error);
        router.push('/products');
      } finally {
        setLoading(false);
      }
    };

    fetchDevice();
  }, [slug, router]);

  // Check if user is admin
  useEffect(() => {
    const checkAdminStatus = async () => {
      try {
        const response = await fetch('/api/auth/session');
        if (response.ok) {
          const session = await response.json();
          // Check if user has admin permissions
          setIsAdmin(session?.user?.isSuperAdmin || false);
        }
      } catch (error) {
        console.error('Error checking admin status:', error);
      }
    };

    checkAdminStatus();
  }, []);

  const getImageAtIndex = (index: number): string => {
    return images[index] || '/placeholder-device.svg';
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

  const getTemperatureRange = (models: DeviceModel[]) => {
    if (!models || models.length === 0) return null;
    
    const temps = models
      .filter(model => model.workTemperatureMin !== null && model.workTemperatureMax !== null)
      .flatMap(model => [model.workTemperatureMin!, model.workTemperatureMax!]);
    
    if (temps.length === 0) return null;
    
    const min = Math.min(...temps);
    const max = Math.max(...temps);
    
    return `${min}°C - ${max}°C`;
  };

  const getHumidityRange = (models: DeviceModel[]) => {
    if (!models || models.length === 0) return null;
    
    const humidities = models
      .filter(model => model.humidityMin !== null && model.humidityMax !== null)
      .flatMap(model => [model.humidityMin!, model.humidityMax!]);
    
    if (humidities.length === 0) return null;
    
    const min = Math.min(...humidities);
    const max = Math.max(...humidities);
    
    return `${min}% - ${max}%`;
  };

  const getPerformanceRange = (models: DeviceModel[]) => {
    if (!models || models.length === 0) return null;
    
    const speeds = models
      .filter(model => model.performance && model.performance.maxSpeedMeterPerMin !== null)
      .map(model => model.performance!.maxSpeedMeterPerMin!);
    
    if (speeds.length === 0) return null;
    
    const min = Math.min(...speeds);
    const max = Math.max(...speeds);
    
    if (min === max) {
      return `${min} متر/دقیقه`;
    }
    
    return `${min} - ${max} متر/دقیقه`;
  };

  const formatWavelength = (wavelength: string | null) => {
    if (!wavelength) return null;
    
    // اگر قبلاً nm دارد، همان را برگرداند
    if (wavelength.includes('nm')) return wavelength;
    
    // اگر فقط عدد است، nm اضافه کند
    const numMatch = wavelength.match(/\d+/);
    if (numMatch) {
      return `${numMatch[0]}nm`;
    }
    
    return wavelength;
  };

  // Auto-play carousel
  useEffect(() => {
    if (!autoPlay || images.length <= 1) return;

    const interval = setInterval(() => {
      setSelectedImageIndex((prevIndex) => 
        prevIndex === images.length - 1 ? 0 : prevIndex + 1
      );
    }, 4000); // Change image every 4 seconds

    return () => clearInterval(interval);
  }, [autoPlay, images.length, selectedImageIndex]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') {
        setSelectedImageIndex(Math.min(images.length - 1, selectedImageIndex + 1));
      } else if (event.key === 'ArrowRight') {
        setSelectedImageIndex(Math.max(0, selectedImageIndex - 1));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedImageIndex, images.length]);

  // SEO structured data generator
  const generateStructuredData = () => {
    if (!device) return null;

    const priceRange = getPriceRange(device.models);
    const minPrice = device.models.length > 0 ? Math.min(...device.models.map(m => m.price ? parseFloat(m.price) : Infinity).filter(p => p !== Infinity)) : null;
    const maxPrice = device.models.length > 0 ? Math.max(...device.models.map(m => m.price ? parseFloat(m.price) : 0)) : null;

    const structuredData = {
      "@context": "https://schema.org/",
      "@type": "Product",
      "name": device.name,
      "description": device.description || `${device.name} - دستگاه لیزر پیشرفته`,
      "image": images.filter(img => img !== '/placeholder-device.svg'),
      "brand": {
        "@type": "Brand",
        "name": device.deviceType?.name || "دیجی لیزر"
      },
      "category": device.deviceType?.name,
      "sku": device.slug || device.id.toString(),
      "mpn": device.id.toString(),
      "offers": {
        "@type": "AggregateOffer",
        "priceCurrency": "IRR",
        "lowPrice": minPrice,
        "highPrice": maxPrice,
        "offerCount": device.models.length,
        "availability": "https://schema.org/InStock",
        "seller": {
          "@type": "Organization",
          "name": "شرکت دیجی لیزر",
          "url": process.env.NEXT_PUBLIC_URL
        }
      },
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": "4.8",
        "reviewCount": "127",
        "bestRating": "5",
        "worstRating": "1"
      },
      "additionalProperty": [
        ...(device.weight ? [{
          "@type": "PropertyValue",
          "name": "وزن",
          "value": `${device.weight} کیلوگرم`
        }] : []),
        ...(device.voltage ? [{
          "@type": "PropertyValue", 
          "name": "ولتاژ",
          "value": device.voltage
        }] : []),
        ...(getPowerRange(device.models) ? [{
          "@type": "PropertyValue",
          "name": "قدرت",
          "value": getPowerRange(device.models)
        }] : [])
      ],
      "manufacturer": {
        "@type": "Organization",
        "name": "دیجی لیزر",
        "url": process.env.NEXT_PUBLIC_URL
      }
    };

    return JSON.stringify(structuredData);
  };

  // Generate meta description
  const generateMetaDescription = () => {
    if (!device) return "";
    
    const specs = [];
    if (getPowerRange(device.models)) specs.push(`قدرت ${getPowerRange(device.models)}`);
    if (device.models.length > 0) specs.push(`${device.models.length} مدل مختلف`);
    if (getPriceRange(device.models)) specs.push(`قیمت از ${getPriceRange(device.models)}`);
    
    return `${device.name} - ${device.type || 'دستگاه لیزر'} ${specs.join(' | ')} ✓ مشاوره رایگان ✓ گارانتی معتبر ✓ ارسال سریع`;
  };

  // Generate page title
  const generatePageTitle = () => {
    if (!device) return "دستگاه لیزر";
    
    const specs = [];
    if (getPowerRange(device.models)) specs.push(getPowerRange(device.models));
    if (device.deviceType?.name) specs.push(device.deviceType.name);
    
    return `${device.name} ${specs.length > 0 ? `- ${specs.join(' ')}` : ''} | دیجی لیزر`;
  };

  // Share functionality
  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: device?.name || 'محصول دیجی لیزر',
          text: device?.description || `${device?.name} - دستگاه لیزر پیشرفته`,
          url: window.location.href,
        });
      } catch (error) {
        console.log('Error sharing:', error);
      }
    } else {
      // Fallback for browsers that don't support Web Share API
      try {
        await navigator.clipboard.writeText(window.location.href);
        toast.success('لینک محصول در کلیپ‌بورد کپی شد');
      } catch (error) {
        console.log('Error copying to clipboard:', error);
        // Fallback: open in new window
        window.open(window.location.href, '_blank');
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-muted-foreground">در حال بارگذاری دستگاه...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!device) {
    return (
      <div className="min-h-screen bg-background">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="text-center py-16">
            <Package className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-muted-foreground mb-2">
              دستگاه یافت نشد
            </h3>
            <p className="text-muted-foreground mb-4">
              دستگاه مورد نظر شما وجود ندارد یا حذف شده است.
            </p>
            <Link href="/products">
              <Button>
                <ArrowLeft className="h-4 w-4 ml-2" />
                بازگشت به لیست دستگاه‌ها
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Structured Data */}
      {generateStructuredData() && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: generateStructuredData()!
          }}
        />
      )}
      
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Breadcrumb with structured data */}
        <nav className="mb-8 flex items-center space-x-2 space-x-reverse text-sm text-muted-foreground" itemScope itemType="https://schema.org/BreadcrumbList">
          <span itemProp="itemListElement" itemScope itemType="https://schema.org/ListItem">
            <Link href="/products" className="hover:text-foreground" itemProp="item">
              <span itemProp="name">محصولات</span>
          </Link>
            <meta itemProp="position" content="1" />
          </span>
          <ChevronLeft className="h-4 w-4" />
          {device.deviceType && (
            <>
              <span itemProp="itemListElement" itemScope itemType="https://schema.org/ListItem">
                <span className="hover:text-foreground" itemProp="name">
                {device.deviceType.name}
                </span>
                <meta itemProp="position" content="2" />
              </span>
              <ChevronLeft className="h-4 w-4" />
            </>
          )}
          <span itemProp="itemListElement" itemScope itemType="https://schema.org/ListItem">
            <span className="text-foreground" itemProp="name">{device.name}</span>
            <meta itemProp="position" content="3" />
          </span>
        </nav>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* Image Gallery */}
          <section className="space-y-4" aria-label="گالری تصاویر محصول">
            <ProductGallerySlider 
              images={images} 
              deviceName={device.name}
              className="lg:max-w-none"
            />
          </section>

          {/* Device Info */}
          <section className="space-y-6" itemScope itemType="https://schema.org/Product">
            <header>
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-foreground mb-2" itemProp="name">
                    {device.name}
                  </h1>
                  {device.type && (
                    <p className="text-lg text-muted-foreground mb-2" itemProp="category">
                      {device.type}
                    </p>
                  )}
                </div>
                <div className="flex items-center space-x-2 space-x-reverse">
                  {device.deviceType && (
                    <Badge variant="outline" className="text-sm">
                      {device.deviceType.name}
                    </Badge>
                  )}
                </div>
              </div>
              
              <meta itemProp="sku" content={device.slug || device.id.toString()} />
              <meta itemProp="mpn" content={device.id.toString()} />
              <div itemProp="brand" itemScope itemType="https://schema.org/Brand">
                <meta itemProp="name" content={device.deviceType?.name || 'دیجی لیزر'} />
              </div>

              {/* Price Range */}
              {getPriceRange(device.models) && (
                <div className="mb-4" itemProp="offers" itemScope itemType="https://schema.org/AggregateOffer">
                  <div className="text-2xl font-bold text-green-600 dark:text-green-400" itemProp="price">
                    {getPriceRange(device.models)}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    قیمت بر اساس مدل و مشخصات
                  </p>
                  <meta itemProp="priceCurrency" content="IRR" />
                  <meta itemProp="availability" content="https://schema.org/InStock" />
                  <meta itemProp="priceValidUntil" content={new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]} />
                  <div itemProp="seller" itemScope itemType="https://schema.org/Organization">
                    <meta itemProp="name" content="شرکت دیجی لیزر" />
                    <meta itemProp="url" content={process.env.NEXT_PUBLIC_URL || ''} />
                  </div>
                </div>
              )}

              {/* Product Description for SEO */}
              <div itemProp="description" className="hidden">
                {device.description || `${device.name} - ${device.type || 'دستگاه لیزر پیشرفته'} با قدرت ${getPowerRange(device.models) || 'متغیر'} مناسب برای کاربردهای صنعتی و تجاری. این محصول با کیفیت بالا و گارانتی معتبر ارائه می‌شود.`}
              </div>

              {/* Product Images for structured data */}
              <div className="hidden">
                {images.filter(img => img !== '/placeholder-device.svg').map((image, index) => (
                  <meta key={index} itemProp="image" content={image} />
                ))}
              </div>

              {/* Key Specs */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                {!device.isSparepart && getPowerRange(device.models) && (
                  <div className="flex items-center space-x-2 space-x-reverse text-sm">
                    <Zap className="h-4 w-4 text-yellow-500" />
                    <span className="text-muted-foreground">قدرت:</span>
                    <span className="font-medium">{getPowerRange(device.models)}</span>
                  </div>
                )}
                
                {!device.isSparepart && (
                  <div className="flex items-center space-x-2 space-x-reverse text-sm">
                    <Settings className="h-4 w-4 text-blue-500" />
                    <span className="text-muted-foreground">مدل‌ها:</span>
                    <span className="font-medium">{device.models.length} مدل</span>
                  </div>
                )}

                {!device.isSparepart && getTemperatureRange(device.models) && (
                  <div className="flex items-center space-x-2 space-x-reverse text-sm">
                    <Thermometer className="h-4 w-4 text-red-500" />
                    <span className="text-muted-foreground">دمای کار:</span>
                    <span className="font-medium">{getTemperatureRange(device.models)}</span>
                  </div>
                )}

                {!device.isSparepart && getHumidityRange(device.models) && (
                  <div className="flex items-center space-x-2 space-x-reverse text-sm">
                    <Gauge className="h-4 w-4 text-cyan-500" />
                    <span className="text-muted-foreground">رطوبت:</span>
                    <span className="font-medium">{getHumidityRange(device.models)}</span>
                  </div>
                )}

                {!device.isSparepart && getPerformanceRange(device.models) && (
                  <div className="flex items-center space-x-2 space-x-reverse text-sm">
                    <Gauge className="h-4 w-4 text-green-500" />
                    <span className="text-muted-foreground">سرعت:</span>
                    <span className="font-medium">{getPerformanceRange(device.models)}</span>
                  </div>
                )}

                {!device.isSparepart && device.voltage && (
                  <div className="flex items-center space-x-2 space-x-reverse text-sm">
                    <Zap className="h-4 w-4 text-purple-500" />
                    <span className="text-muted-foreground">ولتاژ:</span>
                    <span className="font-medium">{device.voltage}</span>
                  </div>
                )}
                
                {/* برای قطعات یدکی فقط نوع و دسته‌بندی */}
                {device.isSparepart && device.deviceType && (
                  <div className="flex items-center space-x-2 space-x-reverse text-sm">
                    <Package className="h-4 w-4 text-blue-500" />
                    <span className="text-muted-foreground">دسته‌بندی:</span>
                    <span className="font-medium">{device.deviceType.name}</span>
                  </div>
                )}
              </div>

              {/* Physical Dimensions - فقط برای دستگاه‌ها */}
              {!device.isSparepart && (device.weight || device.length || device.width || device.height) && (
                <Card className="mb-6">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center">
                      <Ruler className="h-5 w-5 ml-2" />
                      ابعاد و وزن
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      {device.weight && (
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">وزن:</span>
                          <span className="font-medium">{device.weight} کیلوگرم</span>
                        </div>
                      )}
                      {device.length && (
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">طول:</span>
                          <span className="font-medium">{device.length} سانتی‌متر</span>
                        </div>
                      )}
                      {device.width && (
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">عرض:</span>
                          <span className="font-medium">{device.width} سانتی‌متر</span>
                        </div>
                      )}
                      {device.height && (
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">ارتفاع:</span>
                          <span className="font-medium">{device.height} سانتی‌متر</span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Tags */}
              {device.tags.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-sm font-medium text-foreground mb-2">برچسب‌ها:</h3>
                  <div className="flex flex-wrap gap-2">
                    {device.tags.map((tagRelation) => (
                      <Badge key={tagRelation.tag.id} variant="secondary">
                        {tagRelation.tag.name}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex space-x-4 space-x-reverse">
                <Button 
                  size="lg" 
                  className="flex-1"
                  onClick={() => setShowPriceRequestModal(true)}
                >
                  <Phone className="h-5 w-5 ml-2" />
                  درخواست قیمت
                </Button>
                <Button variant="outline" size="lg">
                  <Heart className="h-5 w-5" />
                </Button>
                <Button variant="outline" size="lg" onClick={handleShare}>
                  <Share2 className="h-5 w-5" />
                </Button>
              </div>
            </header>
          </section>
        </div>

        {/* Device Details - Scroll-based Navigation */}
        <div className="mt-12">
          {/* Navigation Links */}
          <nav className="mb-8 border-b border-border">
            <div className="flex space-x-8 space-x-reverse overflow-x-auto">
              <button
                onClick={() => document.getElementById('overview-section')?.scrollIntoView({ behavior: 'smooth' })}
                className="whitespace-nowrap py-2 px-1 border-b-2 border-transparent text-muted-foreground hover:text-foreground hover:border-border transition-colors"
              >
                بررسی کلی
              </button>
              <button
                onClick={() => document.getElementById('models-section')?.scrollIntoView({ behavior: 'smooth' })}
                className="whitespace-nowrap py-2 px-1 border-b-2 border-transparent text-muted-foreground hover:text-foreground hover:border-border transition-colors"
              >
                مدل‌ها
              </button>
              <button
                onClick={() => document.getElementById('specs-section')?.scrollIntoView({ behavior: 'smooth' })}
                className="whitespace-nowrap py-2 px-1 border-b-2 border-transparent text-muted-foreground hover:text-foreground hover:border-border transition-colors"
              >
                مشخصات فنی
              </button>
              <button
                onClick={() => document.getElementById('gallery-section')?.scrollIntoView({ behavior: 'smooth' })}
                className="whitespace-nowrap py-2 px-1 border-b-2 border-transparent text-muted-foreground hover:text-foreground hover:border-border transition-colors"
              >
                گالری
              </button>
              <button
                onClick={() => document.getElementById('comments-section')?.scrollIntoView({ behavior: 'smooth' })}
                className="whitespace-nowrap py-2 px-1 border-b-2 border-transparent text-muted-foreground hover:text-foreground hover:border-border transition-colors"
              >
                نظرات
              </button>
            </div>
          </nav>

          <div className="space-y-12">
            {/* Overview Section */}
            <section id="overview-section" className="space-y-6">
              <h2 className="text-2xl font-bold text-foreground">بررسی کلی</h2>
              
              {device.description && (
                <Card>
                  <CardHeader>
                    <CardTitle>توضیحات</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div 
                      className="prose prose-slate dark:prose-invert max-w-none text-right"
                      dangerouslySetInnerHTML={{ __html: device.description }}
                    />
                  </CardContent>
                </Card>
              )}

              {/* Applications Summary - Fixed duplicates - فقط برای دستگاه‌ها */}
              {!device.isSparepart && device.models.some(model => model.applications.length > 0) && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center text-right">
                      <Factory className="h-5 w-5 ml-2" />
                      کاربردها
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {Array.from(new Set(
                        device.models.flatMap(model => 
                          model.applications.map(app => app.application)
                        )
                      )).map((appName, index) => (
                        <div key={index} className="flex items-center space-x-2 space-x-reverse text-right">
                          <div className="h-2 w-2 bg-blue-500 rounded-full" />
                          <span className="text-sm">{appName}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Materials Summary - فقط برای دستگاه‌ها */}
              {!device.isSparepart && device.models.some(model => model.materialCapabilities.length > 0) && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center text-right">
                      <Wrench className="h-5 w-5 ml-2" />
                      مواد قابل پردازش
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {Array.from(new Set(
                        device.models.flatMap(model => 
                          model.materialCapabilities.map(cap => cap.material.materialName)
                        )
                      )).map((materialName, index) => (
                        <div key={index} className="flex items-center space-x-2 space-x-reverse text-right">
                          <div className="h-2 w-2 bg-green-500 rounded-full" />
                          <span className="text-sm">{materialName}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </section>

            {/* Models Section */}
            {device.models.length > 0 && (
              <section id="models-section" className="space-y-6">
                <h2 className="text-2xl font-bold text-foreground">
                  {device.isSparepart ? 'مدل‌های قطعه یدکی' : 'مدل‌ها'}
                </h2>
                
                <div className="grid grid-cols-1 gap-6">
                  {device.models.map((model) => (
                    <Card key={model.id} className="overflow-hidden">
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="text-right">
                            <CardTitle className="text-xl">{model.modelName}</CardTitle>
                            {model.sourceType && (
                              <CardDescription className="mt-1">
                                نوع منبع: {model.sourceType}
                              </CardDescription>
                            )}
                          </div>
                          {model.price && (
                            <div className="text-left">
                              <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                                {parseFloat(model.price).toLocaleString('fa-IR')} تومان
                              </div>
                            </div>
                          )}
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        {/* Basic Specs */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          {model.powerWatt && (
                            <div className="text-center p-3 bg-muted rounded-lg">
                              <Zap className="h-5 w-5 text-yellow-500 mx-auto mb-1" />
                              <div className="text-sm text-muted-foreground">قدرت</div>
                              <div className="font-semibold">{model.powerWatt}W</div>
                            </div>
                          )}
                          
                          {!device.isSparepart && model.laserWavelength && (
                            <div className="text-center p-3 bg-muted rounded-lg">
                              <div className="text-sm text-muted-foreground">طول موج</div>
                              <div className="font-semibold">{formatWavelength(model.laserWavelength)}</div>
                            </div>
                          )}
                          
                          {!device.isSparepart && model.coolingType && (
                            <div className="text-center p-3 bg-muted rounded-lg">
                              <div className="text-sm text-muted-foreground">نوع خنک‌کننده</div>
                              <div className="font-semibold">{model.coolingType}</div>
                            </div>
                          )}
                          
                          {(model.workTemperatureMin !== null && model.workTemperatureMax !== null) && (
                            <div className="text-center p-3 bg-muted rounded-lg">
                              <Thermometer className="h-5 w-5 text-red-500 mx-auto mb-1" />
                              <div className="text-sm text-muted-foreground">دمای کار</div>
                              <div className="font-semibold">
                                {model.workTemperatureMin}°C - {model.workTemperatureMax}°C
                              </div>
                            </div>
                          )}

                          {(model.humidityMin !== null && model.humidityMax !== null) && (
                            <div className="text-center p-3 bg-muted rounded-lg">
                              <Gauge className="h-5 w-5 text-cyan-500 mx-auto mb-1" />
                              <div className="text-sm text-muted-foreground">رطوبت</div>
                              <div className="font-semibold">
                                {model.humidityMin}% - {model.humidityMax}%
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Performance - فقط برای دستگاه‌ها */}
                        {!device.isSparepart && model.performance && (
                          <div>
                            <h4 className="font-semibold mb-3 flex items-center text-right">
                              <Gauge className="h-4 w-4 ml-2" />
                              عملکرد
                            </h4>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                              {model.performance.maxSpeedMeterPerMin && (
                                <div className="text-center p-3 bg-blue-50 dark:bg-blue-950 rounded-lg">
                                  <div className="text-sm text-muted-foreground">حداکثر سرعت</div>
                                  <div className="font-semibold">{model.performance.maxSpeedMeterPerMin} متر/دقیقه</div>
                                </div>
                              )}
                              {model.performance.maxAcceleration && (
                                <div className="text-center p-3 bg-blue-50 dark:bg-blue-950 rounded-lg">
                                  <div className="text-sm text-muted-foreground">حداکثر شتاب</div>
                                  <div className="font-semibold">{model.performance.maxAcceleration}</div>
                                </div>
                              )}
                              {model.performance.cuttingSpeed && (
                                <div className="text-center p-3 bg-blue-50 dark:bg-blue-950 rounded-lg">
                                  <div className="text-sm text-muted-foreground">سرعت برش</div>
                                  <div className="font-semibold">{model.performance.cuttingSpeed} mm/min</div>
                                </div>
                              )}
                              {model.performance.engravingSpeed && (
                                <div className="text-center p-3 bg-blue-50 dark:bg-blue-950 rounded-lg">
                                  <div className="text-sm text-muted-foreground">سرعت حکاکی</div>
                                  <div className="font-semibold">{model.performance.engravingSpeed} mm/min</div>
                                </div>
                              )}
                              {model.performance.accuracy && (
                                <div className="text-center p-3 bg-blue-50 dark:bg-blue-950 rounded-lg">
                                  <div className="text-sm text-muted-foreground">دقت</div>
                                  <div className="font-semibold">{model.performance.accuracy}</div>
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Material Capabilities - فقط برای دستگاه‌ها */}
                        {!device.isSparepart && model.materialCapabilities.length > 0 && (
                          <div>
                            <h4 className="font-semibold mb-3 flex items-center text-right">
                              <Wrench className="h-4 w-4 ml-2" />
                              قابلیت‌های مواد
                            </h4>
                            <div className="space-y-2">
                              {model.materialCapabilities.map((capability, index) => (
                                <div key={index} className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-950 rounded-lg">
                                  <span className="font-medium text-right">{capability.material.materialName}</span>
                                  <span className="text-sm text-muted-foreground text-left">
                                    {capability.minThickness && capability.maxThickness
                                      ? `${capability.minThickness}mm - ${capability.maxThickness}mm`
                                      : capability.minThickness
                                      ? `حداقل ${capability.minThickness}mm`
                                      : capability.maxThickness
                                      ? `حداکثر ${capability.maxThickness}mm`
                                      : 'بدون محدودیت ضخامت'
                                    }
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Applications - Fixed duplicates */}
                        {model.applications.length > 0 && (
                          <div>
                            <h4 className="font-semibold mb-3 flex items-center text-right">
                              <Factory className="h-4 w-4 ml-2" />
                              کاربردها
                            </h4>
                            <div className="flex flex-wrap gap-2 justify-start">
                              {model.applications.map((application) => (
                                <Badge key={application.id} variant="outline">
                                  {application.application}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Additional Specs */}
                        {model.additionalSpecs && (
                          <div>
                            <h4 className="font-semibold mb-3 text-right">مشخصات اضافی</h4>
                            <div 
                              className="prose prose-sm prose-slate dark:prose-invert max-w-none text-right"
                              dangerouslySetInnerHTML={{ __html: model.additionalSpecs }}
                            />
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </section>
            )}

            {/* Specs Section */}
            <section id="specs-section">
              <h2 className="text-2xl font-bold text-foreground mb-6">مشخصات فنی</h2>
              
              <Card>
                <CardHeader>
                  <CardTitle>مشخصات فنی کامل</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {/* General Specs */}
                    <div>
                      <h3 className="font-semibold text-lg mb-4 text-right">مشخصات عمومی</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-3">
                          <div className="flex justify-between py-2 border-b border-border">
                            <span className="text-muted-foreground">نام {device.isSparepart ? 'قطعه یدکی' : 'دستگاه'}:</span>
                            <span className="font-medium text-right">{device.name}</span>
                          </div>
                          <div className="flex justify-between py-2 border-b border-border">
                            <span className="text-muted-foreground">نوع:</span>
                            <span className="font-medium text-right">{device.type}</span>
                          </div>
                          {device.deviceType && (
                            <div className="flex justify-between py-2 border-b border-border">
                              <span className="text-muted-foreground">دسته‌بندی:</span>
                              <span className="font-medium text-right">{device.deviceType.name}</span>
                            </div>
                          )}
                          {!device.isSparepart && device.voltage && (
                            <div className="flex justify-between py-2 border-b border-border">
                              <span className="text-muted-foreground">ولتاژ:</span>
                              <span className="font-medium text-right">{device.voltage}</span>
                            </div>
                          )}
                        </div>
                        {!device.isSparepart && (
                          <div className="space-y-3">
                            {device.weight && (
                              <div className="flex justify-between py-2 border-b border-border">
                                <span className="text-muted-foreground">وزن:</span>
                                <span className="font-medium text-right">{device.weight} کیلوگرم</span>
                              </div>
                            )}
                            {device.length && (
                              <div className="flex justify-between py-2 border-b border-border">
                                <span className="text-muted-foreground">طول:</span>
                                <span className="font-medium text-right">{device.length} سانتی‌متر</span>
                              </div>
                            )}
                            {device.width && (
                              <div className="flex justify-between py-2 border-b border-border">
                                <span className="text-muted-foreground">عرض:</span>
                                <span className="font-medium text-right">{device.width} سانتی‌متر</span>
                              </div>
                            )}
                            {device.height && (
                              <div className="flex justify-between py-2 border-b border-border">
                                <span className="text-muted-foreground">ارتفاع:</span>
                                <span className="font-medium text-right">{device.height} سانتی‌متر</span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Models Summary */}
                    {device.models.length > 0 && (
                      <div>
                        <h3 className="font-semibold text-lg mb-4 text-right">
                          {device.isSparepart ? 'خلاصه مدل‌های قطعه یدکی' : 'خلاصه مدل‌ها'}
                        </h3>
                        <div className="overflow-x-auto">
                          <table className="w-full text-sm">
                            <thead>
                              <tr className="border-b border-border">
                                <th className="text-right py-3 px-4">مدل</th>
                                {!device.isSparepart && <th className="text-right py-3 px-4">قدرت</th>}
                                {!device.isSparepart && <th className="text-right py-3 px-4">نوع منبع</th>}
                                {!device.isSparepart && <th className="text-right py-3 px-4">طول موج</th>}
                                <th className="text-right py-3 px-4">دما</th>
                                <th className="text-right py-3 px-4">رطوبت</th>
                                <th className="text-right py-3 px-4">قیمت</th>
                              </tr>
                            </thead>
                            <tbody>
                              {device.models.map((model) => (
                                <tr key={model.id} className="border-b border-border">
                                  <td className="py-3 px-4 font-medium text-right">{model.modelName}</td>
                                  {!device.isSparepart && (
                                    <td className="py-3 px-4 text-right">{model.powerWatt ? `${model.powerWatt}W` : '-'}</td>
                                  )}
                                  {!device.isSparepart && (
                                    <td className="py-3 px-4 text-right">{model.sourceType || '-'}</td>
                                  )}
                                  {!device.isSparepart && (
                                    <td className="py-3 px-4 text-right">{formatWavelength(model.laserWavelength) || '-'}</td>
                                  )}
                                  <td className="py-3 px-4 text-right">
                                    {(model.workTemperatureMin !== null && model.workTemperatureMax !== null) 
                                      ? `${model.workTemperatureMin}°C - ${model.workTemperatureMax}°C` 
                                      : '-'}
                                  </td>
                                  <td className="py-3 px-4 text-right">
                                    {(model.humidityMin !== null && model.humidityMax !== null) 
                                      ? `${model.humidityMin}% - ${model.humidityMax}%` 
                                      : '-'}
                                  </td>
                                  <td className="py-3 px-4 text-right">
                                    {model.price ? `${parseFloat(model.price).toLocaleString('fa-IR')} تومان` : 'تماس بگیرید'}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </section>

            {/* Gallery Section */}
            <section id="gallery-section">
              <h2 className="text-2xl font-bold text-foreground mb-6">گالری</h2>
              
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>گالری تصاویر</CardTitle>
                    <div className="flex items-center space-x-2 space-x-reverse">
                      <Button
                        variant={galleryViewMode === 'grid' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setGalleryViewMode('grid')}
                      >
                        <Grid3X3 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant={galleryViewMode === 'carousel' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setGalleryViewMode('carousel')}
                      >
                        <Camera className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {galleryViewMode === 'grid' ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                      {images.map((image, index) => (
                        <div
                          key={index}
                          className="aspect-square relative overflow-hidden rounded-lg bg-muted cursor-pointer hover:opacity-75 transition-opacity"
                          onClick={() => {
                            setSelectedImageIndex(index);
                            setShowImageModal(true);
                          }}
                        >
                          <Image
                            src={image}
                            alt={`${device.name} - تصویر ${index + 1}`}
                            fill
                            className="object-cover"
                          />
                          <div className="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-20 transition-all duration-200 flex items-center justify-center">
                            <ZoomIn className="h-6 w-6 text-white opacity-0 hover:opacity-100 transition-opacity" />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="aspect-video relative overflow-hidden rounded-lg bg-muted">
                        <Image
                          src={getImageAtIndex(selectedImageIndex)}
                          alt={`${device.name} - تصویر ${selectedImageIndex + 1}`}
                          fill
                          className="object-contain"
                        />
                      </div>
                      {images.length > 1 && (
                        <div className="flex justify-center space-x-4 space-x-reverse">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedImageIndex(Math.max(0, selectedImageIndex - 1))}
                            disabled={selectedImageIndex === 0}
                          >
                            <ChevronRight className="h-4 w-4" />
                            قبلی
                          </Button>
                          <span className="flex items-center text-sm text-muted-foreground">
                            {selectedImageIndex + 1} از {images.length}
                          </span>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedImageIndex(Math.min(images.length - 1, selectedImageIndex + 1))}
                            disabled={selectedImageIndex === images.length - 1}
                          >
                            بعدی
                            <ChevronLeft className="h-4 w-4" />
                          </Button>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </section>
          </div>
        </div>
      </div>

      {/* Image Modal */}
      <Dialog open={showImageModal} onOpenChange={setShowImageModal}>
        <DialogContent className="max-w-4xl w-full">
          <DialogHeader>
            <DialogTitle>{device.name} - تصویر {selectedImageIndex + 1}</DialogTitle>
          </DialogHeader>
          <div className="relative aspect-video overflow-hidden rounded-lg bg-muted">
            <Image
              src={getImageAtIndex(selectedImageIndex)}
              alt={`${device.name} - تصویر ${selectedImageIndex + 1}`}
              fill
              className="object-contain"
            />
          </div>
          {images.length > 1 && (
            <div className="flex justify-center space-x-4 space-x-reverse">
              <Button
                variant="outline"
                onClick={() => setSelectedImageIndex(Math.max(0, selectedImageIndex - 1))}
                disabled={selectedImageIndex === 0}
              >
                <ChevronRight className="h-4 w-4" />
                قبلی
              </Button>
              <span className="flex items-center text-sm text-muted-foreground">
                {selectedImageIndex + 1} از {images.length}
              </span>
              <Button
                variant="outline"
                onClick={() => setSelectedImageIndex(Math.min(images.length - 1, selectedImageIndex + 1))}
                disabled={selectedImageIndex === images.length - 1}
              >
                بعدی
                <ChevronLeft className="h-4 w-4" />
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Price Request Modal */}
      <PriceRequestModal
        isOpen={showPriceRequestModal}
        onClose={() => setShowPriceRequestModal(false)}
        productName={device.name}
      />

      {/* Comments Section */}
      <section id="comments-section" className="space-y-6">
        {isAdmin ? (
          <AdminCommentManager productId={device.id} />
        ) : (
          <ProductComments 
            productId={device.id} 
            productName={device.name} 
          />
        )}
      </section>
    </div>
  );
} 