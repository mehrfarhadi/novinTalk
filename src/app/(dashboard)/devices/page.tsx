"use client";

// Dashboard pages are client-side only, no need for dynamic config

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Combobox } from "@/components/ui/combobox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Pagination } from "@/components/ui/pagination";
import { toast } from "sonner";
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  MoreHorizontal, 
  Eye,
  Settings,
  Zap,
  Package,
  Thermometer,
  Gauge,
  Save,
  X,
  ArrowRight,
  Wrench,
  ArrowLeft
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDevices } from '@/hooks/useDevices';
import { RichTextEditor } from '@/components/RichTextEditor';
import { ImageUpload, uploadImageFile } from '@/components/ImageUpload';
import type { Device, DeviceModel, Material, DeviceType } from '@/types/devices';
import { DeviceTypeTree } from "@/components/DeviceTypeTree";
import { ExcelOperations } from "@/components/ExcelOperations";

interface DeviceFormData {
  name: string;
  slug: string;
  type: string;
  description: string;
  weight: string;
  length: string;
  width: string;
  height: string;
  voltage: string;
  image: string | File;
  deviceTypeId: string;
  galleryId: string;
  categoryId: string;
  tagIds: string[];
  isSparepart: boolean;
  accessories: Array<{
    name: string;
    brand?: string;
  }>;
}

interface DeviceTypeFormData {
  name: string;
  description: string;
  image: string | File;
  parentId: string;
}

