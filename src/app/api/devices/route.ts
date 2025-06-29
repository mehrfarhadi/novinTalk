import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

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
    const search = searchParams.get('search');
    const category = searchParams.get('category');
    const deviceType = searchParams.get('deviceType');
    const tags = searchParams.get('tags')?.split(',').filter(Boolean);

    const devices = await prisma.device.findMany({
      where: {
        AND: [
          search ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { type: { contains: search, mode: 'insensitive' } },
              { description: { contains: search, mode: 'insensitive' } },
            ]
          } : {},
          category ? { categoryId: parseInt(category) } : {},
          deviceType ? { deviceTypeId: parseInt(deviceType) } : {},
          tags && tags.length > 0 ? {
            tags: {
              some: {
                tag: {
                  id: { in: tags.map(id => parseInt(id)) }
                }
              }
            }
          } : {},
        ]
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
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return NextResponse.json(devices);
  } catch (error) {
    console.error('Error fetching devices:', error);
    return NextResponse.json(
      { error: 'خطا در دریافت دستگاه‌ها' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, type, description, weight, length, width, height, voltage, image, categoryId, galleryId, deviceTypeId, tagIds } = body;

    // Validation
    if (!name || !type) {
      return NextResponse.json(
        { error: 'نام و نوع دستگاه الزامی است' },
        { status: 400 }
      );
    }

    // Generate slug
    const baseSlug = generateSlug(name);
    let slug = baseSlug;
    let counter = 1;
    
    // Check for unique slug
    while (await prisma.device.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }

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

    return NextResponse.json(device, { status: 201 });
  } catch (error) {
    console.error('Error creating device:', error);
    return NextResponse.json(
      { error: 'خطا در ایجاد دستگاه' },
      { status: 500 }
    );
  }
} 