"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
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
  Weight
} from "lucide-react";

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
  cuttingSpeed: number | null;
  engravingSpeed: number | null;
  accuracy: string | null;
}

interface Application {
  id: number;
  applicationName: string;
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
  deviceType: DeviceType | null;
  category: DeviceCategory | null;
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

  const getImages = (): string[] => {
    const images: string[] = [];
    
    // Add main image first if exists
    if (device?.image) {
      images.push(device.image);
    }
    
    // Add gallery images
    if (device?.deviceGallery) {
      device.deviceGallery.forEach((galleryItem) => {
        if (!images.includes(galleryItem.imageAddress)) {
          images.push(galleryItem.imageAddress);
        }
      });
    }
    
    // Add placeholder if no images
    if (images.length === 0) {
      images.push('/placeholder-device.svg');
    }
    
    return images;
  };

  const getImageAtIndex = (index: number): string => {
    const images = getImages();
    return images[index] || '/placeholder-device.svg';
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

  const getTemperatureRange = (models: DeviceModel[]) => {
    const temps = models.filter(model => 
      model.workTemperatureMin !== null && model.workTemperatureMax !== null
    );
    
    if (temps.length === 0) return null;
    
    const minTemps = temps.map(model => model.workTemperatureMin!);
    const maxTemps = temps.map(model => model.workTemperatureMax!);
    
    const overallMin = Math.min(...minTemps);
    const overallMax = Math.max(...maxTemps);
    
    return `${overallMin}°C تا ${overallMax}°C`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-slate-600">در حال بارگذاری دستگاه...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!device) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="text-center py-16">
            <Package className="h-16 w-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-slate-600 mb-2">
              دستگاه یافت نشد
            </h3>
            <p className="text-slate-500 mb-4">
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

  const images = getImages();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="mb-8 flex items-center space-x-2 space-x-reverse text-sm text-slate-600">
          <Link href="/products" className="hover:text-slate-900">
            دستگاه‌ها
          </Link>
          <ChevronLeft className="h-4 w-4" />
          {device.deviceType && (
            <>
              <span className="hover:text-slate-900">
                {device.deviceType.name}
              </span>
              <ChevronLeft className="h-4 w-4" />
            </>
          )}
          <span className="text-slate-900">{device.name}</span>
        </nav>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* Image Gallery */}
          <div className="space-y-4">
            <Card className="overflow-hidden">
              <div className="aspect-square relative bg-slate-100">
                <Image
                  src={getImageAtIndex(selectedImageIndex)}
                  alt={device.name}
                  fill
                  className="object-cover"
                />
                <Button
                  size="sm"
                  variant="secondary"
                  className="absolute top-4 right-4"
                  onClick={() => setShowImageModal(true)}
                >
                  <Maximize2 className="h-4 w-4" />
                </Button>
              </div>
            </Card>

            {/* Thumbnail Navigation */}
            {images.length > 1 && (
              <div className="flex space-x-2 space-x-reverse overflow-x-auto pb-2">
                {images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImageIndex(index)}
                    className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition-all ${
                      selectedImageIndex === index
                        ? 'border-blue-500 ring-2 ring-blue-200'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <Image
                      src={image}
                      alt={`${device.name} - تصویر ${index + 1}`}
                      fill
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Device Info */}
          <div className="space-y-6">
            <div>
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-slate-900 mb-2">
                    {device.name}
                  </h1>
                  {device.type && (
                    <p className="text-lg text-slate-600 mb-2">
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

              {/* Price Range */}
              {getPriceRange(device.models) && (
                <div className="mb-4">
                  <div className="text-2xl font-bold text-green-600">
                    {getPriceRange(device.models)}
                  </div>
                  <p className="text-sm text-slate-500">
                    قیمت بر اساس مدل و مشخصات
                  </p>
                </div>
              )}

              {/* Key Specs */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                {getPowerRange(device.models) && (
                  <div className="flex items-center space-x-2 space-x-reverse text-sm">
                    <Zap className="h-4 w-4 text-yellow-500" />
                    <span className="text-slate-600">قدرت:</span>
                    <span className="font-medium">{getPowerRange(device.models)}</span>
                  </div>
                )}
                
                <div className="flex items-center space-x-2 space-x-reverse text-sm">
                  <Settings className="h-4 w-4 text-blue-500" />
                  <span className="text-slate-600">مدل‌ها:</span>
                  <span className="font-medium">{device.models.length} مدل</span>
                </div>

                {getTemperatureRange(device.models) && (
                  <div className="flex items-center space-x-2 space-x-reverse text-sm">
                    <Thermometer className="h-4 w-4 text-red-500" />
                    <span className="text-slate-600">دمای کار:</span>
                    <span className="font-medium">{getTemperatureRange(device.models)}</span>
                  </div>
                )}

                {device.voltage && (
                  <div className="flex items-center space-x-2 space-x-reverse text-sm">
                    <Zap className="h-4 w-4 text-purple-500" />
                    <span className="text-slate-600">ولتاژ:</span>
                    <span className="font-medium">{device.voltage}</span>
                  </div>
                )}
              </div>

              {/* Physical Dimensions */}
              {(device.weight || device.length || device.width || device.height) && (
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
                          <span className="text-slate-600">وزن:</span>
                          <span className="font-medium">{device.weight} کیلوگرم</span>
                        </div>
                      )}
                      {device.length && (
                        <div className="flex items-center justify-between">
                          <span className="text-slate-600">طول:</span>
                          <span className="font-medium">{device.length} سانتی‌متر</span>
                        </div>
                      )}
                      {device.width && (
                        <div className="flex items-center justify-between">
                          <span className="text-slate-600">عرض:</span>
                          <span className="font-medium">{device.width} سانتی‌متر</span>
                        </div>
                      )}
                      {device.height && (
                        <div className="flex items-center justify-between">
                          <span className="text-slate-600">ارتفاع:</span>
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
                  <h3 className="text-sm font-medium text-slate-700 mb-2">برچسب‌ها:</h3>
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
                <Button size="lg" className="flex-1">
                  <Phone className="h-5 w-5 ml-2" />
                  درخواست قیمت
                </Button>
                <Button variant="outline" size="lg">
                  <Heart className="h-5 w-5" />
                </Button>
                <Button variant="outline" size="lg">
                  <Share2 className="h-5 w-5" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Device Details Tabs */}
        <div className="mt-12">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview">بررسی کلی</TabsTrigger>
              <TabsTrigger value="models">مدل‌ها</TabsTrigger>
              <TabsTrigger value="specs">مشخصات فنی</TabsTrigger>
              <TabsTrigger value="gallery">گالری</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              {device.description && (
                <Card>
                  <CardHeader>
                    <CardTitle>توضیحات</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div 
                      className="prose prose-slate max-w-none"
                      dangerouslySetInnerHTML={{ __html: device.description }}
                    />
                  </CardContent>
                </Card>
              )}

              {/* Applications Summary */}
              {device.models.some(model => model.applications.length > 0) && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Factory className="h-5 w-5 ml-2" />
                      کاربردها
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {Array.from(new Set(
                        device.models.flatMap(model => 
                          model.applications.map(app => app.applicationName)
                        )
                      )).map((appName, index) => (
                        <div key={index} className="flex items-center space-x-2 space-x-reverse">
                          <div className="h-2 w-2 bg-blue-500 rounded-full" />
                          <span className="text-sm">{appName}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Materials Summary */}
              {device.models.some(model => model.materialCapabilities.length > 0) && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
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
                        <div key={index} className="flex items-center space-x-2 space-x-reverse">
                          <div className="h-2 w-2 bg-green-500 rounded-full" />
                          <span className="text-sm">{materialName}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="models" className="space-y-6">
              <div className="grid grid-cols-1 gap-6">
                {device.models.map((model) => (
                  <Card key={model.id} className="overflow-hidden">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-xl">{model.modelName}</CardTitle>
                          {model.sourceType && (
                            <CardDescription className="mt-1">
                              نوع منبع: {model.sourceType}
                            </CardDescription>
                          )}
                        </div>
                        {model.price && (
                          <div className="text-right">
                            <div className="text-2xl font-bold text-green-600">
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
                          <div className="text-center p-3 bg-slate-50 rounded-lg">
                            <Zap className="h-5 w-5 text-yellow-500 mx-auto mb-1" />
                            <div className="text-sm text-slate-600">قدرت</div>
                            <div className="font-semibold">{model.powerWatt}W</div>
                          </div>
                        )}
                        
                        {model.laserWavelength && (
                          <div className="text-center p-3 bg-slate-50 rounded-lg">
                            <div className="text-sm text-slate-600">طول موج</div>
                            <div className="font-semibold">{model.laserWavelength}</div>
                          </div>
                        )}
                        
                        {model.coolingType && (
                          <div className="text-center p-3 bg-slate-50 rounded-lg">
                            <div className="text-sm text-slate-600">نوع خنک‌کننده</div>
                            <div className="font-semibold">{model.coolingType}</div>
                          </div>
                        )}
                        
                        {(model.workTemperatureMin !== null && model.workTemperatureMax !== null) && (
                          <div className="text-center p-3 bg-slate-50 rounded-lg">
                            <Thermometer className="h-5 w-5 text-red-500 mx-auto mb-1" />
                            <div className="text-sm text-slate-600">دمای کار</div>
                            <div className="font-semibold">
                              {model.workTemperatureMin}°C - {model.workTemperatureMax}°C
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Performance */}
                      {model.performance && (
                        <div>
                          <h4 className="font-semibold mb-3 flex items-center">
                            <Gauge className="h-4 w-4 ml-2" />
                            عملکرد
                          </h4>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {model.performance.cuttingSpeed && (
                              <div className="text-center p-3 bg-blue-50 rounded-lg">
                                <div className="text-sm text-slate-600">سرعت برش</div>
                                <div className="font-semibold">{model.performance.cuttingSpeed} mm/min</div>
                              </div>
                            )}
                            {model.performance.engravingSpeed && (
                              <div className="text-center p-3 bg-blue-50 rounded-lg">
                                <div className="text-sm text-slate-600">سرعت حکاکی</div>
                                <div className="font-semibold">{model.performance.engravingSpeed} mm/min</div>
                              </div>
                            )}
                            {model.performance.accuracy && (
                              <div className="text-center p-3 bg-blue-50 rounded-lg">
                                <div className="text-sm text-slate-600">دقت</div>
                                <div className="font-semibold">{model.performance.accuracy}</div>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Material Capabilities */}
                      {model.materialCapabilities.length > 0 && (
                        <div>
                          <h4 className="font-semibold mb-3 flex items-center">
                            <Wrench className="h-4 w-4 ml-2" />
                            قابلیت‌های مواد
                          </h4>
                          <div className="space-y-2">
                            {model.materialCapabilities.map((capability, index) => (
                              <div key={index} className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                                <span className="font-medium">{capability.material.materialName}</span>
                                <span className="text-sm text-slate-600">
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

                      {/* Applications */}
                      {model.applications.length > 0 && (
                        <div>
                          <h4 className="font-semibold mb-3 flex items-center">
                            <Factory className="h-4 w-4 ml-2" />
                            کاربردها
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {model.applications.map((application) => (
                              <Badge key={application.id} variant="outline">
                                {application.applicationName}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Additional Specs */}
                      {model.additionalSpecs && (
                        <div>
                          <h4 className="font-semibold mb-3">مشخصات اضافی</h4>
                          <div 
                            className="prose prose-sm prose-slate max-w-none"
                            dangerouslySetInnerHTML={{ __html: model.additionalSpecs }}
                          />
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="specs">
              <Card>
                <CardHeader>
                  <CardTitle>مشخصات فنی کامل</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {/* General Specs */}
                    <div>
                      <h3 className="font-semibold text-lg mb-4">مشخصات عمومی</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-3">
                          <div className="flex justify-between py-2 border-b border-slate-100">
                            <span className="text-slate-600">نام دستگاه:</span>
                            <span className="font-medium">{device.name}</span>
                          </div>
                          <div className="flex justify-between py-2 border-b border-slate-100">
                            <span className="text-slate-600">نوع:</span>
                            <span className="font-medium">{device.type}</span>
                          </div>
                          {device.deviceType && (
                            <div className="flex justify-between py-2 border-b border-slate-100">
                              <span className="text-slate-600">دسته‌بندی:</span>
                              <span className="font-medium">{device.deviceType.name}</span>
                            </div>
                          )}
                          {device.voltage && (
                            <div className="flex justify-between py-2 border-b border-slate-100">
                              <span className="text-slate-600">ولتاژ:</span>
                              <span className="font-medium">{device.voltage}</span>
                            </div>
                          )}
                        </div>
                        <div className="space-y-3">
                          {device.weight && (
                            <div className="flex justify-between py-2 border-b border-slate-100">
                              <span className="text-slate-600">وزن:</span>
                              <span className="font-medium">{device.weight} کیلوگرم</span>
                            </div>
                          )}
                          {device.length && (
                            <div className="flex justify-between py-2 border-b border-slate-100">
                              <span className="text-slate-600">طول:</span>
                              <span className="font-medium">{device.length} سانتی‌متر</span>
                            </div>
                          )}
                          {device.width && (
                            <div className="flex justify-between py-2 border-b border-slate-100">
                              <span className="text-slate-600">عرض:</span>
                              <span className="font-medium">{device.width} سانتی‌متر</span>
                            </div>
                          )}
                          {device.height && (
                            <div className="flex justify-between py-2 border-b border-slate-100">
                              <span className="text-slate-600">ارتفاع:</span>
                              <span className="font-medium">{device.height} سانتی‌متر</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Models Summary */}
                    <div>
                      <h3 className="font-semibold text-lg mb-4">خلاصه مدل‌ها</h3>
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="border-b border-slate-200">
                              <th className="text-right py-3 px-4">مدل</th>
                              <th className="text-right py-3 px-4">قدرت</th>
                              <th className="text-right py-3 px-4">نوع منبع</th>
                              <th className="text-right py-3 px-4">طول موج</th>
                              <th className="text-right py-3 px-4">قیمت</th>
                            </tr>
                          </thead>
                          <tbody>
                            {device.models.map((model) => (
                              <tr key={model.id} className="border-b border-slate-100">
                                <td className="py-3 px-4 font-medium">{model.modelName}</td>
                                <td className="py-3 px-4">{model.powerWatt ? `${model.powerWatt}W` : '-'}</td>
                                <td className="py-3 px-4">{model.sourceType || '-'}</td>
                                <td className="py-3 px-4">{model.laserWavelength || '-'}</td>
                                <td className="py-3 px-4">
                                  {model.price ? `${parseFloat(model.price).toLocaleString('fa-IR')} تومان` : 'تماس بگیرید'}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="gallery">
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
                          className="aspect-square relative overflow-hidden rounded-lg bg-slate-100 cursor-pointer hover:opacity-75 transition-opacity"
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
                      <div className="aspect-video relative overflow-hidden rounded-lg bg-slate-100">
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
                          <span className="flex items-center text-sm text-slate-600">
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
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Image Modal */}
      <Dialog open={showImageModal} onOpenChange={setShowImageModal}>
        <DialogContent className="max-w-4xl w-full">
          <DialogHeader>
            <DialogTitle>{device.name} - تصویر {selectedImageIndex + 1}</DialogTitle>
          </DialogHeader>
          <div className="relative aspect-video overflow-hidden rounded-lg bg-slate-100">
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
              <span className="flex items-center text-sm text-slate-600">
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
    </div>
  );
} 