export default function DevicesPage() {
  const {
    devices,
    models,
    materials,
    galleries,
    deviceTypes,
    loading,
    devicesPagination,
    modelsPagination,
    materialsPagination,
    fetchDevices,
    createDevice,
    updateDevice,
    deleteDevice,
    fetchDeviceModels,
    createDeviceModel,
    updateDeviceModel,
    deleteDeviceModel,
    fetchMaterials,
    createMaterial,
    fetchGalleries,
    createGallery,
    fetchDeviceTypes,
    createDeviceType,
    updateDeviceType,
    deleteDeviceType
  } = useDevices();

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState("all");
  const [activeTab, setActiveTab] = useState("devices");
  const [isLoading, setIsLoading] = useState(false);
  
  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [modelsPage, setModelsPage] = useState(1);
  const [materialsPage, setMaterialsPage] = useState(1);
  const [deviceTypesPage, setDeviceTypesPage] = useState(1);
  const ITEMS_PER_PAGE = 10;

  // Device Form
  const [showDeviceForm, setShowDeviceForm] = useState(false);
  const [editingDevice, setEditingDevice] = useState<Device | null>(null);
  const [deviceFormData, setDeviceFormData] = useState<DeviceFormData>({
    name: "",
    slug: "",
    type: "",
    description: "",
    weight: "",
    length: "",
    width: "",
    height: "",
    voltage: "",
    image: "",
    deviceTypeId: "",
    galleryId: "",
    categoryId: "",
    tagIds: [],
    isSparepart: false,
    accessories: [],
  });

  // Model Form (now includes power and materials)
  const [showModelForm, setShowModelForm] = useState(false);
  const [editingModel, setEditingModel] = useState<DeviceModel | null>(null);
  const [selectedDeviceId, setSelectedDeviceId] = useState<number | null>(null);
  const [formDeviceId, setFormDeviceId] = useState<number | null>(null);
  const [isSelectedDeviceSparepart, setIsSelectedDeviceSparepart] = useState(false);
  const [modelFormData, setModelFormData] = useState({
    deviceId: 0,
    modelName: "",
    powerWatt: "",
    sourceType: "",
    price: "",
    workTemperatureMin: "",
    workTemperatureMax: "",
    humidityMin: "",
    humidityMax: "",
    laserWavelength: "",
    coolingType: "",
    additionalSpecs: "",
    length: "",                              // طول کارگیری در سانتیمتر
    width: "",                               // عرض کارگیری در سانتیمتر
    controller: "",                          // کنترلر دستگاه
    maxSpeedMeterPerMin: "",
    maxAcceleration: "",
    applications: [] as string[],
    materialCapabilities: [] as Array<{
      materialId: string;
      minThickness: string;
      maxThickness: string;
    }>
  });

  // Material Form
  const [showMaterialForm, setShowMaterialForm] = useState(false);
  const [materialFormData, setMaterialFormData] = useState({
    materialName: ""
  });

  // Device Type Form
  const [showDeviceTypeForm, setShowDeviceTypeForm] = useState(false);
  const [editingDeviceType, setEditingDeviceType] = useState<DeviceType | null>(null);
  const [deviceTypeFormData, setDeviceTypeFormData] = useState<DeviceTypeFormData>({
    name: "",
    description: "",
    image: "",
    parentId: ""
  });

  useEffect(() => {
    fetchDevices({ page: currentPage, limit: ITEMS_PER_PAGE });
    fetchDeviceModels({ page: modelsPage, limit: ITEMS_PER_PAGE });
    fetchMaterials({ page: materialsPage, limit: ITEMS_PER_PAGE });
    fetchGalleries();
    fetchDeviceTypes();
  }, [currentPage, modelsPage, materialsPage]);

  const handleSearch = () => {
    setCurrentPage(1); // Reset to first page when searching
    fetchDevices({
      search: searchTerm,
      type: selectedType === "all" ? undefined : selectedType,
      page: 1,
      limit: ITEMS_PER_PAGE
    });
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleModelsPageChange = (page: number) => {
    setModelsPage(page);
  };

  const handleMaterialsPageChange = (page: number) => {
    setMaterialsPage(page);
  };

  // Device Form Handlers
  const handleDeviceInputChange = (field: string, value: string | string[] | File | boolean) => {
    setDeviceFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Accessory handlers
  const addAccessory = () => {
    setDeviceFormData(prev => ({
      ...prev,
      accessories: [...prev.accessories, { name: "", brand: "" }]
    }));
  };

  const removeAccessory = (index: number) => {
    setDeviceFormData(prev => ({
      ...prev,
      accessories: prev.accessories.filter((_, i) => i !== index)
    }));
  };

  const handleAccessoryChange = (index: number, field: string, value: string) => {
    setDeviceFormData(prev => ({
      ...prev,
      accessories: prev.accessories.map((accessory, i) => 
        i === index ? { ...accessory, [field]: value } : accessory
      )
    }));
  };

  const handleDeviceSubmit = async () => {
    try {
      let imageUrl = "";
      
      // Handle image upload if it's a File
      if (deviceFormData.image instanceof File) {
        const uploadedUrl = await uploadImageFile(deviceFormData.image, 'devices');
        if (uploadedUrl) {
          imageUrl = uploadedUrl;
        } else {
          toast.error('خطا در آپلود تصویر');
          return;
        }
      } else if (typeof deviceFormData.image === 'string') {
        imageUrl = deviceFormData.image;
      }

      const deviceData = {
        name: deviceFormData.name,
        slug: deviceFormData.slug,
        type: deviceFormData.type,
        description: deviceFormData.description,
        image: imageUrl,
        weight: deviceFormData.weight ? parseFloat(deviceFormData.weight) : undefined,
        length: deviceFormData.length ? parseFloat(deviceFormData.length) : undefined,
        width: deviceFormData.width ? parseFloat(deviceFormData.width) : undefined,
        height: deviceFormData.height ? parseFloat(deviceFormData.height) : undefined,
        voltage: deviceFormData.voltage,
        galleryId: deviceFormData.galleryId && deviceFormData.galleryId !== "none" ? parseInt(deviceFormData.galleryId) : undefined,
        deviceTypeId: deviceFormData.deviceTypeId ? parseInt(deviceFormData.deviceTypeId) : undefined,
        isSparepart: deviceFormData.isSparepart,
        accessories: deviceFormData.accessories.filter(acc => acc.name.trim() !== ""),
      };

      let device;
      if (editingDevice) {
        device = await updateDevice(editingDevice.id, deviceData);
      } else {
        device = await createDevice(deviceData);
      }

      if (device) {
        setShowDeviceForm(false);
        setEditingDevice(null);
        setDeviceFormData({
          name: "",
          slug: "",
          type: "",
          description: "",
          image: "",
          weight: "",
          length: "",
          width: "",
          height: "",
          voltage: "",
          galleryId: "",
          deviceTypeId: "",
          categoryId: "",
          tagIds: [],
          isSparepart: false,
          accessories: [],
        });
        const productType = deviceFormData.isSparepart ? "قطعه یدکی" : "محصول";
        toast.success(editingDevice ? `${productType} با موفقیت به‌روزرسانی شد!` : `${productType} با موفقیت ایجاد شد.${!deviceFormData.isSparepart ? " حالا می‌توانید مدل‌های مختلف اضافه کنید." : ""}`);
      }
    } catch (error) {
      const productType = deviceFormData.isSparepart ? "قطعه یدکی" : "محصول";
      toast.error(editingDevice ? `خطا در به‌روزرسانی ${productType}` : `خطا در ایجاد ${productType}`);
    }
  };

  // Model Form Handlers (now includes power and materials)
  const handleModelInputChange = (field: string, value: string | string[]) => {
    setModelFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const addApplication = () => {
    setModelFormData(prev => ({
      ...prev,
      applications: [...prev.applications, ""]
    }));
  };

  const removeApplication = (index: number) => {
    setModelFormData(prev => ({
      ...prev,
      applications: prev.applications.filter((_, i) => i !== index)
    }));
  };

  const handleApplicationChange = (index: number, value: string) => {
    setModelFormData(prev => ({
      ...prev,
      applications: prev.applications.map((app, i) => 
        i === index ? value : app
      )
    }));
  };

  const addMaterialCapability = () => {
    setModelFormData(prev => ({
      ...prev,
      materialCapabilities: [...prev.materialCapabilities, {
        materialId: "",
        minThickness: "",
        maxThickness: ""
      }]
    }));
  };

  const removeMaterialCapability = (index: number) => {
    setModelFormData(prev => ({
      ...prev,
      materialCapabilities: prev.materialCapabilities.filter((_, i) => i !== index)
    }));
  };

  const handleMaterialCapabilityChange = (index: number, field: string, value: string) => {
    setModelFormData(prev => ({
      ...prev,
      materialCapabilities: prev.materialCapabilities.map((cap, i) => 
        i === index ? { ...cap, [field]: value } : cap
      )
    }));
  };

  const handleModelSubmit = async () => {
    try {
      // Debug logging
      console.log('handleModelSubmit called');
      console.log('selectedDeviceId:', selectedDeviceId);
      console.log('formDeviceId:', formDeviceId);
      console.log('devices:', devices);
      console.log('modelFormData:', modelFormData);

      // Use selectedDeviceId or fallback to formDeviceId
      const deviceIdToUse = selectedDeviceId || formDeviceId;

      // Validation
      if (!deviceIdToUse) {
        toast.error("لطفاً یک دستگاه انتخاب کنید");
        return;
      }

      // Check if device exists in the current devices list
      const deviceExists = devices?.some(d => d.id === deviceIdToUse);
      if (!deviceExists) {
        console.error('Device not found in current devices list:', deviceIdToUse);
        toast.error("دستگاه انتخاب شده یافت نشد. لطفاً دوباره تلاش کنید.");
        return;
      }

      if (!modelFormData.modelName.trim()) {
        toast.error("نام مدل الزامی است");
        return;
      }

      // برای دستگاه‌های غیر قطعه یدکی، توان الزامی است
      if (!isSelectedDeviceSparepart && !modelFormData.powerWatt) {
        toast.error("توان برای دستگاه‌ها الزامی است");
        return;
      }

      const modelData = {
        deviceId: deviceIdToUse,
        modelName: modelFormData.modelName,
        powerWatt: modelFormData.powerWatt ? parseInt(modelFormData.powerWatt) : undefined,
        sourceType: modelFormData.sourceType,
        price: modelFormData.price ? parseFloat(modelFormData.price) : undefined,
        workTemperatureMin: modelFormData.workTemperatureMin ? parseFloat(modelFormData.workTemperatureMin) : undefined,
        workTemperatureMax: modelFormData.workTemperatureMax ? parseFloat(modelFormData.workTemperatureMax) : undefined,
        humidityMin: modelFormData.humidityMin ? parseFloat(modelFormData.humidityMin) : undefined,
        humidityMax: modelFormData.humidityMax ? parseFloat(modelFormData.humidityMax) : undefined,
        laserWavelength: modelFormData.laserWavelength,
        coolingType: modelFormData.coolingType,
        additionalSpecs: modelFormData.additionalSpecs,
        length: modelFormData.length ? parseFloat(modelFormData.length) : undefined,
        width: modelFormData.width ? parseFloat(modelFormData.width) : undefined,
        controller: modelFormData.controller || undefined,
        maxSpeedMeterPerMin: modelFormData.maxSpeedMeterPerMin ? parseFloat(modelFormData.maxSpeedMeterPerMin) : undefined,
        maxAcceleration: modelFormData.maxAcceleration || undefined,
        applications: modelFormData.applications.filter(app => app.trim() !== ""),
        materialCapabilities: modelFormData.materialCapabilities
          .filter(cap => cap.materialId && cap.minThickness && cap.maxThickness)
          .map(cap => ({
            materialId: parseInt(cap.materialId),
            minThickness: parseFloat(cap.minThickness),
            maxThickness: parseFloat(cap.maxThickness)
            }))
        };

      console.log('Submitting model data:', modelData);

      let model;
      if (editingModel) {
        model = await updateDeviceModel(editingModel.id, modelData);
      } else {
        model = await createDeviceModel(modelData);
      }
      
      if (model) {
        setShowModelForm(false);
        setEditingModel(null);
        setModelFormData({
          deviceId: 0,
            modelName: "",
          powerWatt: "",
          sourceType: "",
          price: "",
            workTemperatureMin: "",
            workTemperatureMax: "",
            humidityMin: "",
            humidityMax: "",
            laserWavelength: "",
            coolingType: "",
            additionalSpecs: "",
          length: "",
          width: "",
          controller: "",
          maxSpeedMeterPerMin: "",
          maxAcceleration: "",
          applications: [],
          materialCapabilities: []
        });
        setSelectedDeviceId(null);
        setFormDeviceId(null);
        toast.success(editingModel ? "مدل با موفقیت به‌روزرسانی شد!" : "مدل با موفقیت ایجاد شد!");
      }
    } catch (error) {
      console.error("Error creating/updating model:", error);
      toast.error(editingModel ? "خطا در به‌روزرسانی مدل" : "خطا در ایجاد مدل");
    }
  };

  // Model Edit and Delete Functions
  const handleEditModel = (model: DeviceModel) => {
    setEditingModel(model);
    setSelectedDeviceId(model.deviceId);
    setFormDeviceId(model.deviceId);
    setIsSelectedDeviceSparepart(model.device?.isSparepart || false);
    setModelFormData({
      deviceId: model.deviceId,
      modelName: model.modelName,
      powerWatt: model.powerWatt?.toString() || '',
      sourceType: model.sourceType || '',
      price: model.price?.toString() || '',
      workTemperatureMin: model.workTemperatureMin?.toString() || '',
      workTemperatureMax: model.workTemperatureMax?.toString() || '',
      humidityMin: model.humidityMin?.toString() || '',
      humidityMax: model.humidityMax?.toString() || '',
      laserWavelength: model.laserWavelength || '',
      coolingType: model.coolingType || '',
      additionalSpecs: model.additionalSpecs || '',
      length: model.length?.toString() || '',
      width: model.width?.toString() || '',
      controller: model.controller || '',
      maxSpeedMeterPerMin: model.performance?.maxSpeedMeterPerMin?.toString() || '',
      maxAcceleration: model.performance?.maxAcceleration || '',
      applications: (model.applications || []).map(app => app.application),
      materialCapabilities: (model.materialCapabilities || []).map(cap => ({
        materialId: cap.materialId.toString(),
        minThickness: cap.minThickness?.toString() || '',
        maxThickness: cap.maxThickness?.toString() || ''
      }))
    });
    setShowModelForm(true);
  };

  const handleDeleteModel = async (model: DeviceModel) => {
    if (confirm(`آیا مطمئن هستید که می‌خواهید مدل "${model.modelName}" را حذف کنید؟`)) {
      const success = await deleteDeviceModel(model.id);
      if (success) {
        toast.success("مدل با موفقیت حذف شد!");
      }
    }
  };

  // Material Form Handlers
  const handleMaterialSubmit = async () => {
    try {
      // Validation
      if (!materialFormData.materialName.trim()) {
        toast.error("نام متریال الزامی است");
        return;
      }

      const material = await createMaterial({ materialName: materialFormData.materialName.trim() });
      if (material) {
        setShowMaterialForm(false);
        setMaterialFormData({ materialName: "" });
        toast.success("متریال با موفقیت ایجاد شد!");
      }
    } catch (error) {
      console.error("Error creating material:", error);
      toast.error("خطا در ایجاد متریال");
    }
  };

  // Device Type Form Handlers
  const handleDeviceTypeSubmit = async () => {
    try {
      setIsLoading(true);
      
      let imageUrl: string | null = "";
      
      // Handle file upload if image is a File object
      if (deviceTypeFormData.image instanceof File) {
        imageUrl = await uploadImageFile(deviceTypeFormData.image, 'device-types');
        if (!imageUrl) {
          toast.error('خطا در آپلود تصویر');
        return;
        }
      } else if (typeof deviceTypeFormData.image === 'string') {
        imageUrl = deviceTypeFormData.image;
      }

      const dataToSend = {
        name: deviceTypeFormData.name,
        description: deviceTypeFormData.description || undefined,
        image: imageUrl || undefined,
        parentId: deviceTypeFormData.parentId || undefined
      };

      const url = editingDeviceType 
        ? `/api/devices/types/${editingDeviceType.id}`
        : '/api/devices/types';
      
      const method = editingDeviceType ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(dataToSend),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'خطا در عملیات');
      }

      toast.success(editingDeviceType ? 'نوع محصول با موفقیت ویرایش شد' : 'نوع محصول با موفقیت اضافه شد');
        setShowDeviceTypeForm(false);
      setDeviceTypeFormData({ name: "", description: "", image: "", parentId: "" });
        setEditingDeviceType(null);
      
      // Refresh data
      fetchDeviceTypes();
    } catch (error) {
      console.error('Error saving device type:', error);
      toast.error(error instanceof Error ? error.message : 'خطا در ذخیره نوع محصول');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditDeviceType = (deviceType: DeviceType) => {
    setEditingDeviceType(deviceType);
    setDeviceTypeFormData({
      name: deviceType.name,
      description: deviceType.description || "",
      image: deviceType.image || "",
      parentId: deviceType.parentId?.toString() || ""
    });
    setShowDeviceTypeForm(true);
  };

  const handleDeleteDeviceType = async (deviceType: DeviceType) => {
    if (confirm(`آیا مطمئن هستید که می‌خواهید نوع محصول "${deviceType.name}" را حذف کنید؟`)) {
      const success = await deleteDeviceType(deviceType.id);
      if (success) {
        toast.success("نوع محصول با موفقیت حذف شد!");
      }
    }
  };

  const handleAddChildDeviceType = (parentId: number) => {
    setDeviceTypeFormData({ 
      name: "", 
      description: "", 
      image: "", 
      parentId: parentId.toString() 
    });
    setEditingDeviceType(null);
    setShowDeviceTypeForm(true);
  };

  // Device Edit and Delete Functions
  const handleEditDevice = (device: Device) => {
    setEditingDevice(device);
    setDeviceFormData({
      name: device.name,
      slug: device.slug || "",
      type: device.type || "",
      description: device.description || "",
      image: device.image || "",
      weight: device.weight?.toString() || "",
      length: device.length?.toString() || "",
      width: device.width?.toString() || "",
      height: device.height?.toString() || "",
      voltage: device.voltage || "",
      galleryId: device.galleryId?.toString() || "",
      deviceTypeId: device.deviceTypeId?.toString() || "",
      categoryId: device.categoryId?.toString() || "",
      tagIds: device.tags?.map(tag => tag.tagId.toString()) || [],
      isSparepart: device.isSparepart || false,
      accessories: device.accessories?.map(acc => ({ name: acc.name, brand: acc.brand || "" })) || [],
    });
    setShowDeviceForm(true);
  };

  const handleDeleteDevice = async (device: Device) => {
    const productType = device.isSparepart ? "قطعه یدکی" : "محصول";
    if (confirm(`آیا مطمئن هستید که می‌خواهید ${productType} "${device.name}" را حذف کنید؟`)) {
      const success = await deleteDevice(device.id);
      if (success) {
        toast.success(`${productType} با موفقیت حذف شد!`);
      }
    }
  };

  // Add price update handler
  const handlePriceUpdate = async (updates: Array<{ id: number; price: number; type: 'model' }>) => {
    try {
      const response = await fetch('/api/devices/prices/bulk', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ updates }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'خطا در به‌روزرسانی قیمت‌ها');
      }

      const result = await response.json();
      
      // Refresh data
      fetchDevices({ page: currentPage, limit: ITEMS_PER_PAGE });
      fetchDeviceModels({ page: modelsPage, limit: ITEMS_PER_PAGE });

      return result;
    } catch (error) {
      console.error('Error updating prices:', error);
      throw error;
    }
  };

  // Add loading state
  if (loading && (!devices || devices.length === 0)) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-muted-foreground">در حال بارگذاری...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">مدیریت محصولات لیزر</h1>
          <p className="text-muted-foreground">مدیریت محصولات، مدل‌ها، توان‌ها و متریال‌ها</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={showDeviceForm} onOpenChange={(open) => {
            setShowDeviceForm(open);
            if (!open) {
              setEditingDevice(null);
              setDeviceFormData({
                name: "",
                slug: "",
                type: "",
                description: "",
                image: "",
                weight: "",
                length: "",
                width: "",
                height: "",
                voltage: "",
                galleryId: "",
                deviceTypeId: "",
                categoryId: "",
                tagIds: [],
                isSparepart: false,
                accessories: [],
              });
            }
          }}>
          <DialogTrigger asChild>
              <Button>
              <Plus className="mr-2 h-4 w-4" />
                افزودن محصول
            </Button>
          </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingDevice ? "ویرایش محصول" : "افزودن محصول جدید"}</DialogTitle>
              <DialogDescription>
                {editingDevice ? "اطلاعات محصول را ویرایش کنید" : "اطلاعات اصلی محصول را وارد کنید"}
              </DialogDescription>
            </DialogHeader>
            
              <div className="space-y-6">
                {/* چک‌باکس قطعه یدکی */}
                <div className="flex items-center space-x-2 space-x-reverse">
                  <input
                    type="checkbox"
                    id="isSparepart"
                    checked={deviceFormData.isSparepart}
                    onChange={(e) => handleDeviceInputChange("isSparepart", e.target.checked)}
                    className="w-4 h-4 text-primary bg-gray-100 border-gray-300 rounded focus:ring-primary"
                  />
                  <Label htmlFor="isSparepart" className="text-sm font-medium">
                    این محصول قطعه یدکی است
                  </Label>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="deviceName">نام محصول *</Label>
                    <Input
                      id="deviceName"
                      value={deviceFormData.name}
                      onChange={(e) => handleDeviceInputChange("name", e.target.value)}
                      placeholder={deviceFormData.isSparepart ? "مثال: لنز لیزر 50mm" : "مثال: دستگاه لیزر فیبر"}
                    />
                  </div>
                  <div>
                    <Label htmlFor="deviceType">نوع محصول *</Label>
                    <Select value={deviceFormData.deviceTypeId} onValueChange={(value) => handleDeviceInputChange("deviceTypeId", value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="انتخاب کنید" />
                      </SelectTrigger>
                      <SelectContent>
                        {(deviceTypes || []).map((deviceType) => (
                          <SelectItem key={deviceType.id} value={deviceType.id.toString()}>
                            {deviceType.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="deviceTypeText">نوع (متن آزاد)</Label>
                  <Input
                    id="deviceTypeText"
                    value={deviceFormData.type}
                    onChange={(e) => handleDeviceInputChange("type", e.target.value)}
                    placeholder={deviceFormData.isSparepart ? "مثال: لنز، آینه، فیلتر" : "مثال: فیبر 1000 وات"}
                  />
                </div>
                
                <div>
                  <Label htmlFor="deviceSlug">Slug (شناسه URL) *</Label>
                  <Input
                    id="deviceSlug"
                    value={deviceFormData.slug}
                    onChange={(e) => handleDeviceInputChange("slug", e.target.value)}
                    placeholder={deviceFormData.isSparepart ? "مثال: laser-lens-50mm" : "مثال: fiber-laser-device-1000w"}
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    شناسه منحصر به فرد برای URL محصول (فقط حروف، اعداد و خط تیره)
                  </p>
                </div>
                
                <ImageUpload
                  value={typeof deviceFormData.image === 'string' ? deviceFormData.image : ''}
                  onChange={(value) => handleDeviceInputChange("image", value)}
                  placeholder={deviceFormData.isSparepart ? "تصویر قطعه یدکی" : "تصویر دستگاه"}
                  category="devices"
                  uploadOnSubmit={true}
                />
                
                <div>
                  <Label>گالری محصول</Label>
                  <Select value={deviceFormData.galleryId} onValueChange={(value) => handleDeviceInputChange("galleryId", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="انتخاب گالری (اختیاری)" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">بدون گالری</SelectItem>
                      {(galleries || []).map((gallery) => (
                        <SelectItem key={gallery.id} value={gallery.id.toString()}>
                          {gallery.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label>توضیحات محصول</Label>
                  <RichTextEditor
                    value={deviceFormData.description}
                    onChange={(value) => handleDeviceInputChange("description", value)}
                    placeholder={deviceFormData.isSparepart ? "توضیحات کامل قطعه یدکی را وارد کنید..." : "توضیحات کامل دستگاه را وارد کنید..."}
                    className="mt-2"
                  />
                </div>
                
                {/* فیلدهای ابعاد و وزن فقط برای دستگاه‌ها */}
                {!deviceFormData.isSparepart && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="deviceWeight">وزن (کیلوگرم)</Label>
                        <Input
                          id="deviceWeight"
                          type="number"
                          value={deviceFormData.weight}
                          onChange={(e) => handleDeviceInputChange("weight", e.target.value)}
                          placeholder="1200"
                        />
                      </div>
                      <div>
                        <Label htmlFor="deviceVoltage">ولتاژ</Label>
                        <Input
                          id="deviceVoltage"
                          value={deviceFormData.voltage}
                          onChange={(e) => handleDeviceInputChange("voltage", e.target.value)}
                          placeholder="220V/380V"
                        />
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <Label htmlFor="deviceLength">طول (سانتی‌متر)</Label>
                        <Input
                          id="deviceLength"
                          type="number"
                          value={deviceFormData.length}
                          onChange={(e) => handleDeviceInputChange("length", e.target.value)}
                          placeholder="200"
                        />
                      </div>
                      <div>
                        <Label htmlFor="deviceWidth">عرض (سانتی‌متر)</Label>
                        <Input
                          id="deviceWidth"
                          type="number"
                          value={deviceFormData.width}
                          onChange={(e) => handleDeviceInputChange("width", e.target.value)}
                          placeholder="150"
                        />
                      </div>
                      <div>
                        <Label htmlFor="deviceHeight">ارتفاع (سانتی‌متر)</Label>
                        <Input
                          id="deviceHeight"
                          type="number"
                          value={deviceFormData.height}
                          onChange={(e) => handleDeviceInputChange("height", e.target.value)}
                          placeholder="180"
                        />
                      </div>
                    </div>
                  </>
                )}

                {/* تجهیزات همراه - Accessories */}
                <div>
                  <Label>تجهیزات همراه</Label>
                  <div className="space-y-2">
                    {deviceFormData.accessories.map((accessory, index) => (
                      <div key={index} className="flex gap-2">
                        <Input
                          value={accessory.name}
                          onChange={(e) => handleAccessoryChange(index, "name", e.target.value)}
                          placeholder="نام تجهیز"
                          className="flex-1"
                        />
                        <Input
                          value={accessory.brand || ""}
                          onChange={(e) => handleAccessoryChange(index, "brand", e.target.value)}
                          placeholder="برند (اختیاری)"
                          className="flex-1"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={() => removeAccessory(index)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                    <Button
                      type="button"
                      variant="outline"
                      onClick={addAccessory}
                      className="w-full"
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      افزودن تجهیز همراه
                    </Button>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-6">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowDeviceForm(false)}
                >
                  انصراف
                </Button>
                <Button
                  type="button"
                  onClick={handleDeviceSubmit}
                  disabled={loading}
                >
                  {loading ? (
                    <div className="flex items-center">
                      <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin mr-2"></div>
                      در حال ذخیره...
                </div>
                  ) : (
                    <div className="flex items-center">
                      <Save className="w-4 h-4 mr-2" />
                      {editingDevice ? "به‌روزرسانی دستگاه" : "ذخیره دستگاه"}
              </div>
            )}
                </Button>
                  </div>
            </DialogContent>
          </Dialog>

          <Dialog open={showMaterialForm} onOpenChange={setShowMaterialForm}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Plus className="mr-2 h-4 w-4" />
                      افزودن متریال
                    </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>افزودن متریال جدید</DialogTitle>
                <DialogDescription>
                  نام متریال جدید را وارد کنید
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4">
                <div>
                  <Label htmlFor="materialName">نام متریال *</Label>
                        <Input
                    id="materialName"
                    value={materialFormData.materialName}
                    onChange={(e) => setMaterialFormData({ materialName: e.target.value })}
                    placeholder="مثال: فولاد ضد زنگ"
                  />
                      </div>
                  </div>

              <div className="flex justify-end gap-2 pt-6">
              <Button
                type="button"
                variant="outline"
                  onClick={() => setShowMaterialForm(false)}
              >
                انصراف
              </Button>
                  <Button
                    type="button"
                  onClick={handleMaterialSubmit}
                  disabled={loading}
                >
                  {loading ? (
                    <div className="flex items-center">
                      <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin mr-2"></div>
                      در حال ذخیره...
                    </div>
                  ) : (
                    <div className="flex items-center">
                      <Save className="w-4 h-4 mr-2" />
                      ذخیره متریال
                    </div>
                  )}
                </Button>
            </div>
          </DialogContent>
        </Dialog>
        </div>
      </div>

      {/* Excel Operations Component */}
      <div className="mb-6">
        <ExcelOperations
          devices={devices || []}
          models={models || []}
          onPriceUpdate={handlePriceUpdate}
        />
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="devices" className="flex items-center gap-2">
            <Package className="h-4 w-4" />
            محصولات
          </TabsTrigger>
          <TabsTrigger value="models" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            مدل‌ها
          </TabsTrigger>
          <TabsTrigger value="materials" className="flex items-center gap-2">
            <Gauge className="h-4 w-4" />
            متریال‌ها
          </TabsTrigger>
          <TabsTrigger value="device-types" className="flex items-center gap-2">
            <Thermometer className="h-4 w-4" />
            انواع محصول
          </TabsTrigger>
        </TabsList>

        <TabsContent value="devices" className="space-y-6">
          <div className="flex justify-between items-center">
            <div className="flex gap-4">
              <Input
                placeholder="جستجو در محصولات..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-64"
              />
              <Select value={selectedType} onValueChange={setSelectedType}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="نوع محصول" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">همه انواع</SelectItem>
                  <SelectItem value="fiber">فیبر</SelectItem>
                  <SelectItem value="co2">CO2</SelectItem>
                  <SelectItem value="yag">YAG</SelectItem>
                  <SelectItem value="sparepart">قطعات یدکی</SelectItem>
                </SelectContent>
              </Select>
              <Button onClick={handleSearch}>جستجو</Button>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>محصولات لیزر</CardTitle>
              <CardDescription>
                لیست تمام محصولات و قطعات یدکی موجود در سیستم
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>نام محصول</TableHead>
                    <TableHead>نوع</TableHead>
                    <TableHead>توضیحات</TableHead>
                    <TableHead>ابعاد</TableHead>
                    <TableHead>گالری</TableHead>
                    <TableHead>مدل‌ها</TableHead>
                    <TableHead>عملیات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(devices || []).map((device) => (
                    <TableRow key={device.id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          {device.name}
                          {device.isSparepart && (
                            <Badge variant="secondary" className="text-xs">
                              قطعه یدکی
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{device.type}</Badge>
                      </TableCell>
                      <TableCell className="max-w-xs truncate">
                        {device.description || "-"}
                      </TableCell>
                      <TableCell>
                        {device.length && device.width && device.height
                          ? `${device.length}×${device.width}×${device.height} cm`
                          : "-"}
                      </TableCell>
                      <TableCell>
                        {device.gallery ? (
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-xs">
                              {device.gallery.title}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              ({(device.gallery.media || []).length} تصویر)
                            </span>
                          </div>
                        ) : (
                          <span className="text-muted-foreground text-sm">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedDeviceId(device.id)}
                            className="text-blue-600 hover:text-blue-700"
                          >
                            <Eye className="w-3 h-3 mr-1" />
                            {(device.models || []).length} مدل
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedDeviceId(device.id);
                              setFormDeviceId(device.id);
                              setIsSelectedDeviceSparepart(device.isSparepart || false);
                              setShowModelForm(true);
                            }}
                          >
                            <Plus className="w-3 h-3 mr-1" />
                            افزودن مدل
                          </Button>
                        </div>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>
                              <Eye className="mr-2 h-4 w-4" />
                              مشاهده
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleEditDevice(device)}>
                              <Edit className="mr-2 h-4 w-4" />
                              ویرایش
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-red-600" onClick={() => handleDeleteDevice(device)}>
                              <Trash2 className="mr-2 h-4 w-4" />
                              حذف
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              
              {/* Pagination for devices */}
              {devicesPagination && (
                <div className="mt-6">
                  <Pagination
                    currentPage={devicesPagination.page}
                    totalPages={devicesPagination.pages}
                    onPageChange={handlePageChange}
                    total={devicesPagination.total}
                    limit={devicesPagination.limit}
                  />
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="models" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>مدل‌های دستگاه</CardTitle>
              <CardDescription>
              لیست تمام مدل‌های محصولات
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>نام مدل</TableHead>
                    <TableHead>دستگاه</TableHead>
                    <TableHead>طول موج</TableHead>
                    <TableHead>دمای کاری</TableHead>
                    <TableHead>کاربردها</TableHead>
                    <TableHead>توان‌ها</TableHead>
                    <TableHead>عملیات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(models || []).map((model) => (
                    <TableRow key={model.id}>
                      <TableCell className="font-medium">{model.modelName}</TableCell>
                      <TableCell>
                        <Button
                          variant="link"
                          className="p-0 h-auto text-blue-600 hover:text-blue-700"
                          onClick={() => setSelectedDeviceId(model.deviceId)}
                        >
                          {model.device?.name || "-"}
                        </Button>
                      </TableCell>
                      <TableCell>{model.laserWavelength || "-"}</TableCell>
                      <TableCell>
                        {model.workTemperatureMin && model.workTemperatureMax
                          ? `${model.workTemperatureMin}°C - ${model.workTemperatureMax}°C`
                          : "-"}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {(model.applications || []).length > 0 ? (
                            (model.applications || []).slice(0, 2).map((app, index) => (
                              <Badge key={index} variant="secondary" className="text-xs">
                                {app.application}
                              </Badge>
                            ))
                          ) : (
                            <span className="text-muted-foreground text-sm">-</span>
                          )}
                          {(model.applications || []).length > 2 && (
                            <Badge variant="outline" className="text-xs">
                              +{(model.applications || []).length - 2}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">
                            {model.powerWatt ? `${model.powerWatt}W` : 'نامشخص'}
                          </Badge>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEditModel(model)}
                          >
                            <Edit className="w-3 h-3 mr-1" />
                            ویرایش مدل
                          </Button>
                        </div>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>
                              <Eye className="mr-2 h-4 w-4" />
                              مشاهده
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleEditModel(model)}>
                              <Edit className="mr-2 h-4 w-4" />
                              ویرایش
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-red-600" onClick={() => handleDeleteModel(model)}>
                              <Trash2 className="mr-2 h-4 w-4" />
                              حذف
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              
              {/* Pagination for models */}
              {modelsPagination && (
                <div className="mt-6">
                  <Pagination
                    currentPage={modelsPage}
                    totalPages={modelsPagination.pages}
                    onPageChange={handleModelsPageChange}
                    total={modelsPagination.total}
                    limit={ITEMS_PER_PAGE}
                  />
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="materials" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>متریال‌ها</CardTitle>
              <CardDescription>
                لیست تمام متریال‌های قابل برش
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>نام متریال</TableHead>
                    <TableHead>تعداد کاربرد</TableHead>
                    <TableHead>عملیات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(materials || []).map((material) => (
                    <TableRow key={material.id}>
                      <TableCell className="font-medium">{material.materialName}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{(material.capabilities || []).length} کاربرد</Badge>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>
                              <Eye className="mr-2 h-4 w-4" />
                              مشاهده
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Edit className="mr-2 h-4 w-4" />
                              ویرایش
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-red-600">
                              <Trash2 className="mr-2 h-4 w-4" />
                              حذف
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              
              {/* Pagination for materials */}
              {materialsPagination && (
                <div className="mt-6">
                  <Pagination
                    currentPage={materialsPagination.page}
                    totalPages={materialsPagination.pages}
                    onPageChange={handleMaterialsPageChange}
                    total={materialsPagination.total}
                    limit={materialsPagination.limit}
                  />
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="device-types" className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-medium">انواع محصول</h3>
              <p className="text-sm text-muted-foreground">
                انواع مختلف محصولات لیزر را مدیریت کنید
              </p>
            </div>
            <Dialog open={showDeviceTypeForm} onOpenChange={(open) => {
              setShowDeviceTypeForm(open);
              if (!open) {
                setEditingDeviceType(null);
                setDeviceTypeFormData({ name: "", description: "", image: "", parentId: "" });
              }
            }}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  افزودن نوع محصول
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>
                    {editingDeviceType ? "ویرایش نوع محصول" : "افزودن نوع محصول جدید"}
                  </DialogTitle>
                  <DialogDescription>
                    {editingDeviceType 
                      ? "اطلاعات نوع محصول را ویرایش کنید"
                      : "نوع جدیدی از محصولات لیزر اضافه کنید"
                    }
                  </DialogDescription>
                </DialogHeader>
                
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="deviceTypeName">نام نوع محصول *</Label>
                    <Input
                      id="deviceTypeName"
                      value={deviceTypeFormData.name}
                      onChange={(e) => setDeviceTypeFormData(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="مثال: فیبر، CO2، UV، لنز، آینه"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="deviceTypeDescription">توضیحات</Label>
                    <Textarea
                      id="deviceTypeDescription"
                      value={deviceTypeFormData.description}
                      onChange={(e) => setDeviceTypeFormData(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="توضیحات نوع محصول..."
                      rows={3}
                    />
                </div>

                  <ImageUpload
                    value={typeof deviceTypeFormData.image === 'string' ? deviceTypeFormData.image : ''}
                    onChange={(value) => setDeviceTypeFormData(prev => ({ ...prev, image: value }))}
                    placeholder="تصویر نوع محصول"
                    category="device-types"
                    uploadOnSubmit={true}
                  />

              <div>
                    <Label htmlFor="parentDeviceType">نوع محصول والد</Label>
                    <Select 
                      value={deviceTypeFormData.parentId} 
                      onValueChange={(value) => setDeviceTypeFormData(prev => ({ 
                        ...prev, 
                        parentId: value === "none" ? "" : value 
                      }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="انتخاب والد (اختیاری)" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">بدون والد (سطح اول)</SelectItem>
                        {(deviceTypes || [])
                          .filter(dt => editingDeviceType ? dt.id !== editingDeviceType.id : true)
                          .map((deviceType) => (
                            <SelectItem key={deviceType.id} value={deviceType.id.toString()}>
                              {deviceType.name}
                              {deviceType.parent && ` (زیر ${deviceType.parent.name})`}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-6">
            <Button
              type="button"
              variant="outline"
                    onClick={() => setShowDeviceTypeForm(false)}
            >
              انصراف
            </Button>
            <Button
              type="button"
                    onClick={handleDeviceTypeSubmit}
              disabled={loading}
            >
              {loading ? (
                <div className="flex items-center">
                  <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin mr-2"></div>
                  در حال ذخیره...
                </div>
              ) : (
                <div className="flex items-center">
                  <Save className="w-4 h-4 mr-2" />
                        ذخیره نوع محصول
                </div>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
          </div>

          <DeviceTypeTree
            deviceTypes={deviceTypes || []}
            onEdit={handleEditDeviceType}
            onDelete={handleDeleteDeviceType}
            onAddChild={handleAddChildDeviceType}
          />
        </TabsContent>
      </Tabs>

      {/* Model Form Dialog */}
      <Dialog open={showModelForm} onOpenChange={(open) => {
        setShowModelForm(open);
        if (!open) {
          setEditingModel(null);
          setFormDeviceId(null);
          setIsSelectedDeviceSparepart(false);
          setModelFormData({
            deviceId: 0,
            modelName: "",
            powerWatt: "",
            sourceType: "",
            price: "",
            workTemperatureMin: "",
            workTemperatureMax: "",
            humidityMin: "",
            humidityMax: "",
            laserWavelength: "",
            coolingType: "",
            additionalSpecs: "",
            length: "",
            width: "",
            controller: "",
            maxSpeedMeterPerMin: "",
            maxAcceleration: "",
            applications: [],
            materialCapabilities: []
          });
        }
      }}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingModel ? "ویرایش مدل" : "افزودن مدل جدید"}
            </DialogTitle>
            <DialogDescription>
              {editingModel 
                ? "اطلاعات مدل را ویرایش کنید"
                : "مدل جدیدی برای دستگاه اضافه کنید"
              }
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6">
            {/* Basic Info */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="modelName">نام مدل *</Label>
                <Input
                  id="modelName"
                  value={modelFormData.modelName}
                  onChange={(e) => handleModelInputChange("modelName", e.target.value)}
                  placeholder="مثال: FL-1000"
                />
              </div>
              <div>
                <Label htmlFor="deviceSelect">دستگاه *</Label>
                <Select 
                  value={formDeviceId?.toString() || ""} 
                  onValueChange={(value) => {
                    const deviceId = parseInt(value);
                    const selectedDevice = devices?.find(d => d.id === deviceId);
                    setFormDeviceId(deviceId);
                    setIsSelectedDeviceSparepart(selectedDevice?.isSparepart || false);
                    handleModelInputChange("deviceId", deviceId.toString());
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="انتخاب دستگاه" />
                  </SelectTrigger>
                  <SelectContent>
                    {(devices || []).map((device) => (
                      <SelectItem key={device.id} value={device.id.toString()}>
                        {device.name} {device.isSparepart ? '(قطعه یدکی)' : ''}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="powerWatt">توان (وات) {!isSelectedDeviceSparepart ? "*" : "(اختیاری)"}</Label>
                <Input
                  id="powerWatt"
                  type="number"
                  value={modelFormData.powerWatt}
                  onChange={(e) => handleModelInputChange("powerWatt", e.target.value)}
                  placeholder={isSelectedDeviceSparepart ? "مثال: 50" : "1000"}
                />
              </div>
              <div>
                <Label htmlFor="price">قیمت (تومان)</Label>
                <Input
                  id="price"
                  type="number"
                  value={modelFormData.price}
                  onChange={(e) => handleModelInputChange("price", e.target.value)}
                  placeholder="50000000"
                />
              </div>
              {!isSelectedDeviceSparepart && (
                <div>
                  <Label htmlFor="laserWavelength">طول موج لیزر</Label>
                  <Input
                    id="laserWavelength"
                    value={modelFormData.laserWavelength}
                    onChange={(e) => handleModelInputChange("laserWavelength", e.target.value)}
                    placeholder="1064nm"
                  />
                </div>
              )}
            </div>

            {!isSelectedDeviceSparepart && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="sourceType">نوع منبع</Label>
                  <Input
                    id="sourceType"
                    value={modelFormData.sourceType}
                    onChange={(e) => handleModelInputChange("sourceType", e.target.value)}
                    placeholder="فیبر"
                  />
                </div>
                <div>
                  <Label htmlFor="coolingType">نوع خنک‌کننده</Label>
                  <Input
                    id="coolingType"
                    value={modelFormData.coolingType}
                    onChange={(e) => handleModelInputChange("coolingType", e.target.value)}
                    placeholder="آب"
                  />
                </div>
              </div>
            )}

            {/* ابعاد کارگیری و کنترلر */}
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="length">طول کارگیری (سانتی‌متر)</Label>
                <Input
                  id="length"
                  type="number"
                  value={modelFormData.length}
                  onChange={(e) => handleModelInputChange("length", e.target.value)}
                  placeholder="100"
                />
              </div>
              <div>
                <Label htmlFor="width">عرض کارگیری (سانتی‌متر)</Label>
                <Input
                  id="width"
                  type="number"
                  value={modelFormData.width}
                  onChange={(e) => handleModelInputChange("width", e.target.value)}
                  placeholder="80"
                />
              </div>
              <div>
                <Label htmlFor="controller">کنترلر دستگاه</Label>
                <Input
                  id="controller"
                  value={modelFormData.controller}
                  onChange={(e) => handleModelInputChange("controller", e.target.value)}
                  placeholder="RDC6442G"
                />
              </div>
            </div>

            {/* Temperature Range */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="workTemperatureMin">حداقل دمای کاری (°C)</Label>
                <Input
                  id="workTemperatureMin"
                  type="number"
                  value={modelFormData.workTemperatureMin}
                  onChange={(e) => handleModelInputChange("workTemperatureMin", e.target.value)}
                  placeholder="10"
                />
              </div>
              <div>
                <Label htmlFor="workTemperatureMax">حداکثر دمای کاری (°C)</Label>
                <Input
                  id="workTemperatureMax"
                  type="number"
                  value={modelFormData.workTemperatureMax}
                  onChange={(e) => handleModelInputChange("workTemperatureMax", e.target.value)}
                  placeholder="40"
                />
              </div>
            </div>

            {/* Humidity Range */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="humidityMin">حداقل رطوبت (%)</Label>
                <Input
                  id="humidityMin"
                  type="number"
                  value={modelFormData.humidityMin}
                  onChange={(e) => handleModelInputChange("humidityMin", e.target.value)}
                  placeholder="20"
                />
              </div>
              <div>
                <Label htmlFor="humidityMax">حداکثر رطوبت (%)</Label>
                <Input
                  id="humidityMax"
                  type="number"
                  value={modelFormData.humidityMax}
                  onChange={(e) => handleModelInputChange("humidityMax", e.target.value)}
                  placeholder="80"
                />
              </div>
            </div>

            {/* Performance Fields - فقط برای دستگاه‌ها */}
            {!isSelectedDeviceSparepart && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="maxSpeedMeterPerMin">حداکثر سرعت (متر در دقیقه)</Label>
                  <Input
                    id="maxSpeedMeterPerMin"
                    type="number"
                    step="0.1"
                    value={modelFormData.maxSpeedMeterPerMin}
                    onChange={(e) => handleModelInputChange("maxSpeedMeterPerMin", e.target.value)}
                    placeholder="120"
                  />
                </div>
                <div>
                  <Label htmlFor="maxAcceleration">حداکثر شتاب</Label>
                  <Input
                    id="maxAcceleration"
                    type="number"
                    step="0.001"
                    value={modelFormData.maxAcceleration}
                    onChange={(e) => handleModelInputChange("maxAcceleration", e.target.value)}
                    placeholder="2.500"
                  />
                </div>
              </div>
            )}

            {/* Applications */}
            <div>
              <Label>کاربردها {isSelectedDeviceSparepart && "(اختیاری)"}</Label>
              <div className="space-y-2">
                {modelFormData.applications.map((app, index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      value={app}
                      onChange={(e) => handleApplicationChange(index, e.target.value)}
                      placeholder={isSelectedDeviceSparepart ? "مثال: تعمیر دستگاه لیزر" : "مثال: برش فلزات"}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => removeApplication(index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  onClick={addApplication}
                  className="w-full"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  افزودن کاربرد
                </Button>
              </div>
            </div>

            {/* Material Capabilities - فقط برای دستگاه‌ها */}
            {!isSelectedDeviceSparepart && (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <Label className="text-base font-medium">قابلیت‌های متریال</Label>
                  <Badge variant="secondary" className="text-xs">
                    {modelFormData.materialCapabilities.length} متریال
                  </Badge>
                </div>
                <div className="space-y-3">
                  {modelFormData.materialCapabilities.length === 0 && (
                    <div className="p-6 text-center border-2 border-dashed border-muted-foreground/25 rounded-lg">
                      <Wrench className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground mb-3">
                        هنوز هیچ متریالی اضافه نشده است
                      </p>
                      <p className="text-xs text-muted-foreground">
                        برای شروع، روی دکمه زیر کلیک کنید
                      </p>
                    </div>
                  )}
                  
                  {modelFormData.materialCapabilities.map((capability, index) => (
                    <div key={index} className="grid grid-cols-4 gap-2 p-4 border rounded-lg bg-muted/50 hover:bg-muted/70 transition-colors">
                      <div>
                        <Label className="text-xs font-medium text-muted-foreground mb-1 block">متریال</Label>
                        <Combobox
                          value={capability.materialId}
                          onValueChange={(value) => handleMaterialCapabilityChange(index, "materialId", value)}
                          options={(materials || []).map((material) => ({
                            value: material.id.toString(),
                            label: material.materialName,
                            description: material.capabilities ? `${material.capabilities.length} کاربرد` : undefined
                          }))}
                          placeholder="انتخاب متریال"
                          emptyText="متریالی یافت نشد"
                          className="w-full"
                        />
                      </div>
                      <div>
                        <Label className="text-xs font-medium text-muted-foreground mb-1 block">حداقل ضخامت (mm)</Label>
                        <Input
                          type="number"
                          value={capability.minThickness}
                          onChange={(e) => handleMaterialCapabilityChange(index, "minThickness", e.target.value)}
                          placeholder="0.5"
                          step="0.1"
                          min="0"
                        />
                      </div>
                      <div>
                        <Label className="text-xs font-medium text-muted-foreground mb-1 block">حداکثر ضخامت (mm)</Label>
                        <Input
                          type="number"
                          value={capability.maxThickness}
                          onChange={(e) => handleMaterialCapabilityChange(index, "maxThickness", e.target.value)}
                          placeholder="20"
                          step="0.1"
                          min="0"
                        />
                      </div>
                      <div className="flex items-end">
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={() => removeMaterialCapability(index)}
                          className="hover:bg-destructive hover:text-destructive-foreground"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    onClick={addMaterialCapability}
                    className="w-full"
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    افزودن قابلیت متریال
                  </Button>
                </div>
              </div>
            )}

            {/* Additional Specs */}
            <div>
              <Label htmlFor="additionalSpecs">مشخصات اضافی</Label>
              <Textarea
                id="additionalSpecs"
                value={modelFormData.additionalSpecs}
                onChange={(e) => handleModelInputChange("additionalSpecs", e.target.value)}
                placeholder="سایر مشخصات فنی..."
                rows={3}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowModelForm(false)}
            >
              انصراف
            </Button>
            <Button
              type="button"
              onClick={handleModelSubmit}
              disabled={loading}
            >
              {loading ? (
                <div className="flex items-center">
                  <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin mr-2"></div>
                  در حال ذخیره...
                </div>
              ) : (
                <div className="flex items-center">
                  <Save className="w-4 h-4 mr-2" />
                  {editingModel ? "به‌روزرسانی مدل" : "ذخیره مدل"}
                </div>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Device Models View Dialog */}
      <Dialog open={selectedDeviceId !== null && !showModelForm} onOpenChange={(open) => {
        if (!open) {
          setSelectedDeviceId(null);
        }
      }}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              مدل‌های {devices?.find(d => d.id === selectedDeviceId)?.name}
            </DialogTitle>
            <DialogDescription>
              لیست تمام مدل‌های این دستگاه
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <div className="text-sm text-muted-foreground">
                {models?.filter(m => m.deviceId === selectedDeviceId).length || 0} مدل موجود
              </div>
              <Button
                onClick={() => {
                  setFormDeviceId(selectedDeviceId);
                  setShowModelForm(true);
                }}
              >
                <Plus className="mr-2 h-4 w-4" />
                افزودن مدل جدید
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {models?.filter(m => m.deviceId === selectedDeviceId).map((model) => (
                <Card key={model.id} className="relative">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{model.modelName}</CardTitle>
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEditModel(model)}
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDeleteModel(model)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="font-medium">توان:</span> {model.powerWatt}W
                      </div>
                      {model.price && (
                        <div>
                          <span className="font-medium">قیمت:</span> {Number(model.price).toLocaleString('fa-IR')} تومان
                        </div>
                      )}
                      {model.laserWavelength && (
                        <div>
                          <span className="font-medium">طول موج:</span> {model.laserWavelength}
                        </div>
                      )}
                      {model.sourceType && (
                        <div>
                          <span className="font-medium">نوع منبع:</span> {model.sourceType}
                        </div>
                      )}
                    </div>
                    
                    {(model.workTemperatureMin || model.workTemperatureMax) && (
                      <div className="text-sm">
                        <span className="font-medium">دمای کاری:</span> 
                        {model.workTemperatureMin}°C - {model.workTemperatureMax}°C
                      </div>
                    )}

                    {model.applications && model.applications.length > 0 && (
                      <div>
                        <div className="text-sm font-medium mb-1">کاربردها:</div>
                        <div className="flex flex-wrap gap-1">
                          {model.applications.slice(0, 3).map((app, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {app.application}
                            </Badge>
                          ))}
                          {model.applications.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{model.applications.length - 3}
                            </Badge>
                          )}
                        </div>
                      </div>
                    )}

                    {model.materialCapabilities && model.materialCapabilities.length > 0 && (
                      <div>
                        <div className="text-sm font-medium mb-1">متریال‌ها:</div>
                        <div className="flex flex-wrap gap-1">
                          {model.materialCapabilities.slice(0, 3).map((capability, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {capability.material?.materialName}
                            </Badge>
                          ))}
                          {model.materialCapabilities.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{model.materialCapabilities.length - 3}
                            </Badge>
                          )}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>

            {models?.filter(m => m.deviceId === selectedDeviceId).length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <Settings className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>هنوز مدلی برای این دستگاه تعریف نشده است</p>
                <Button
                  className="mt-4"
                  onClick={() => {
                    setFormDeviceId(selectedDeviceId);
                    setShowModelForm(true);
                  }}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  افزودن اولین مدل
                </Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
} 