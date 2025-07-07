import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    // Get all device types with their relationships
    const deviceTypes = await prisma.deviceType.findMany({
      where: {
        parentId: null // Only get root level types
      },
      include: {
        children: {
          include: {
            children: {
              include: {
                _count: {
                  select: {
                    devices: true,
                    children: true
                  }
                }
              }
            },
            _count: {
              select: {
                devices: true,
                children: true
              }
            }
          }
        },
        _count: {
          select: {
            devices: true,
            children: true
          }
        }
      },
      orderBy: {
        name: 'asc'
      }
    });

    return NextResponse.json(deviceTypes);
  } catch (error) {
    console.error('Error fetching device types:', error);
    return NextResponse.json(
      { error: 'خطا در دریافت دسته‌بندی‌ها', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, description, parentId } = body;

    // Validation
    if (!name) {
      return NextResponse.json(
        { error: 'نام دسته‌بندی الزامی است' },
        { status: 400 }
      );
    }

    const deviceType = await prisma.deviceType.create({
      data: {
        name,
        description,
        parentId: parentId ? parseInt(parentId) : null
      },
      include: {
        parent: true,
        children: true,
        _count: {
          select: {
            devices: true,
            children: true
          }
        }
      }
    });

    return NextResponse.json(deviceType, { status: 201 });
  } catch (error) {
    console.error('Error creating device type:', error);
    return NextResponse.json(
      { error: 'خطا در ایجاد دسته‌بندی' },
      { status: 500 }
    );
  }
} 