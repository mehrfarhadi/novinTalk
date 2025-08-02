import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { Prisma } from '@prisma/client';

// Force dynamic rendering since we use request.url
export const dynamic = 'force-dynamic';

// Helper function to serialize BigInt values
function serializeData(data: any): any {
  return JSON.parse(JSON.stringify(data, (key, value) =>
    typeof value === 'bigint' ? value.toString() : value
  ));
}

// Helper function to get all descendant device type IDs
async function getAllDescendantTypeIds(parentId: number): Promise<number[]> {
  const descendants: number[] = [parentId];
  
  const children = await prisma.deviceType.findMany({
    where: { parentId },
    select: { id: true }
  });
  
  for (const child of children) {
    const childDescendants = await getAllDescendantTypeIds(child.id);
    descendants.push(...childDescendants);
  }
  
  return descendants;
}

// GET /api/devices/public - دریافت لیست دستگاه‌ها (عمومی - بدون احراز هویت)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '12');
    const search = searchParams.get('search') || '';
    const type = searchParams.get('type');
    const deviceTypeId = searchParams.get('deviceTypeId');
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';

    const skip = (page - 1) * limit;

    let where: Prisma.DeviceWhereInput = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: Prisma.QueryMode.insensitive } },
        { description: { contains: search, mode: Prisma.QueryMode.insensitive } },
        { type: { contains: search, mode: Prisma.QueryMode.insensitive } },
        // Search in device type names
        { 
          deviceType: {
            name: { contains: search, mode: Prisma.QueryMode.insensitive }
          }
        },
        // Search in model names
        {
          models: {
            some: {
              modelName: { contains: search, mode: Prisma.QueryMode.insensitive }
            }
          }
        },
        // Search in tags
        {
          tags: {
            some: {
              tag: {
                name: { contains: search, mode: Prisma.QueryMode.insensitive }
              }
            }
          }
        }
      ];
    }

    if (type && type !== 'all') {
      where.type = { contains: type, mode: Prisma.QueryMode.insensitive };
    }

    // Hierarchical device type filtering
    if (deviceTypeId && deviceTypeId !== 'all') {
      const typeId = parseInt(deviceTypeId);
      const allTypeIds = await getAllDescendantTypeIds(typeId);
      
      where.deviceTypeId = {
        in: allTypeIds
      };
    }

    // Build orderBy object
    let orderBy: Prisma.DeviceOrderByWithRelationInput = {};
    if (sortBy === 'name') {
      orderBy.name = sortOrder as 'asc' | 'desc';
    } else {
      orderBy.createdAt = sortOrder as 'asc' | 'desc';
    }

    const [devices, total] = await Promise.all([
      prisma.device.findMany({
        where,
        include: {
          category: true,
          gallery: true,
          deviceType: {
            include: {
              parent: true
            }
          },
          accessories: true,
          models: {
            include: {
              materialCapabilities: {
                include: {
                  material: true
                }
              },
              performance: true,
              applications: true
            }
          },
          deviceGallery: {
            take: 3,
            orderBy: { id: 'asc' }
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
        skip,
        take: limit,
        orderBy
      }),
      prisma.device.count({ where })
    ]);

    // Serialize the data to handle BigInt values
    const serializedDevices = serializeData(devices);

    return NextResponse.json({
      devices: serializedDevices,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching devices:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 