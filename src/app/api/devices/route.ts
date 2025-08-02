import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { Prisma } from '@prisma/client';

// Force dynamic rendering to prevent static generation errors
export const dynamic = 'force-dynamic';

// Helper function to generate slug
function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFFa-z0-9\s]/g, '') // Keep Persian and English chars
    .replace(/\s+/g, '-')
    .trim();
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    // Pagination
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '12');
    const skip = (page - 1) * limit;
    
    // Search and filters
    const search = searchParams.get('search');
    const deviceType = searchParams.get('deviceType');
    const type = searchParams.get('type');
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';
    
    // Advanced filters
    const minPrice = searchParams.get('minPrice');
    const maxPrice = searchParams.get('maxPrice');
    const minPower = searchParams.get('minPower');
    const maxPower = searchParams.get('maxPower');
    const minTemp = searchParams.get('minTemp');
    const maxTemp = searchParams.get('maxTemp');
    const minSpeed = searchParams.get('minSpeed');
    const maxSpeed = searchParams.get('maxSpeed');
    const materials = searchParams.get('materials')?.split(',').filter(Boolean);
    const applications = searchParams.get('applications')?.split(',').filter(Boolean);
    const inStock = searchParams.get('inStock') === 'true';
    const hasDiscount = searchParams.get('hasDiscount') === 'true';

    // Build where clause conditions
    const conditions: any[] = [];

    // Search condition
    if (search) {
      conditions.push({
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { type: { contains: search, mode: 'insensitive' } },
              { description: { contains: search, mode: 'insensitive' } },
          { 
            models: {
              some: {
                modelName: { contains: search, mode: 'insensitive' }
              }
            }
          }
        ]
      });
    }
    
    // Device Type filter
    if (deviceType && deviceType !== 'all') {
      const deviceTypeId = parseInt(deviceType);
      
      // Get all child device types using a more efficient approach
      const getAllChildDeviceTypes = async (parentId: number): Promise<number[]> => {
        // Get all device types to build the hierarchy
        const allDeviceTypes = await prisma.deviceType.findMany({
          select: { id: true, parentId: true }
        });
        
        // Build a map for quick lookup
        const childrenMap = new Map<number, number[]>();
        allDeviceTypes.forEach(dt => {
          if (dt.parentId) {
            if (!childrenMap.has(dt.parentId)) {
              childrenMap.set(dt.parentId, []);
            }
            childrenMap.get(dt.parentId)!.push(dt.id);
          }
        });
        
        // Recursively collect all children
        const collectChildren = (id: number): number[] => {
          const children = childrenMap.get(id) || [];
          let allChildren = [id];
          children.forEach(childId => {
            allChildren = [...allChildren, ...collectChildren(childId)];
          });
          return allChildren;
        };
        
        return collectChildren(parentId);
      };
      
      const deviceTypeIds = await getAllChildDeviceTypes(deviceTypeId);
      
      conditions.push({ 
        deviceTypeId: { in: deviceTypeIds }
      });
    }
    
    // Type filter
    if (type && type !== 'all') {
      conditions.push({ type: { contains: type, mode: 'insensitive' } });
    }
    
    // Price filter - now based on model prices
    if (minPrice || maxPrice) {
      const priceConditions = [];
      
      if (minPrice && parseFloat(minPrice) > 0) {
        priceConditions.push({
          models: {
            some: {
              price: { gte: parseFloat(minPrice) }
            }
          }
        });
      }
      
      if (maxPrice && parseFloat(maxPrice) < 1000000000) {
        priceConditions.push({
          models: {
            some: {
              price: { lte: parseFloat(maxPrice) }
            }
          }
        });
      }
      
      if (priceConditions.length > 0) {
        conditions.push({ AND: priceConditions });
      }
    }
    
    // Power range filter
    if (minPower || maxPower) {
      const powerConditions: any[] = [];
      if (minPower && parseInt(minPower) > 0) {
        powerConditions.push({ powerWatt: { gte: parseInt(minPower) } });
      }
      if (maxPower && parseInt(maxPower) < 10000) {
        powerConditions.push({ powerWatt: { lte: parseInt(maxPower) } });
      }
      
      if (powerConditions.length > 0) {
        conditions.push({
          models: {
            some: {
              AND: powerConditions
            }
          }
        });
      }
    }
    
    // Temperature range filter
    if (minTemp || maxTemp) {
      const tempConditions: any[] = [];
      if (minTemp && parseInt(minTemp) > -50) {
        tempConditions.push(
          { workTemperatureMin: { gte: parseInt(minTemp) } },
          { workTemperatureMax: { gte: parseInt(minTemp) } }
        );
      }
      if (maxTemp && parseInt(maxTemp) < 100) {
        tempConditions.push(
          { workTemperatureMin: { lte: parseInt(maxTemp) } },
          { workTemperatureMax: { lte: parseInt(maxTemp) } }
        );
      }
      
      if (tempConditions.length > 0) {
        conditions.push({
          models: {
            some: {
              OR: tempConditions
            }
          }
        });
      }
    }
    
    // Speed range filter
    if (minSpeed || maxSpeed) {
      const speedConditions: any[] = [];
      if (minSpeed && parseInt(minSpeed) > 0) {
        speedConditions.push({ maxSpeedMeterPerMin: { gte: parseInt(minSpeed) } });
      }
      if (maxSpeed && parseInt(maxSpeed) < 2000) {
        speedConditions.push({ maxSpeedMeterPerMin: { lte: parseInt(maxSpeed) } });
      }
      
      if (speedConditions.length > 0) {
        conditions.push({
          models: {
            some: {
              performance: {
                AND: speedConditions
              }
            }
          }
        });
      }
    }
    
    // Materials filter
    if (materials && materials.length > 0) {
      conditions.push({
        models: {
          some: {
            materialCapabilities: {
              some: {
                material: {
                  materialName: { in: materials }
                }
              }
            }
          }
        }
      });
    }
    
    // Applications filter
    if (applications && applications.length > 0) {
      conditions.push({
        models: {
          some: {
            applications: {
              some: {
                application: { in: applications }
                }
              }
            }
        }
      });
    }

    // Build final where clause
    const whereClause = conditions.length > 0 ? { AND: conditions } : {};

    // Build orderBy clause
    let orderByClause: any = { createdAt: 'desc' };
    
    if (sortBy === 'name') {
      orderByClause = { name: sortOrder as 'asc' | 'desc' };
    } else if (sortBy === 'createdAt' || sortBy === 'newest') {
      orderByClause = { createdAt: sortOrder as 'asc' | 'desc' };
    } else if (sortBy === 'updatedAt') {
      orderByClause = { updatedAt: sortOrder as 'asc' | 'desc' };
    }

    // Get total count for pagination
    const total = await prisma.device.count({ where: whereClause });
    const pages = Math.ceil(total / limit);

    // Get devices with all relations
    const devices = await prisma.device.findMany({
      where: whereClause,
      skip,
      take: limit,
      include: {
        deviceType: true,
        category: true,
        deviceGallery: {
          orderBy: { id: 'asc' },
          take: 5
        },
        models: {
          include: {
            performance: true,
            applications: true,
            materialCapabilities: {
              include: {
                material: true
              }
            }
          }
        },
        tags: {
          include: {
            tag: true
          }
        },
        _count: {
          select: {
            models: true,
            deviceGallery: true
          }
        }
      },
      orderBy: orderByClause
    });

    const response = {
      success: true,
      devices,
      pagination: {
        page,
        limit,
        total,
        pages
      }
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching devices:', error);
    return NextResponse.json(
      { error: 'خطا در دریافت دستگاه‌ها', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      name, 
      type, 
      description, 
      weight, 
      length, 
      width, 
      height, 
      voltage, 
      image, 
      categoryId, 
      galleryId, 
      deviceTypeId, 
      tagIds, 
      accessories = [],
      isSparepart
    } = body;

    // Validation
    if (!name || !type) {
      return NextResponse.json(
        { error: 'نام و نوع محصول الزامی است' },
        { status: 400 }
      );
    }

    // Generate unique slug
    const baseSlug = generateSlug(name);
    let slug = baseSlug;
    let counter = 1;
    
    while (await prisma.device.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }

    // Create device
    const device = await prisma.device.create({
      data: {
        name,
        slug,
        type,
        description,
        weight: weight ? parseFloat(weight) : null,
        length: length ? parseFloat(length) : null,
        width: width ? parseFloat(width) : null,
        height: height ? parseFloat(height) : null,
        voltage,
        image,
        categoryId: categoryId ? parseInt(categoryId) : null,
        galleryId: galleryId && galleryId !== "none" ? parseInt(galleryId) : null,
        deviceTypeId: deviceTypeId ? parseInt(deviceTypeId) : null,
        isSparepart: isSparepart || false,
        accessories: accessories.length > 0 ? {
          create: accessories.map((acc: any) => ({
            name: acc.name,
            brand: acc.brand || null
          }))
        } : undefined,
        tags: tagIds && tagIds.length > 0 ? {
          create: tagIds.map((tagId: number) => ({
            tag: { connect: { id: tagId } }
          }))
        } : undefined
      },
      include: {
        category: true,
        deviceType: true,
        gallery: {
          include: {
            media: {
              where: { isActive: true },
              orderBy: { order: 'asc' }
            }
          }
        },
        accessories: true,
        models: {
          include: {
            applications: true,
            materialCapabilities: {
              include: {
                material: true
              }
            }
          }
        },
        tags: {
          include: {
            tag: true
          }
        }
      }
    });

    return NextResponse.json(device);
  } catch (error) {
    console.error('Error creating device:', error);
    return NextResponse.json(
      { error: 'خطا در ایجاد محصول' },
      { status: 500 }
    );
  }
} 