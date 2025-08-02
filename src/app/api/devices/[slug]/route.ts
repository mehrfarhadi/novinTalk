import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06FF\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const { slug } = params;

    if (!slug) {
      return NextResponse.json(
        { error: 'Slug is required' },
        { status: 400 }
      );
    }

    // Try to find by slug first, then by id if slug is numeric
    let device;
    
    if (isNaN(parseInt(slug))) {
      // It's a slug
      device = await prisma.device.findUnique({
        where: { slug },
        include: {
          deviceType: {
            include: {
              parent: true,
              children: {
                include: {
                  _count: {
                    select: {
                      devices: true,
                      children: true
                    }
                  }
                }
              }
            }
          },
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
              materialCapabilities: {
                include: {
                  material: true
                }
              },
              applications: true,
              lensHeads: true,
              coolingSystems: true,
              consumableGases: true,
              performance: true
            },
            orderBy: { createdAt: 'desc' }
          },
          accessories: true,
          tags: {
            include: {
              tag: true
            }
          }
        }
      });
    } else {
      // It's an ID
      device = await prisma.device.findUnique({
        where: { id: parseInt(slug) },
        include: {
          deviceType: {
            include: {
              parent: true,
              children: {
                include: {
                  _count: {
                    select: {
                      devices: true,
                      children: true
                    }
                  }
                }
              }
            }
          },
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
              materialCapabilities: {
                include: {
                  material: true
                }
              },
              applications: true,
              lensHeads: true,
              coolingSystems: true,
              consumableGases: true,
              performance: true
            },
            orderBy: { createdAt: 'desc' }
          },
          accessories: true,
          tags: {
            include: {
              tag: true
            }
          }
        }
      });
    }

    if (!device) {
      return NextResponse.json(
        { error: 'Device not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(device);
  } catch (error) {
    console.error('Error fetching device:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const slugOrId = params.slug;
    const body = await request.json();
    const { name, type, description, weight, length, width, height, voltage, image, categoryId, galleryId, deviceTypeId, tagIds, accessories = [], isSparepart } = body;

    // Validation
    if (!name || !type) {
      return NextResponse.json(
        { error: 'نام و نوع محصول الزامی است' },
        { status: 400 }
      );
    }

    // Find device by slug or id
    let existingDevice;
    if (isNaN(parseInt(slugOrId))) {
      // It's a slug
      existingDevice = await prisma.device.findUnique({
        where: { slug: slugOrId },
        include: { tags: true }
      });
    } else {
      // It's an ID
      existingDevice = await prisma.device.findUnique({
        where: { id: parseInt(slugOrId) },
        include: { tags: true }
      });
    }

    if (!existingDevice) {
      return NextResponse.json(
        { error: 'محصول مورد نظر یافت نشد' },
        { status: 404 }
      );
    }

    // Generate slug if name changed
    let slug = existingDevice.slug;
    if (name !== existingDevice.name) {
      const baseSlug = generateSlug(name);
      slug = baseSlug;
      let counter = 1;
      
      // Check for unique slug
      while (await prisma.device.findFirst({ 
        where: { 
          slug,
          id: { not: existingDevice.id }
        } 
      })) {
        slug = `${baseSlug}-${counter}`;
        counter++;
      }
    }

    // Update device
    const device = await prisma.device.update({
      where: { id: existingDevice.id },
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
        // Update accessories
        accessories: {
          deleteMany: {},
          create: accessories.map((acc: any) => ({
            name: acc.name,
            brand: acc.brand || null
          }))
        },
        // Update tags
        tags: {
          deleteMany: {},
          create: tagIds && tagIds.length > 0 ? tagIds.map((tagId: number) => ({
            tag: { connect: { id: tagId } }
          })) : []
        }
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
    console.error('Error updating device:', error);
    return NextResponse.json(
      { error: 'خطا در به‌روزرسانی محصول' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const slugOrId = params.slug;

    // Find device by slug or id
    let existingDevice;
    if (isNaN(parseInt(slugOrId))) {
      // It's a slug
      existingDevice = await prisma.device.findUnique({
        where: { slug: slugOrId },
        include: {
          _count: {
            select: {
              models: true
            }
          }
        }
      });
    } else {
      // It's an ID
      existingDevice = await prisma.device.findUnique({
        where: { id: parseInt(slugOrId) },
        include: {
          _count: {
            select: {
              models: true
            }
          }
        }
      });
    }

    if (!existingDevice) {
      return NextResponse.json(
        { error: 'محصول مورد نظر یافت نشد' },
        { status: 404 }
      );
    }

    // Check if device has models
    if (existingDevice._count.models > 0) {
      return NextResponse.json(
        { error: 'نمی‌توان محصولی را که دارای مدل است حذف کرد' },
        { status: 400 }
      );
    }

    // Delete the device (cascade will handle related records)
    await prisma.device.delete({
      where: { id: existingDevice.id }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting device:', error);
    return NextResponse.json(
      { error: 'خطا در حذف محصول' },
      { status: 500 }
    );
  }
} 