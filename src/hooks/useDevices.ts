import { useState, useCallback } from 'react'
import { toast } from 'sonner'
import type { Device, DeviceModel, Material, Gallery, DeviceType, CreateDeviceData, CreateDeviceModelData, CreateMaterialData, CreateDeviceTypeData, DeviceSearchParams } from '@/types/devices'

interface UseDevicesReturn {
  // State
  devices: Device[] | null
  models: DeviceModel[] | null
  materials: Material[] | null
  galleries: Gallery[] | null
  deviceTypes: DeviceType[] | null
  loading: boolean
  error: string | null
  devicesPagination: {
    page: number
    limit: number
    total: number
    pages: number
  } | null
  modelsPagination: {
    page: number
    limit: number
    total: number
    pages: number
  } | null
  materialsPagination: {
    page: number
    limit: number
    total: number
    pages: number
  } | null

  // Device Functions
  fetchDevices: (params?: DeviceSearchParams) => Promise<void>
  createDevice: (data: CreateDeviceData) => Promise<Device | null>
  updateDevice: (id: number, data: Partial<CreateDeviceData>) => Promise<Device | null>
  deleteDevice: (id: number) => Promise<boolean>

  // Device Model Functions
  fetchDeviceModels: (params?: DeviceSearchParams) => Promise<void>
  createDeviceModel: (data: CreateDeviceModelData) => Promise<DeviceModel | null>
  updateDeviceModel: (id: number, data: Partial<CreateDeviceModelData>) => Promise<DeviceModel | null>
  deleteDeviceModel: (id: number) => Promise<boolean>

  // Material Functions
  fetchMaterials: (params?: DeviceSearchParams) => Promise<void>
  createMaterial: (data: CreateMaterialData) => Promise<Material | null>
  updateMaterial: (id: number, data: Partial<CreateMaterialData>) => Promise<Material | null>
  deleteMaterial: (id: number) => Promise<boolean>

  // Gallery Functions
  fetchGalleries: () => Promise<void>
  createGallery: (data: any) => Promise<Gallery | null>

  // Device Type Functions
  fetchDeviceTypes: () => Promise<void>
  createDeviceType: (data: CreateDeviceTypeData) => Promise<DeviceType | null>
  updateDeviceType: (id: number, data: Partial<CreateDeviceTypeData>) => Promise<DeviceType | null>
  deleteDeviceType: (id: number) => Promise<boolean>
}

