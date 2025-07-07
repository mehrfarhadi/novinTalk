import type { MetadataRoute } from 'next'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_URL || 'https://novintalk.com'
  
  // Static pages
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${baseUrl}/products`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/services/laser-consultation`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/services/laser-repair`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
  ]

  try {
    // Get all devices for dynamic pages
    const devices = await prisma.device.findMany({
      where: {
        slug: {
          not: null
        }
      },
      select: {
        slug: true,
        updatedAt: true,
      }
    })

    // Generate device pages
    const devicePages: MetadataRoute.Sitemap = devices.map((device) => ({
      url: `${baseUrl}/products/${device.slug}`,
      lastModified: device.updatedAt,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    }))

    // Get all device types for category pages
    const deviceTypes = await prisma.deviceType.findMany({
      select: {
        id: true,
        name: true,
        updatedAt: true,
      }
    })

    // Generate category pages (if you have them)
    const categoryPages: MetadataRoute.Sitemap = deviceTypes.map((type) => ({
      url: `${baseUrl}/products/category/${type.id}`,
      lastModified: type.updatedAt || new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    }))

    return [...staticPages, ...devicePages, ...categoryPages]
  } catch (error) {
    console.error('Error generating sitemap:', error)
    return staticPages
  } finally {
    await prisma.$disconnect()
  }
} 