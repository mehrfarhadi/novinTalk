// Types for Laser Device Management System

export interface Device {
  id: number;
  name: string;
  slug?: string;
  type: string;
  description?: string;
  weight?: number;
  length?: number;
  width?: number;
  height?: number;
  voltage?: string;
  image?: string;
  categoryId?: number;
  galleryId?: number;
  deviceTypeId?: number;
  isSparepart?: boolean;
  price?: number;
  createdAt: string;
  updatedAt: string;
  category?: DeviceCategory;
  gallery?: Gallery;
  deviceType?: DeviceType;
  models?: DeviceModel[];
  accessories?: DeviceAccessory[];              // تجهیزات همراه
  deviceGallery?: DeviceGallery[];
  tags?: DeviceTagRelation[];
}

export interface DeviceType {
  id: number;
  name: string;
  description?: string;
  image?: string;
  parentId?: number;
  createdAt: string;
  updatedAt: string;
  devices?: Device[];
  parent?: DeviceType;
  children?: DeviceType[];
  _count?: {
    devices: number;
    children: number;
  };
}

export interface DeviceModel {
  id: number;
  deviceId: number;
  modelName: string;
  powerWatt?: number;
  sourceType?: string;
  price?: number;
  workTemperatureMin?: number;
  workTemperatureMax?: number;
  humidityMin?: number;
  humidityMax?: number;
  laserWavelength?: string;
  coolingType?: string;
  additionalSpecs?: string;
  length?: number;                              // طول کارگیری در سانتیمتر
  width?: number;                               // عرض کارگیری در سانتیمتر
  controller?: string;                          // کنترلر دستگاه
  createdAt: string;
  updatedAt: string;
  device?: Device;
  materialCapabilities?: MaterialCapability[];
  applications?: DeviceModelApplication[];
  lensHeads?: LensHead[];
  coolingSystems?: CoolingSystem[];
  consumableGases?: ConsumableGas[];
  performance?: Performance;
}

export interface Material {
  id: number;
  materialName: string;
  createdAt: string;
  updatedAt: string;
  capabilities?: MaterialCapability[];
}

export interface MaterialCapability {
  id: number;
  modelId: number;
  materialId: number;
  minThickness?: number;
  maxThickness?: number;
  createdAt: string;
  updatedAt: string;
  model?: DeviceModel;
  material?: Material;
}

export interface LensHead {
  id: number;
  modelId: number;
  headModel?: string;
  lensSize?: string;
  createdAt: string;
  updatedAt: string;
  model?: DeviceModel;
}

export interface CoolingSystem {
  id: number;
  modelId: number;
  type: string;
  coolingTemperatureMin?: number;
  coolingTemperatureMax?: number;
  createdAt: string;
  updatedAt: string;
  model?: DeviceModel;
}

export interface ConsumableGas {
  id: number;
  modelId: number;
  gasType: string;
  createdAt: string;
  updatedAt: string;
  model?: DeviceModel;
}

export interface Performance {
  id: number;
  modelId: number;
  maxSpeedMeterPerMin?: number;
  maxAcceleration?: string;
  createdAt: string;
  updatedAt: string;
  model?: DeviceModel;
}

export interface DeviceModelApplication {
  id: number;
  deviceModelId: number;
  application: string;
  createdAt: string;
  updatedAt: string;
  deviceModel?: DeviceModel;
}

export interface DeviceAccessory {
  id: number;
  deviceId: number;                             // Changed from modelId to deviceId
  name: string;                                 // نام تجهیز
  brand?: string;                               // برند تجهیز
  createdAt: string;
  updatedAt: string;
  device?: Device;                              // Changed from model to device
}

// Create/Update DTOs
export interface CreateDeviceData {
  name: string;
  type: string;
  description?: string;
  weight?: number;
  length?: number;
  width?: number;
  height?: number;
  voltage?: string;
  image?: string;
  categoryId?: number;
  galleryId?: number;
  deviceTypeId?: number;
  accessories?: Array<{                         // تجهیزات همراه
    name: string;
    brand?: string;
  }>;
  tagIds?: number[];
  isSparepart?: boolean;
}

export interface CreateDeviceModelData {
  deviceId: number;
  modelName: string;
  powerWatt?: number;
  sourceType?: string;
  price?: number;
  workTemperatureMin?: number;
  workTemperatureMax?: number;
  humidityMin?: number;
  humidityMax?: number;
  laserWavelength?: string;
  coolingType?: string;
  additionalSpecs?: string;
  length?: number;                              // طول کارگیری در سانتیمتر
  width?: number;                               // عرض کارگیری در سانتیمتر
  controller?: string;                          // کنترلر دستگاه
  maxSpeedMeterPerMin?: number;
  maxAcceleration?: string;
  applications?: string[];
  materialCapabilities?: Array<{
    materialId: number;
    minThickness?: number;
    maxThickness?: number;
  }>;
}

export interface CreateDeviceTypeData {
  name: string;
  description?: string;
  image?: string;
  parentId?: number;
}

export interface CreateMaterialData {
  materialName: string;
}

// Filter and Search Types
export interface DeviceFilters {
  type?: string;
  deviceType?: string;
  minPower?: number;
  maxPower?: number;
  materialId?: number;
  application?: string;
  search?: string;
}

export interface DeviceSearchParams {
  page?: number;
  limit?: number;
  search?: string;
  type?: string;
  deviceType?: string;
  minPower?: number;
  maxPower?: number;
  materialId?: number;
  application?: string;
}

// Response Types
export interface DevicesResponse {
  devices: Device[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface DeviceModelsResponse {
  models: DeviceModel[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface MaterialsResponse {
  materials: Material[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface DeviceTypesResponse {
  deviceTypes: DeviceType[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface Gallery {
  id: number;
  title: string;
  description?: string;
  category?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  media?: GalleryMedia[];
  devices?: Device[];
}

export interface GalleryMedia {
  id: number;
  galleryId: number;
  mediaUrl: string;
  mediaType: string;
  altText?: string;
  order: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  gallery?: Gallery;
}

export interface DeviceGallery {
  id: number;
  deviceId: number;
  mediaUrl: string;
  mediaType: string;
  altText?: string;
  order: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  device?: Device;
}

export interface DeviceCategory {
  id: number;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
  devices?: Device[];
}

export interface DeviceTag {
  id: number;
  name: string;
  color?: string;
  createdAt: string;
  updatedAt: string;
  devices?: DeviceTagRelation[];
}

export interface DeviceTagRelation {
  id: number;
  deviceId: number;
  tagId: number;
  createdAt: string;
  device?: Device;
  tag?: DeviceTag;
}

export interface DeviceFormData {
  name: string;
  type: string;
  description: string;
  weight: string;
  length: string;
  width: string;
  height: string;
  voltage: string;
  image: string;
  categoryId: string;
  galleryId: string;
  deviceTypeId: string;
  tagIds: number[];
  isSparepart: boolean;
  accessories: Array<{
    name: string;
    brand: string;
  }>;
} 