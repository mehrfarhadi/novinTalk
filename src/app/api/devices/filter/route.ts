import { NextRequest, NextResponse } from "next/server";
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

// Helper function to get all descendant device type IDs
async function getDescendantDeviceTypeIds(deviceTypeId: number): Promise<number[]> {
  const ids = [deviceTypeId];

  // Get direct children
  const children = await prisma.deviceType.findMany({
    where: { parentId: deviceTypeId },
    select: { id: true }
  });

  // Recursively get descendants
  for (const child of children) {
    const descendantIds = await getDescendantDeviceTypeIds(child.id);
    ids.push(...descendantIds);
  }

  return ids;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const deviceTypeId = searchParams.get("deviceTypeId");
    const materialId = searchParams.get("materialId");
    const thickness = searchParams.get("thickness");
    const minPower = searchParams.get("minPower");
    const maxPower = searchParams.get("maxPower");
    const isSparepart = searchParams.get("isSparepart") === "true";

    // Build the where clause based on filters
    const where: any = {};

    if (deviceTypeId) {
      // Get all descendant device type IDs including the current one
      const deviceTypeIds = await getDescendantDeviceTypeIds(parseInt(deviceTypeId));

      where.deviceTypeId = {
        in: deviceTypeIds
      };
    }

    // For spare parts, add isSparepart filter
    if (isSparepart) {
      where.isSparepart = true;
    }

    // Fetch devices with their models
    let devices = await prisma.device.findMany({
      where,
      include: {
        models: {
          include: {
            materialCapabilities: {
              include: {
                material: true
              }
            }
          }
        },
        deviceType: true
      }
    });

    // Skip additional filtering for spare parts - return all spare parts in the category
    if (!isSparepart) {
      // Filter by material and thickness for laser devices
      if (materialId && thickness) {
        const thicknessNum = parseFloat(thickness);

        devices = devices.filter(device => {
          return device.models.some(model => {
            return model.materialCapabilities.some(cap => {
              const matchesMaterial = cap.materialId === parseInt(materialId);
              const minThickness = cap.minThickness || 0;
              const maxThickness = cap.maxThickness || Infinity;
              const withinRange = thicknessNum >= minThickness && thicknessNum <= maxThickness;

              return matchesMaterial && withinRange;
            });
          });
        });
      }

      // Filter by power range for engraving devices
      if (minPower && maxPower) {
        const minPowerNum = parseInt(minPower);
        const maxPowerNum = parseInt(maxPower);

        devices = devices.filter(device => {
          return device.models.some(model => {
            const powerWatt = model.powerWatt || 0;
            return powerWatt >= minPowerNum && powerWatt <= maxPowerNum;
          });
        });
      }
    }

    // Transform the response to a cleaner format
    const result = devices.map(device => ({
      id: device.id,
      name: device.name,
      description: device.description,
      image: device.image,
      slug: device.slug,
      isSparepart: device.isSparepart,
      models: device.models.map(model => ({
        id: model.id,
        modelName: model.modelName,
        powerWatt: model.powerWatt,
        price: model.price
      }))
    }));

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error filtering devices:", error);
    return NextResponse.json({
      error: "خطا در فیلتر کردن دستگاه‌ها",
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
