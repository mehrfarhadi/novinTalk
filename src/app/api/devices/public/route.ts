import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { Prisma } from '@prisma/client';

// Helper function to serialize BigInt values
function serializeData(data: any): any {
  return JSON.parse(JSON.stringify(data, (key, value) =>
    typeof value === 'bigint' ? value.toString() : value
  ));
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
        { type: { contains: search, mode: Prisma.QueryMode.insensitive } }
      ];
    }

    if (type && type !== 'all') {
      where.type = { contains: type, mode: Prisma.QueryMode.insensitive };
    }

    if (deviceTypeId && deviceTypeId !== 'all') {
      where.deviceTypeId = parseInt(deviceTypeId);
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
          deviceType: true,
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