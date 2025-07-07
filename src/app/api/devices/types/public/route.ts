import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Force dynamic rendering since we use request.url
export const dynamic = 'force-dynamic';

// Helper function to get device count including descendants
async function getDeviceCountWithDescendants(deviceTypeId: number): Promise<number> {
  // Get direct devices count
  const directCount = await prisma.device.count({
    where: { deviceTypeId }
  });

  // Get children device types
  const children = await prisma.deviceType.findMany({
    where: { parentId: deviceTypeId },
    select: { id: true }
  });

  // Get descendants count recursively
  let descendantsCount = 0;
  for (const child of children) {
    descendantsCount += await getDeviceCountWithDescendants(child.id);
  }

  return directCount + descendantsCount;
}

// Helper function to build tree structure
async function buildDeviceTypeTree(types: any[]): Promise<any[]> {
  const typeMap = new Map();
  const rootTypes: any[] = [];

  // First pass: create map and calculate total device counts
  for (const type of types) {
    const totalDeviceCount = await getDeviceCountWithDescendants(type.id);
    typeMap.set(type.id, {
      ...type,
      children: [],
      _count: {
        ...type._count,
        totalDevices: totalDeviceCount
      }
    });
  }

  // Second pass: build tree structure
  types.forEach(type => {
    const typeWithChildren = typeMap.get(type.id);
    
    if (type.parentId) {
      const parent = typeMap.get(type.parentId);
      if (parent) {
        parent.children = parent.children || [];
        parent.children.push(typeWithChildren);
      } else {
        rootTypes.push(typeWithChildren);
      }
    } else {
      rootTypes.push(typeWithChildren);
    }
  });

  return rootTypes;
}

// GET /api/devices/types/public - دریافت لیست انواع دستگاه‌ها (عمومی)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const includeChildren = searchParams.get('includeChildren') !== 'false'; // Default to true
    const parentId = searchParams.get('parentId');
    const flat = searchParams.get('flat') === 'true'; // For flat list instead of tree

    let where: any = {};
    
    if (parentId) {
      where.parentId = parentId === 'null' ? null : parseInt(parentId);
    }

    const deviceTypes = await prisma.deviceType.findMany({
      where,
      include: {
        parent: true,
        _count: {
          select: {
            devices: true,
            children: true
          }
        }
      },
      orderBy: [
        { name: 'asc' }
      ]
    });

    // If flat list is requested, return as is
    if (flat) {
      return NextResponse.json(deviceTypes);
    }

    // If tree structure is requested (default)
    if (includeChildren && !parentId) {
      // Get all device types for tree building
      const allTypes = await prisma.deviceType.findMany({
        include: {
          parent: true,
          _count: {
            select: {
              devices: true,
              children: true
            }
          }
        },
        orderBy: [
          { name: 'asc' }
        ]
      });

      const treeStructure = await buildDeviceTypeTree(allTypes);
      return NextResponse.json(treeStructure);
    }

    return NextResponse.json(deviceTypes);
  } catch (error) {
    console.error("Error fetching device types:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
} 