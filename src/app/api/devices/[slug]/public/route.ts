import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Helper function to serialize BigInt values
function serializeData(data: any): any {
  return JSON.parse(JSON.stringify(data, (key, value) =>
    typeof value === 'bigint' ? value.toString() : value
  ));
}

// GET /api/devices/[slug]/public - دریافت دستگاه خاص بر اساس slug (عمومی)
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
          category: true,
          gallery: {
            include: {
              media: {
                where: { isActive: true },
                orderBy: { order: 'asc' }
              }
            }
          },
          deviceType: {
            include: {
              parent: true,
              children: true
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
              lensHeads: true,
              coolingSystems: true,
              consumableGases: true,
              performance: true,
              applications: true
            },
            orderBy: { powerWatt: 'asc' }
          },
          deviceGallery: {
            orderBy: { id: 'asc' }
          },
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
          category: true,
          gallery: {
            include: {
              media: {
                where: { isActive: true },
                orderBy: { order: 'asc' }
              }
            }
          },
          deviceType: {
            include: {
              parent: true,
              children: true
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
              lensHeads: true,
              coolingSystems: true,
              consumableGases: true,
              performance: true,
              applications: true
            },
            orderBy: { powerWatt: 'asc' }
          },
          deviceGallery: {
            orderBy: { id: 'asc' }
          },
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

    // Serialize the data to handle BigInt values
    const serializedDevice = serializeData(device);

    return NextResponse.json(serializedDevice);
  } catch (error) {
    console.error('Error fetching device:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 