import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id);
    const body = await request.json();
    const { name, description, image, parentId } = body;

    // Validation
    if (!name) {
      return NextResponse.json(
        { error: 'نام نوع دستگاه الزامی است' },
        { status: 400 }
      );
    }

    // Check if parent exists (if parentId is provided)
    if (parentId) {
      const parent = await prisma.deviceType.findUnique({
        where: { id: parseInt(parentId) }
      });
      
      if (!parent) {
        return NextResponse.json(
          { error: 'نوع دستگاه والد یافت نشد' },
          { status: 400 }
        );
      }

      // Prevent circular reference (parent cannot be a child of current item)
      if (parseInt(parentId) === id) {
        return NextResponse.json(
          { error: 'نوع دستگاه نمی‌تواند والد خودش باشد' },
          { status: 400 }
        );
      }

      // Check if parentId would create a circular reference
      const isCircular = await checkCircularReference(id, parseInt(parentId));
      if (isCircular) {
        return NextResponse.json(
          { error: 'این تغییر باعث ایجاد ارجاع دایره‌ای می‌شود' },
          { status: 400 }
        );
      }
    }

    const deviceType = await prisma.deviceType.update({
      where: { id },
      data: {
        name,
        description,
        image,
        parentId: parentId ? parseInt(parentId) : null
      },
      include: {
        _count: {
          select: { 
            devices: true,
            children: true
          }
        },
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
    });

    return NextResponse.json(deviceType);
  } catch (error) {
    console.error('Error updating device type:', error);
    return NextResponse.json(
      { error: 'خطا در به‌روزرسانی نوع دستگاه' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id);

    // Check if device type has associated devices
    const deviceCount = await prisma.device.count({
      where: { deviceTypeId: id }
    });

    if (deviceCount > 0) {
      return NextResponse.json(
        { error: 'نمی‌توان نوع دستگاهی را حذف کرد که دارای دستگاه است' },
        { status: 400 }
      );
    }

    // Check if device type has children
    const childrenCount = await prisma.deviceType.count({
      where: { parentId: id }
    });

    if (childrenCount > 0) {
      return NextResponse.json(
        { error: 'نمی‌توان نوع دستگاهی را حذف کرد که دارای زیرشاخه است' },
        { status: 400 }
      );
    }

    await prisma.deviceType.delete({
      where: { id }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting device type:', error);
    return NextResponse.json(
      { error: 'خطا در حذف نوع دستگاه' },
      { status: 500 }
    );
  }
}

// Helper function to check circular reference
async function checkCircularReference(currentId: number, parentId: number): Promise<boolean> {
  let currentParentId: number | null = parentId;
  
  while (currentParentId) {
    if (currentParentId === currentId) {
      return true; // Circular reference found
    }
    
    const parent: { parentId: number | null } | null = await prisma.deviceType.findUnique({
      where: { id: currentParentId },
      select: { parentId: true }
    });
    
    if (!parent) break;
    currentParentId = parent.parentId;
  }
  
  return false;
} 