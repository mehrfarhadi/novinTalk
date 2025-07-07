import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// Force dynamic rendering to prevent static generation errors
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');
    const includeChildren = searchParams.get('includeChildren') === 'true';
    const parentId = searchParams.get('parentId');

    let where: any = {};

    if (search) {
      where.name = { contains: search, mode: 'insensitive' };
    }

    // If parentId is specified, filter by parent
    if (parentId !== null) {
      where.parentId = parentId === 'null' ? null : parseInt(parentId);
    }

    const deviceTypes = await prisma.deviceType.findMany({
      where,
      include: {
        _count: {
          select: { 
            devices: true,
            children: true
          }
        },
        parent: true,
        ...(includeChildren && {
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
        })
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return NextResponse.json(deviceTypes);
  } catch (error) {
    console.error('Error fetching device types:', error);
    return NextResponse.json(
      { error: 'خطا در دریافت انواع دستگاه' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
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
    }

    const deviceType = await prisma.deviceType.create({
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

    return NextResponse.json(deviceType, { status: 201 });
  } catch (error) {
    console.error('Error creating device type:', error);
    return NextResponse.json(
      { error: 'خطا در ایجاد نوع دستگاه' },
      { status: 500 }
    );
  }
} 