export const useDevices = (): UseDevicesReturn => {
  const [devices, setDevices] = useState<Device[] | null>(null)
  const [models, setModels] = useState<DeviceModel[] | null>(null)
  const [materials, setMaterials] = useState<Material[] | null>(null)
  const [galleries, setGalleries] = useState<Gallery[] | null>(null)
  const [deviceTypes, setDeviceTypes] = useState<DeviceType[] | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [devicesPagination, setDevicesPagination] = useState<{
    page: number
    limit: number
    total: number
    pages: number
  } | null>(null)
  const [modelsPagination, setModelsPagination] = useState<{
    page: number
    limit: number
    total: number
    pages: number
  } | null>(null)
  const [materialsPagination, setMaterialsPagination] = useState<{
    page: number
    limit: number
    total: number
    pages: number
  } | null>(null)

  // Helper function for API calls
  const apiCall = useCallback(async <T>(
    url: string,
    options: RequestInit = {}
  ): Promise<T | null> => {
    try {
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`)
      }

      return await response.json()
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'خطای ناشناخته'
      setError(errorMessage)
      console.error('API Error:', err)
      toast.error(errorMessage)
      return null
    }
  }, [])

  // Device Functions
  const fetchDevices = useCallback(async (params?: DeviceSearchParams) => {
    setLoading(true)
    setError(null)
    
    try {
      const searchParams = new URLSearchParams()
      if (params?.search) searchParams.append('search', params.search)
      if (params?.type) searchParams.append('type', params.type)
      if (params?.deviceType) searchParams.append('deviceType', params.deviceType)
      if (params?.page) searchParams.append('page', params.page.toString())
      if (params?.limit) searchParams.append('limit', params.limit.toString())

      const url = `/api/devices${searchParams.toString() ? `?${searchParams.toString()}` : ''}`
      const response = await apiCall<{ devices: Device[]; pagination: any }>(url)
      
      if (response) {
        setDevices(response.devices || [])
        setDevicesPagination(response.pagination || null)
      }
    } finally {
      setLoading(false)
    }
  }, [apiCall])

  const createDevice = useCallback(async (data: CreateDeviceData): Promise<Device | null> => {
    setLoading(true)
    setError(null)

    try {
      const result = await apiCall<Device>('/api/devices', {
        method: 'POST',
        body: JSON.stringify(data),
      })

      if (result) {
        setDevices(prev => prev ? [result, ...prev] : [result])
        return result
      }
      return null
    } finally {
      setLoading(false)
    }
  }, [apiCall])

  const updateDevice = useCallback(async (id: number, data: Partial<CreateDeviceData>): Promise<Device | null> => {
    setLoading(true)
    setError(null)

    try {
      const result = await apiCall<Device>(`/api/devices/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      })

      if (result) {
        setDevices(prev => 
          prev ? prev.map(device => device.id === id ? result : device) : [result]
        )
        return result
      }
      return null
    } finally {
      setLoading(false)
    }
  }, [apiCall])

  const deleteDevice = useCallback(async (id: number): Promise<boolean> => {
    setLoading(true)
    setError(null)

    try {
      const result = await apiCall<{ success: boolean }>(`/api/devices/${id}`, {
        method: 'DELETE',
      })

      if (result?.success) {
        setDevices(prev => prev ? prev.filter(device => device.id !== id) : [])
        return true
      }
      return false
    } finally {
      setLoading(false)
    }
  }, [apiCall])

  // Device Model Functions
  const fetchDeviceModels = useCallback(async (params?: DeviceSearchParams) => {
    setLoading(true)
    setError(null)
    
    try {
      const searchParams = new URLSearchParams()
      if (params?.search) searchParams.append('search', params.search)
      if (params?.page) searchParams.append('page', params.page.toString())
      if (params?.limit) searchParams.append('limit', params.limit.toString())
      if (params?.minPower) searchParams.append('minPower', params.minPower.toString())
      if (params?.maxPower) searchParams.append('maxPower', params.maxPower.toString())

      const url = `/api/devices/models${searchParams.toString() ? `?${searchParams.toString()}` : ''}`
      const response = await apiCall<{ models: DeviceModel[]; pagination: any }>(url)
      
      if (response) {
        setModels(response.models || [])
        setModelsPagination(response.pagination || null)
      }
    } finally {
      setLoading(false)
    }
  }, [apiCall])

  const createDeviceModel = useCallback(async (data: CreateDeviceModelData): Promise<DeviceModel | null> => {
    setLoading(true)
    setError(null)

    try {
      const result = await apiCall<DeviceModel>('/api/devices/models', {
        method: 'POST',
        body: JSON.stringify(data),
      })

      if (result) {
        setModels(prev => prev ? [result, ...prev] : [result])
        // Also refresh devices to update model counts
        fetchDevices()
        return result
      }
      return null
    } finally {
      setLoading(false)
    }
  }, [apiCall, fetchDevices])

  const updateDeviceModel = useCallback(async (id: number, data: Partial<CreateDeviceModelData>): Promise<DeviceModel | null> => {
    setLoading(true)
    setError(null)

    try {
      const result = await apiCall<DeviceModel>(`/api/devices/models/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      })

      if (result) {
        setModels(prev => 
          prev ? prev.map(model => model.id === id ? result : model) : [result]
        )
        return result
      }
      return null
    } finally {
      setLoading(false)
    }
  }, [apiCall])

  const deleteDeviceModel = useCallback(async (id: number): Promise<boolean> => {
    setLoading(true)
    setError(null)

    try {
      const result = await apiCall<{ success: boolean }>(`/api/devices/models/${id}`, {
        method: 'DELETE',
      })

      if (result?.success) {
        setModels(prev => prev ? prev.filter(model => model.id !== id) : [])
        return true
      }
      return false
    } finally {
      setLoading(false)
    }
  }, [apiCall])

  // Material Functions
  const fetchMaterials = useCallback(async (params?: DeviceSearchParams) => {
    setLoading(true)
    setError(null)
    
    try {
      const searchParams = new URLSearchParams()
      if (params?.search) searchParams.append('search', params.search)
      if (params?.page) searchParams.append('page', params.page.toString())
      if (params?.limit) searchParams.append('limit', params.limit.toString())

      const url = `/api/materials${searchParams.toString() ? `?${searchParams.toString()}` : ''}`
      const response = await apiCall<{ materials: Material[]; pagination: any }>(url)
      
      if (response) {
        // Handle both array response and object with materials property
        if (Array.isArray(response)) {
          setMaterials(response)
        } else if (response.materials) {
          setMaterials(response.materials)
          setMaterialsPagination(response.pagination || null)
        } else {
          setMaterials([])
        }
      }
    } finally {
      setLoading(false)
    }
  }, [apiCall])

  const createMaterial = useCallback(async (data: CreateMaterialData): Promise<Material | null> => {
    setLoading(true)
    setError(null)

    try {
      const result = await apiCall<Material>('/api/materials', {
        method: 'POST',
        body: JSON.stringify(data),
      })

      if (result) {
        setMaterials(prev => prev ? [result, ...prev] : [result])
        return result
      }
      return null
    } finally {
      setLoading(false)
    }
  }, [apiCall])

  const updateMaterial = useCallback(async (id: number, data: Partial<CreateMaterialData>): Promise<Material | null> => {
    setLoading(true)
    setError(null)

    try {
      const result = await apiCall<Material>(`/api/materials/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      })

      if (result) {
        setMaterials(prev => 
          prev ? prev.map(material => material.id === id ? result : material) : [result]
        )
        return result
      }
      return null
    } finally {
      setLoading(false)
    }
  }, [apiCall])

  const deleteMaterial = useCallback(async (id: number): Promise<boolean> => {
    setLoading(true)
    setError(null)

    try {
      const result = await apiCall<{ success: boolean }>(`/api/materials/${id}`, {
        method: 'DELETE',
      })

      if (result?.success) {
        setMaterials(prev => prev ? prev.filter(material => material.id !== id) : [])
        return true
      }
      return false
    } finally {
      setLoading(false)
    }
  }, [apiCall])

  // Gallery Functions
  const fetchGalleries = useCallback(async () => {
    setLoading(true)
    setError(null)
    
    try {
      const data = await apiCall<Gallery[]>(`/api/galleries`)
      
      if (data) {
        setGalleries(Array.isArray(data) ? data : [])
      }
    } finally {
      setLoading(false)
    }
  }, [apiCall])

  const createGallery = useCallback(async (data: any): Promise<Gallery | null> => {
    setLoading(true)
    setError(null)

    try {
      const result = await apiCall<Gallery>('/api/galleries', {
        method: 'POST',
        body: JSON.stringify(data),
      })

      if (result) {
        setGalleries(prev => prev ? [result, ...prev] : [result])
        return result
      }
      return null
    } finally {
      setLoading(false)
    }
  }, [apiCall])

  // Device Type Functions
  const fetchDeviceTypes = useCallback(async () => {
    setLoading(true)
    setError(null)
    
    try {
      const data = await apiCall<DeviceType[]>(`/api/devices/types`)
      
      if (data) {
        setDeviceTypes(Array.isArray(data) ? data : [])
      }
    } finally {
      setLoading(false)
    }
  }, [apiCall])

  const createDeviceType = useCallback(async (data: CreateDeviceTypeData): Promise<DeviceType | null> => {
    setLoading(true)
    setError(null)

    try {
      const result = await apiCall<DeviceType>('/api/devices/types', {
        method: 'POST',
        body: JSON.stringify(data),
      })

      if (result) {
        setDeviceTypes(prev => prev ? [result, ...prev] : [result])
        return result
      }
      return null
    } finally {
      setLoading(false)
    }
  }, [apiCall])

  const updateDeviceType = useCallback(async (id: number, data: Partial<CreateDeviceTypeData>): Promise<DeviceType | null> => {
    setLoading(true)
    setError(null)

    try {
      const result = await apiCall<DeviceType>(`/api/devices/types/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      })

      if (result) {
        setDeviceTypes(prev => 
          prev ? prev.map(type => type.id === id ? result : type) : [result]
        )
        return result
      }
      return null
    } finally {
      setLoading(false)
    }
  }, [apiCall])

  const deleteDeviceType = useCallback(async (id: number): Promise<boolean> => {
    setLoading(true)
    setError(null)

    try {
      const result = await apiCall<{ success: boolean }>(`/api/devices/types/${id}`, {
        method: 'DELETE',
      })

      if (result?.success) {
        setDeviceTypes(prev => prev ? prev.filter(type => type.id !== id) : [])
        return true
      }
      return false
    } finally {
      setLoading(false)
    }
  }, [apiCall])

  return {
    // State
    devices,
    models,
    materials,
    galleries,
    deviceTypes,
    loading,
    error,
    devicesPagination,
    modelsPagination,
    materialsPagination,

    // Device Functions
    fetchDevices,
    createDevice,
    updateDevice,
    deleteDevice,

    // Device Model Functions
    fetchDeviceModels,
    createDeviceModel,
    updateDeviceModel,
    deleteDeviceModel,

    // Material Functions
    fetchMaterials,
    createMaterial,
    updateMaterial,
    deleteMaterial,

    // Gallery Functions
    fetchGalleries,
    createGallery,

    // Device Type Functions
    fetchDeviceTypes,
    createDeviceType,
    updateDeviceType,
    deleteDeviceType,
  }
} 