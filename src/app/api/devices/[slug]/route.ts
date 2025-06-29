import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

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

    const device = await prisma.device.findUnique({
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
        tags: {
          include: {
            tag: true
          }
        }
      }
    });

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