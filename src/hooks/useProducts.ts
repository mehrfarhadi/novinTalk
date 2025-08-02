import { useState, useEffect } from 'react'
import { toast } from 'sonner'

export interface Product {
  id: number
  name: string
  description?: string
  image?: string
  slug?: string
  userId: string
  categoryId: number
  length?: number                              // طول در سانتیمتر
  width?: number                               // عرض در سانتیمتر
  category: {
    id: number
    name: string
  }
  gallery: Array<{
    id: number
    name?: string
    imageAddress: string
    alt?: string
  }>
  specifications: Array<{
    id: number
    name: string
    price: string
  }>
  tags: Array<{
    tag: {
      id: number
      name: string
    }
  }>
  _count: {
    comments: number
    gallery: number
  }
  createdAt: string
  updatedAt: string
}

export interface ProductCategory {
  id: number
  name: string
  userId: string
  _count: {
    products: number
  }
  createdAt: string
  updatedAt: string
}

export interface ProductTag {
  id: number
  name: string
  userId: string
  _count: {
    products: number
  }
}

export interface CreateProductData {
  name: string
  description?: string
  image?: string
  slug?: string
  categoryId: number
  length?: number                              // طول در سانتیمتر
  width?: number                               // عرض در سانتیمتر
  specifications?: Array<{
    name: string
    price: number
  }>
  gallery?: Array<{
    name?: string
    imageAddress: string
    alt?: string
  }>
  videos?: Array<{
    name?: string
    address: string
    alt?: string
  }>
  tags?: number[]
}

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<ProductCategory[]>([])
  const [tags, setTags] = useState<ProductTag[]>([])
  const [loading, setLoading] = useState(false)
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  })

  // Fetch products
  const fetchProducts = async (params?: {
    page?: number
    limit?: number
    search?: string
    categoryId?: string
  }) => {
    try {
      setLoading(true)
      const searchParams = new URLSearchParams()
      
      if (params?.page) searchParams.set('page', params.page.toString())
      if (params?.limit) searchParams.set('limit', params.limit.toString())
      if (params?.search) searchParams.set('search', params.search)
      if (params?.categoryId) searchParams.set('categoryId', params.categoryId)

      const response = await fetch(`/api/products?${searchParams}`)
      const data = await response.json()

      if (response.ok) {
        setProducts(data.products)
        setPagination(data.pagination)
      } else {
        toast.error(data.error || 'خطا در دریافت محصولات')
      }
    } catch (error) {
      toast.error('خطا در دریافت محصولات')
      console.error('Error fetching products:', error)
    } finally {
      setLoading(false)
    }
  }

  // Create product
  const createProduct = async (data: CreateProductData) => {
    try {
      setLoading(true)
      const response = await fetch('/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      const result = await response.json()

      if (response.ok) {
        toast.success('محصول با موفقیت ایجاد شد')
        await fetchProducts() // Refresh products list
        return result
      } else {
        toast.error(result.error || 'خطا در ایجاد محصول')
        return null
      }
    } catch (error) {
      toast.error('خطا در ایجاد محصول')
      console.error('Error creating product:', error)
      return null
    } finally {
      setLoading(false)
    }
  }

  // Fetch categories
  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/products/categories')
      const data = await response.json()

      if (response.ok) {
        setCategories(data)
      } else {
        toast.error(data.error || 'خطا در دریافت دسته‌بندی‌ها')
      }
    } catch (error) {
      toast.error('خطا در دریافت دسته‌بندی‌ها')
      console.error('Error fetching categories:', error)
    }
  }

  // Create category
  const createCategory = async (name: string) => {
    try {
      const response = await fetch('/api/products/categories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name }),
      })

      const result = await response.json()

      if (response.ok) {
        toast.success('دسته‌بندی با موفقیت ایجاد شد')
        await fetchCategories() // Refresh categories list
        return result
      } else {
        toast.error(result.error || 'خطا در ایجاد دسته‌بندی')
        return null
      }
    } catch (error) {
      toast.error('خطا در ایجاد دسته‌بندی')
      console.error('Error creating category:', error)
      return null
    }
  }

  // Fetch tags
  const fetchTags = async () => {
    try {
      const response = await fetch('/api/products/tags')
      const data = await response.json()

      if (response.ok) {
        setTags(data)
      } else {
        toast.error(data.error || 'خطا در دریافت برچسب‌ها')
      }
    } catch (error) {
      toast.error('خطا در دریافت برچسب‌ها')
      console.error('Error fetching tags:', error)
    }
  }

  // Create tag
  const createTag = async (name: string) => {
    try {
      const response = await fetch('/api/products/tags', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name }),
      })

      const result = await response.json()

      if (response.ok) {
        toast.success('برچسب با موفقیت ایجاد شد')
        await fetchTags() // Refresh tags list
        return result
      } else {
        toast.error(result.error || 'خطا در ایجاد برچسب')
        return null
      }
    } catch (error) {
      toast.error('خطا در ایجاد برچسب')
      console.error('Error creating tag:', error)
      return null
    }
  }

  // Load initial data
  useEffect(() => {
    fetchProducts()
    fetchCategories()
    fetchTags()
  }, [])

  return {
    products,
    categories,
    tags,
    loading,
    pagination,
    fetchProducts,
    createProduct,
    createCategory,
    createTag,
    fetchCategories,
    fetchTags
  }
} 