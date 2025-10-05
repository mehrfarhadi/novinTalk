"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  ArrowLeft,
  Check,
  Sparkles,
  Zap,
  Target,
  Layers,
  Package,
  Trophy,
  Star,
  Phone,
  Mail,
  ChevronRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import Link from "next/link";
import Head from "next/head";

// Types
interface DeviceType {
  id: number;
  name: string;
  description: string | null;
  image: string | null;
  parentId: number | null;
  children?: DeviceType[];
  _count?: {
    devices: number;
    children: number;
    totalDevices?: number;
  };
}

interface Material {
  id: number;
  materialName: string;
}

interface Device {
  id: number;
  name: string;
  description: string | null;
  image: string | null;
  slug: string | null;
  models: Array<{
    id: number;
    modelName: string;
    powerWatt: number | null;
    price: number | null;
  }>;
}

type WizardStep = 'device-type' | 'material' | 'power' | 'results';
type DeviceCategory = 'laser' | 'engraving' | 'sparepart' | null;

export default function LaserConsultationPage() {
  const [currentStep, setCurrentStep] = useState<WizardStep>('device-type');
  const [score, setScore] = useState(0);

  // Device Type Step - Hierarchical
  const [deviceTypesTree, setDeviceTypesTree] = useState<DeviceType[]>([]);
  const [selectedTypePath, setSelectedTypePath] = useState<DeviceType[]>([]); // Path من root تا leaf
  const [currentLevelTypes, setCurrentLevelTypes] = useState<DeviceType[]>([]); // Current level options
  const [finalDeviceTypeId, setFinalDeviceTypeId] = useState<number | null>(null);
  const [deviceCategory, setDeviceCategory] = useState<DeviceCategory>(null);

  // Material Step (for laser)
  const [materials, setMaterials] = useState<Material[]>([]);
  const [selectedMaterialId, setSelectedMaterialId] = useState<number | null>(null);
  const [selectedThickness, setSelectedThickness] = useState<number | null>(null);

  // Power Step (for engraving)
  const [powerRange, setPowerRange] = useState<[number, number]>([0, 10000]);

  // Results
  const [recommendedDevices, setRecommendedDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(false);

  // Load device types tree on mount
  useEffect(() => {
    fetchDeviceTypesTree();
  }, []);

  // Update SEO metadata based on selected category path
  useEffect(() => {
    const updateSEO = () => {
      const basePath = selectedTypePath.map(t => t.name).join(' > ');

      let title = 'مشاوره هوشمند خرید دستگاه لیزر | دیجی لیزر';
      let description = 'مشاوره هوشمند و تعاملی خرید دستگاه لیزر. با سیستم دسته‌بندی هوشمند، دستگاه لیزر مناسب را انتخاب کنید.';

      if (selectedTypePath.length > 0) {
        const categoryPath = selectedTypePath.map(t => t.name).join(' - ');
        title = `${categoryPath} | مشاوره خرید دستگاه لیزر | دیجی لیزر`;

        if (deviceCategory === 'laser') {
          description = `راهنمای خرید ${categoryPath}. انتخاب دستگاه بر اساس نوع متریال و ضخامت برش. مشاوره تخصصی و رایگان.`;
        } else if (deviceCategory === 'engraving') {
          description = `راهنمای خرید ${categoryPath}. انتخاب دستگاه بر اساس توان و کاربرد. مشاوره تخصصی و رایگان.`;
        } else if (deviceCategory === 'sparepart') {
          description = `خرید ${categoryPath}. مشاهده قطعات یدکی اصل و با کیفیت. مشاوره تخصصی و رایگان.`;
        } else {
          description = `راهنمای خرید ${categoryPath}. انتخاب بهترین دستگاه لیزر متناسب با نیاز شما. مشاوره تخصصی و رایگان.`;
        }
      }

      // Update document title
      document.title = title;

      // Update meta description
      const metaDescription = document.querySelector('meta[name="description"]');
      if (metaDescription) {
        metaDescription.setAttribute('content', description);
      }

      // Update OG tags
      const ogTitle = document.querySelector('meta[property="og:title"]');
      if (ogTitle) {
        ogTitle.setAttribute('content', title);
      }

      const ogDescription = document.querySelector('meta[property="og:description"]');
      if (ogDescription) {
        ogDescription.setAttribute('content', description);
      }
    };

    updateSEO();
  }, [selectedTypePath, deviceCategory]);

  const fetchDeviceTypesTree = async () => {
    try {
      const response = await fetch('/api/devices/types/public?includeChildren=true');
      const data = await response.json();

      setDeviceTypesTree(data);
      setCurrentLevelTypes(data);
    } catch (error) {
      console.error('Error fetching device types:', error);
    }
  };

  const fetchMaterials = async () => {
    try {
      const response = await fetch('/api/materials?limit=100');
      const data = await response.json();
      setMaterials(data.materials || []);
    } catch (error) {
      console.error('Error fetching materials:', error);
    }
  };

  const fetchRecommendedDevices = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();

      if (finalDeviceTypeId) {
        params.append('deviceTypeId', finalDeviceTypeId.toString());
      }

      if (deviceCategory === 'laser' && selectedMaterialId && selectedThickness) {
        params.append('materialId', selectedMaterialId.toString());
        params.append('thickness', selectedThickness.toString());
      }

      if (deviceCategory === 'engraving') {
        params.append('minPower', powerRange[0].toString());
        params.append('maxPower', powerRange[1].toString());
      }

      if (deviceCategory === 'sparepart') {
        params.append('isSparepart', 'true');
      }

      console.log('Fetching devices with params:', {
        deviceTypeId: finalDeviceTypeId,
        category: deviceCategory,
        materialId: selectedMaterialId,
        thickness: selectedThickness,
        powerRange,
        url: `/api/devices/filter?${params.toString()}`
      });

      const response = await fetch(`/api/devices/filter?${params.toString()}`);
      const data = await response.json();

      console.log('Received devices:', data);

      setRecommendedDevices(data);
    } catch (error) {
      console.error('Error fetching devices:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCategoryFromType = (typeName: string): DeviceCategory => {
    const lowerName = typeName.toLowerCase();

    // Check in priority order - more specific first
    if (lowerName.includes('حکاکی') || lowerName.includes('engrav')) {
      return 'engraving';
    }
    if (lowerName.includes('قطعه') || lowerName.includes('یدکی') || lowerName.includes('spare')) {
      return 'sparepart';
    }
    if (lowerName.includes('لیزر') || lowerName.includes('laser') || lowerName.includes('برش')) {
      return 'laser';
    }
    return null;
  };

  const handleDeviceTypeSelect = (type: DeviceType) => {
    // Check if this type has children
    if (type.children && type.children.length > 0) {
      // Add to path and show children
      setSelectedTypePath([...selectedTypePath, type]);
      setCurrentLevelTypes(type.children);
      setScore(prev => prev + 10);
    } else {
      // This is a leaf node - final selection
      setSelectedTypePath([...selectedTypePath, type]);
      setFinalDeviceTypeId(type.id);

      // Determine category - prioritize checking the current node first, then full path
      const fullPath = selectedTypePath.map(t => t.name).join(' ') + ' ' + type.name;

      // First check only the current node (most specific)
      let category = getCategoryFromType(type.name);

      // If not found, check the full path
      if (!category) {
        category = getCategoryFromType(fullPath);
      }

      setDeviceCategory(category);
      setScore(prev => prev + 25);

      if (category === 'laser') {
        fetchMaterials();
        setCurrentStep('material');
      } else if (category === 'engraving') {
        setCurrentStep('power');
      } else if (category === 'sparepart') {
        // Spare parts - go directly to results without material/power selection
        setCurrentStep('results');
        fetchRecommendedDevices();
      } else {
        // Unknown category, go to results
        setCurrentStep('results');
        fetchRecommendedDevices();
      }
    }
  };

  const handleBackInHierarchy = () => {
    if (selectedTypePath.length === 0) return;

    const newPath = selectedTypePath.slice(0, -1);
    setSelectedTypePath(newPath);

    if (newPath.length === 0) {
      // Back to root
      setCurrentLevelTypes(deviceTypesTree);
    } else {
      // Back to parent's children
      const parent = newPath[newPath.length - 1];
      if (parent) {
        setCurrentLevelTypes(parent.children || []);
      }
    }
  };

  const handleMaterialComplete = () => {
    if (selectedMaterialId && selectedThickness) {
      setScore(prev => prev + 50);
      setCurrentStep('results');
      fetchRecommendedDevices();
    }
  };

  const handlePowerComplete = () => {
    setScore(prev => prev + 50);
    setCurrentStep('results');
    fetchRecommendedDevices();
  };

  const resetWizard = () => {
    setCurrentStep('device-type');
    setSelectedTypePath([]);
    setCurrentLevelTypes(deviceTypesTree);
    setFinalDeviceTypeId(null);
    setDeviceCategory(null);
    setSelectedMaterialId(null);
    setSelectedThickness(null);
    setPowerRange([0, 10000]);
    setRecommendedDevices([]);
    setScore(0);
  };

  const getStepNumber = () => {
    const steps = ['device-type', 'material', 'power', 'results'];
    return steps.indexOf(currentStep) + 1;
  };

  const getTotalSteps = () => {
    if (deviceCategory === 'laser') return 3; // type, material, results
    if (deviceCategory === 'engraving') return 3; // type, power, results
    return 2; // type, results
  };

  const progress = ((getStepNumber() - 1) / getTotalSteps()) * 100;

  // Generate dynamic structured data for current category
  const generateCategoryStructuredData = () => {
    if (selectedTypePath.length === 0) return null;

    const categoryPath = selectedTypePath.map(t => t.name).join(' - ');

    return {
      "@context": "https://schema.org",
      "@type": "Product",
      "name": categoryPath,
      "description": `راهنمای خرید ${categoryPath} - مشاوره تخصصی دیجی لیزر`,
      "category": selectedTypePath[0]?.name || 'دستگاه لیزر',
      "brand": {
        "@type": "Brand",
        "name": "دیجی لیزر"
      },
      "offers": {
        "@type": "AggregateOffer",
        "priceCurrency": "IRR",
        "offerCount": recommendedDevices.length
      }
    };
  };

  // Results View
  if (currentStep === 'results') {
    const structuredData = generateCategoryStructuredData();

    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-primary/5">
        {structuredData && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
          />
        )}
        <div className="container mx-auto px-4 py-12">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-6xl mx-auto"
          >
            {/* Success Header */}
            <div className="text-center mb-8">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring" }}
                className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-green-500 to-emerald-500 rounded-full mb-6"
              >
                <Trophy className="w-12 h-12 text-white" />
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-4xl font-bold mb-4"
              >
                {recommendedDevices.length > 0 ? 'دستگاه‌های پیشنهادی شما آماده است!' : 'مشاوره شما آماده است'}
              </motion.h1>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="flex items-center justify-center gap-4 text-lg text-muted-foreground"
              >
                <div className="flex items-center gap-2">
                  <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                  <span>امتیاز شما: {score}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Package className="w-5 h-5 text-blue-500" />
                  <span>{recommendedDevices.length} دستگاه یافت شد</span>
                </div>
              </motion.div>

              {/* Breadcrumb */}
              {selectedTypePath.length > 0 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="mt-4 flex items-center justify-center gap-2 text-sm text-muted-foreground"
                >
                  {selectedTypePath.map((type, index) => (
                    <div key={type.id} className="flex items-center gap-2">
                      {index > 0 && <ChevronRight className="w-4 h-4" />}
                      <span>{type.name}</span>
                    </div>
                  ))}
                </motion.div>
              )}
            </div>

            {/* Devices Grid */}
            {loading ? (
              <div className="grid md:grid-cols-2 gap-6">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="bg-gray-200 dark:bg-gray-700 rounded-xl h-96 animate-pulse" />
                ))}
              </div>
            ) : recommendedDevices.length > 0 ? (
              <div className="grid md:grid-cols-2 gap-6 mb-8">
                {recommendedDevices.map((device, index) => (
                  <motion.div
                    key={device.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 + index * 0.1 }}
                  >
                    <Card className="border-2 border-primary/20 hover:border-primary/40 shadow-lg hover:shadow-xl transition-all h-full">
                      {/* Device Image */}
                      <div className="h-48 bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-600 dark:to-gray-700 overflow-hidden rounded-t-lg">
                        {device.image ? (
                          <img
                            src={device.image}
                            alt={device.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-6xl">
                            {deviceCategory === 'laser' && '🔥'}
                            {deviceCategory === 'engraving' && '⚙️'}
                            {deviceCategory === 'sparepart' && '🔧'}
                            {!deviceCategory && '📦'}
                          </div>
                        )}
                      </div>

                      <CardHeader>
                        <CardTitle className="text-xl">{device.name}</CardTitle>
                        {device.description && (
                          <CardDescription className="line-clamp-2">
                            {device.description}
                          </CardDescription>
                        )}
                      </CardHeader>

                      <CardContent>
                        {/* Models */}
                        {device.models.length > 0 && (
                          <div className="mb-4">
                            <div className="text-sm font-medium text-muted-foreground mb-2">
                              مدل‌های موجود:
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {device.models.slice(0, 3).map((model) => (
                                <Badge key={model.id} variant="secondary">
                                  {model.modelName}
                                  {model.powerWatt && ` - ${model.powerWatt}W`}
                                </Badge>
                              ))}
                              {device.models.length > 3 && (
                                <Badge variant="outline">
                                  +{device.models.length - 3} مدل دیگر
                                </Badge>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Price Range */}
                        {device.models.some(m => m.price) && (
                          <div className="mb-4 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                            <div className="text-sm text-muted-foreground">محدوده قیمت:</div>
                            <div className="text-lg font-bold text-green-600 dark:text-green-400">
                              {Math.min(...device.models.filter(m => m.price).map(m => Number(m.price))).toLocaleString('fa-IR')}
                              {' - '}
                              {Math.max(...device.models.filter(m => m.price).map(m => Number(m.price))).toLocaleString('fa-IR')}
                              {' تومان'}
                            </div>
                          </div>
                        )}

                        {/* Action Buttons */}
                        <div className="flex gap-2">
                          {device.slug && (
                            <Button asChild className="flex-1">
                              <Link href={`/devices/${device.slug}`}>
                                مشاهده جزئیات
                              </Link>
                            </Button>
                          )}
                          <Button variant="outline" asChild className="flex-1">
                            <Link href={`/contact?product=${device.name}`}>
                              <Phone className="ml-2 w-4 h-4" />
                              تماس
                            </Link>
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            ) : (
              <Card className="text-center py-12 mb-8">
                <CardContent>
                  <div className="text-6xl mb-4">🔍</div>
                  <h3 className="text-xl font-bold mb-2">متأسفانه دستگاهی یافت نشد</h3>
                  <p className="text-muted-foreground mb-6">
                    لطفاً با کارشناسان ما تماس بگیرید تا بهترین پیشنهاد را دریافت کنید
                  </p>
                  <Button asChild>
                    <Link href="/contact">
                      <Phone className="ml-2 w-4 h-4" />
                      تماس با مشاور
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Contact Card */}
            <Card className="mb-6">
              <CardContent className="pt-6">
                <h3 className="font-semibold text-lg mb-4 text-center">
                  برای مشاوره تخصصی‌تر با ما تماس بگیرید
                </h3>
                <div className="flex flex-wrap items-center justify-center gap-6">
                  <a href="tel:02144238530" className="flex items-center gap-2 text-primary hover:underline">
                    <Phone className="w-4 h-4" />
                    <span className="font-semibold">۰۲۱-۴۴۲۳۸۵۳۰</span>
                  </a>
                  <a href="mailto:info@dglaser.ir" className="flex items-center gap-2 text-primary hover:underline">
                    <Mail className="w-4 h-4" />
                    <span className="font-semibold">info@dglaser.ir</span>
                  </a>
                </div>
              </CardContent>
            </Card>

            <div className="text-center">
              <Button variant="ghost" onClick={resetWizard}>
                شروع مجدد مشاوره
              </Button>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  // Generate dynamic breadcrumb structured data
  const generateBreadcrumbStructuredData = () => {
    const items = [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "خانه",
        "item": "https://dglaser.ir"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "خدمات",
        "item": "https://dglaser.ir/services"
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": "مشاوره خرید دستگاه لیزر",
        "item": "https://dglaser.ir/services/laser-consultation"
      }
    ];

    // Add category path to breadcrumbs
    selectedTypePath.forEach((type, index) => {
      items.push({
        "@type": "ListItem",
        "position": 4 + index,
        "name": type.name,
        "item": `https://dglaser.ir/services/laser-consultation#${type.id}`
      });
    });

    return {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": items
    };
  };

  const breadcrumbData = generateBreadcrumbStructuredData();

  // Wizard Steps View
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-primary/5">
      {breadcrumbData && selectedTypePath.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbData) }}
        />
      )}
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <Badge className="mb-4" variant="secondary">
              <Sparkles className="ml-2 h-3 w-3" />
              مشاوره هوشمند
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              مشاوره خرید دستگاه لیزر
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              در چند قدم ساده، بهترین دستگاه را برای کسب‌وکار خود پیدا کنید
            </p>
          </motion.div>

          {/* Progress Bar */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-8"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium">
                مرحله {getStepNumber()} از {getTotalSteps()}
              </span>
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                <span className="text-sm font-bold">{score} امتیاز</span>
              </div>
            </div>
            <Progress value={progress} className="h-3" />
          </motion.div>

          {/* Step 1: Device Type Selection - Hierarchical */}
          {currentStep === 'device-type' && (
            <AnimatePresence mode="wait">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <Card className="border-2 shadow-xl">
                  <CardHeader className="bg-gradient-to-br from-blue-500 to-cyan-500 text-white">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-lg flex items-center justify-center">
                        <Target className="w-6 h-6" />
                      </div>
                      <div className="flex-1">
                        <CardTitle className="text-2xl">
                          {selectedTypePath.length === 0 ? 'نوع دستگاه را انتخاب کنید' : 'دسته‌بندی را انتخاب کنید'}
                        </CardTitle>
                      </div>
                    </div>

                    {/* Breadcrumb */}
                    {selectedTypePath.length > 0 && (
                      <div className="flex items-center gap-2 text-white/90 text-sm mt-2">
                        {selectedTypePath.map((type, index) => (
                          <div key={type.id} className="flex items-center gap-2">
                            {index > 0 && <ChevronRight className="w-4 h-4" />}
                            <span>{type.name}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardHeader>

                  <CardContent className="pt-8">
                    {/* Back Button */}
                    {selectedTypePath.length > 0 && (
                      <Button
                        variant="outline"
                        onClick={handleBackInHierarchy}
                        className="mb-6"
                      >
                        <ArrowRight className="ml-2 w-4 h-4" />
                        بازگشت
                      </Button>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {currentLevelTypes.map((type) => (
                        <motion.div
                          key={type.id}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <Card
                            className="cursor-pointer transition-all border-2 hover:shadow-lg hover:border-primary/50"
                            onClick={() => handleDeviceTypeSelect(type)}
                          >
                            <CardContent className="p-6">
                              <div className="flex items-start gap-4">
                                <div className="text-4xl">
                                  {getCategoryFromType(type.name) === 'laser' && '🔥'}
                                  {getCategoryFromType(type.name) === 'engraving' && '⚙️'}
                                  {getCategoryFromType(type.name) === 'sparepart' && '🔧'}
                                  {!getCategoryFromType(type.name) && '📦'}
                                </div>
                                <div className="flex-1">
                                  <h3 className="font-bold text-lg mb-1">{type.name}</h3>
                                  {type.description && (
                                    <p className="text-sm text-muted-foreground line-clamp-2">
                                      {type.description}
                                    </p>
                                  )}

                                  {/* Count badges */}
                                  <div className="flex gap-2 mt-3">
                                    {type._count && type._count.children > 0 && (
                                      <Badge variant="secondary" className="text-xs">
                                        {type._count.children} زیردسته
                                      </Badge>
                                    )}
                                    {type._count && type._count.devices > 0 && (
                                      <Badge variant="outline" className="text-xs">
                                        {type._count.devices} دستگاه
                                      </Badge>
                                    )}
                                  </div>
                                </div>

                                {type.children && type.children.length > 0 ? (
                                  <ChevronRight className="w-6 h-6 text-primary flex-shrink-0" />
                                ) : (
                                  <Check className="w-6 h-6 text-green-500 flex-shrink-0" />
                                )}
                              </div>
                            </CardContent>
                          </Card>
                        </motion.div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </AnimatePresence>
          )}

          {/* Step 2a: Material Selection (for laser) */}
          {currentStep === 'material' && (
            <AnimatePresence mode="wait">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <Card className="border-2 shadow-xl">
                  <CardHeader className="bg-gradient-to-br from-purple-500 to-pink-500 text-white">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-lg flex items-center justify-center">
                        <Layers className="w-6 h-6" />
                      </div>
                      <CardTitle className="text-2xl">متریال و ضخامت</CardTitle>
                    </div>
                    <CardDescription className="text-white/90">
                      متریال مورد نظر و ضخامت آن را مشخص کنید
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-8 space-y-8">
                    {/* Material Selection */}
                    <div>
                      <Label className="text-lg font-semibold mb-4 block">
                        متریال را انتخاب کنید:
                      </Label>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        {materials.map((material) => (
                          <Button
                            key={material.id}
                            variant={selectedMaterialId === material.id ? "default" : "outline"}
                            className="h-auto py-3"
                            onClick={() => setSelectedMaterialId(material.id)}
                          >
                            {material.materialName}
                          </Button>
                        ))}
                      </div>
                    </div>

                    {/* Thickness Input */}
                    {selectedMaterialId && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="space-y-4"
                      >
                        <Label className="text-lg font-semibold">
                          ضخامت (میلیمتر):
                        </Label>
                        <input
                          type="number"
                          value={selectedThickness || ''}
                          onChange={(e) => setSelectedThickness(Number(e.target.value))}
                          placeholder="مثال: 5"
                          className="w-full px-4 py-3 rounded-lg border-2 border-input bg-background focus:border-primary focus:outline-none text-lg"
                          min="0"
                          step="0.1"
                        />

                        {/* Preset thicknesses */}
                        <div className="flex flex-wrap gap-2">
                          {[0.5, 1, 2, 3, 5, 8, 10, 15, 20].map((thickness) => (
                            <Button
                              key={thickness}
                              variant={selectedThickness === thickness ? "default" : "outline"}
                              size="sm"
                              onClick={() => setSelectedThickness(thickness)}
                            >
                              {thickness} mm
                            </Button>
                          ))}
                        </div>

                        <Button
                          size="lg"
                          className="w-full"
                          onClick={handleMaterialComplete}
                          disabled={!selectedThickness}
                        >
                          نمایش دستگاه‌های مناسب
                          <ArrowLeft className="mr-2 w-5 h-5" />
                        </Button>
                      </motion.div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            </AnimatePresence>
          )}

          {/* Step 2b: Power Selection (for engraving) */}
          {currentStep === 'power' && (
            <AnimatePresence mode="wait">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <Card className="border-2 shadow-xl">
                  <CardHeader className="bg-gradient-to-br from-orange-500 to-red-500 text-white">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-lg flex items-center justify-center">
                        <Zap className="w-6 h-6" />
                      </div>
                      <CardTitle className="text-2xl">بازه توان دستگاه</CardTitle>
                    </div>
                    <CardDescription className="text-white/90">
                      بازه توان مورد نیاز خود را مشخص کنید (وات)
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-8 space-y-8">
                    {/* Preset Power Ranges */}
                    <div>
                      <Label className="text-lg font-semibold mb-4 block">
                        انتخاب سریع:
                      </Label>
                      <div className="grid grid-cols-2 gap-3">
                        {[
                          { label: 'کم توان', min: 0, max: 100, desc: 'تا ۱۰۰ وات' },
                          { label: 'متوسط', min: 100, max: 500, desc: '۱۰۰-۵۰۰ وات' },
                          { label: 'پرقدرت', min: 500, max: 2000, desc: '۵۰۰-۲۰۰۰ وات' },
                          { label: 'فوق پرقدرت', min: 2000, max: 10000, desc: '۲۰۰۰+ وات' },
                        ].map((preset) => (
                          <Button
                            key={preset.label}
                            variant={
                              powerRange[0] === preset.min && powerRange[1] === preset.max
                                ? "default"
                                : "outline"
                            }
                            className="h-auto py-4 flex-col items-start"
                            onClick={() => setPowerRange([preset.min, preset.max])}
                          >
                            <div className="font-bold text-base">{preset.label}</div>
                            <div className="text-xs opacity-75 mt-1">{preset.desc}</div>
                          </Button>
                        ))}
                      </div>
                    </div>

                    {/* Custom Range Slider */}
                    <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 rounded-xl p-6 space-y-6">
                      <Label className="text-lg font-semibold">
                        یا بازه دلخواه را انتخاب کنید:
                      </Label>

                      {/* Current Selection Display */}
                      <div className="text-center bg-white dark:bg-gray-800 rounded-lg p-4 border-2 border-primary/20">
                        <div className="text-sm text-muted-foreground mb-1">بازه انتخابی</div>
                        <div className="text-2xl font-bold text-primary">
                          {powerRange[0].toLocaleString('fa-IR')} - {powerRange[1].toLocaleString('fa-IR')}
                          <span className="text-lg mr-2">وات</span>
                        </div>
                      </div>

                      {/* Dual Range Slider */}
                      <div className="space-y-3">
                        <Slider
                          value={powerRange}
                          onValueChange={(values) => setPowerRange([values[0]!, values[1]!])}
                          min={0}
                          max={10000}
                          step={50}
                          className="w-full"
                        />

                        <div className="flex justify-between text-xs text-muted-foreground px-1">
                          <span>۰ وات</span>
                          <span>۲,۵۰۰ وات</span>
                          <span>۵,۰۰۰ وات</span>
                          <span>۷,۵۰۰ وات</span>
                          <span>۱۰,۰۰۰ وات</span>
                        </div>
                      </div>

                      {/* Visual Range Indicator */}
                      <div className="relative h-10 bg-gradient-to-r from-green-200 via-yellow-200 to-red-200 dark:from-green-900 dark:via-yellow-900 dark:to-red-900 rounded-lg overflow-hidden">
                        <div
                          className="absolute top-0 bottom-0 bg-primary/30 border-x-4 border-primary"
                          style={{
                            left: `${(powerRange[0] / 10000) * 100}%`,
                            right: `${100 - (powerRange[1] / 10000) * 100}%`,
                          }}
                        />
                      </div>
                    </div>

                    {/* Submit Button */}
                    <Button size="lg" className="w-full group" onClick={handlePowerComplete}>
                      نمایش دستگاه‌های مناسب
                      <ArrowLeft className="mr-2 w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </div>
    </div>
  );
}
