import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// Force dynamic rendering since we use request.url
export const dynamic = 'force-dynamic';

// Helper function to serialize BigInt values
function serializeData(obj: any): any {
  if (obj === null || obj === undefined) {
    return obj;
  }
  
  if (typeof obj === 'bigint') {
    return obj.toString();
  }
  
  if (Array.isArray(obj)) {
    return obj.map(serializeData);
  }
  
  if (typeof obj === 'object') {
    const serialized: any = {};
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        serialized[key] = serializeData(obj[key]);
      }
    }
    return serialized;
  }
  
  return obj;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    // Pagination
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '12');
    const skip = (page - 1) * limit;
    
    // Basic search and filters
    const search = searchParams.get('search');
    const deviceType = searchParams.get('deviceType');
    const type = searchParams.get('type');
    
    // Technical specifications
    const minPrice = searchParams.get('minPrice');
    const maxPrice = searchParams.get('maxPrice');
    const minPower = searchParams.get('minPower');
    const maxPower = searchParams.get('maxPower');
    const minTemp = searchParams.get('minTemp');
    const maxTemp = searchParams.get('maxTemp');
    const minHumidity = searchParams.get('minHumidity');
    const maxHumidity = searchParams.get('maxHumidity');
    const minSpeed = searchParams.get('minSpeed');
    const maxSpeed = searchParams.get('maxSpeed');
    const minAcceleration = searchParams.get('minAcceleration');
    const maxAcceleration = searchParams.get('maxAcceleration');
    
    // Material and thickness
    const materialName = searchParams.get('materialName');
    const minThickness = searchParams.get('minThickness');
    const maxThickness = searchParams.get('maxThickness');
    
    // Applications and features
    const applications = searchParams.get('applications')?.split(',').filter(Boolean);
    const sourceTypes = searchParams.get('sourceTypes')?.split(',').filter(Boolean);
    const coolingTypes = searchParams.get('coolingTypes')?.split(',').filter(Boolean);
    const laserWavelengths = searchParams.get('laserWavelengths')?.split(',').filter(Boolean);
    const gasTypes = searchParams.get('gasTypes')?.split(',').filter(Boolean);
    
    // Additional filters
    const inStock = searchParams.get('inStock') === 'true';
    const hasDiscount = searchParams.get('hasDiscount') === 'true';

    // Build where clause conditions
    const conditions: any[] = [];

    // Basic search condition with comprehensive coverage
    if (search) {
      const searchTerm = search.toLowerCase();
      
      // Check if search contains thickness specification (e.g., "10 میل", "5mm", "2 میلی متر")
      const thicknessMatch = searchTerm.match(/(\d+(?:\.\d+)?)\s*(میل|mm|میلی\s*متر|mil)/);
      let searchThickness = null;
      
      if (thicknessMatch && thicknessMatch[1]) {
        const value = parseFloat(thicknessMatch[1]);
        const unit = thicknessMatch[2];
        
        // Convert to millimeters
        if (unit === 'میل' || unit === 'mil') {
          searchThickness = value * 0.0254; // mil to mm
        } else {
          searchThickness = value; // already in mm
        }
      }
      
      const searchConditions: any[] = [
        { name: { contains: search, mode: 'insensitive' } },
        { type: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { 
          models: {
            some: {
              modelName: { contains: search, mode: 'insensitive' }
            }
          }
        },
        {
          models: {
            some: {
              materialCapabilities: {
                some: {
                  material: {
                    materialName: { contains: search, mode: 'insensitive' }
                  }
                }
              }
            }
          }
        },
        {
          models: {
            some: {
              applications: {
                some: {
                  application: { contains: search, mode: 'insensitive' }
                }
              }
            }
          }
        },
        {
          models: {
            some: {
              sourceType: { contains: search, mode: 'insensitive' }
            }
          }
        },
        {
          models: {
            some: {
              coolingType: { contains: search, mode: 'insensitive' }
            }
          }
        }
      ];
      
      // Add thickness-based search if detected
      if (searchThickness) {
        searchConditions.push({
          models: {
            some: {
              materialCapabilities: {
                some: {
                  AND: [
                    { minThickness: { lte: searchThickness } },
                    { maxThickness: { gte: searchThickness } }
                  ]
                }
              }
            }
          }
        });
      }
      
      conditions.push({ OR: searchConditions });
    }
    
    // Device Type filter with hierarchy support
    if (deviceType && deviceType !== 'all') {
      const deviceTypeId = parseInt(deviceType);
      
      // Get all child device types
      const getAllChildDeviceTypes = async (parentId: number): Promise<number[]> => {
        const allDeviceTypes = await prisma.deviceType.findMany({
          select: { id: true, parentId: true }
        });
        
        const childrenMap = new Map<number, number[]>();
        allDeviceTypes.forEach(dt => {
          if (dt.parentId) {
            if (!childrenMap.has(dt.parentId)) {
              childrenMap.set(dt.parentId, []);
            }
            childrenMap.get(dt.parentId)!.push(dt.id);
          }
        });
        
        const collectChildren = (id: number): number[] => {
          const children = childrenMap.get(id) || [];
          let allChildren = [id];
          children.forEach(childId => {
            allChildren = [...allChildren, ...collectChildren(childId)];
          });
          return allChildren;
        };
        
        return collectChildren(parentId);
      };
      
      const deviceTypeIds = await getAllChildDeviceTypes(deviceTypeId);
      conditions.push({ 
        deviceTypeId: { in: deviceTypeIds }
      });
    }
    
    // Type filter
    if (type && type !== 'all') {
      conditions.push({ type: { contains: type, mode: 'insensitive' } });
    }
    
    // Price range filter - now based on model prices
    if (minPrice || maxPrice) {
      const priceConditions: any[] = [];
      if (minPrice && parseFloat(minPrice) > 0) {
        priceConditions.push({
          models: {
            some: {
              price: { gte: parseFloat(minPrice) }
            }
          }
        });
      }
      if (maxPrice && parseFloat(maxPrice) < 1000000000) {
        priceConditions.push({
          models: {
            some: {
              price: { lte: parseFloat(maxPrice) }
            }
          }
        });
      }
      
      if (priceConditions.length > 0) {
        conditions.push({ AND: priceConditions });
      }
    }
    
    // Power range filter
    if (minPower || maxPower) {
      const powerConditions: any[] = [];
      if (minPower && parseInt(minPower) > 0) {
        powerConditions.push({ powerWatt: { gte: parseInt(minPower) } });
      }
      if (maxPower && parseInt(maxPower) < 10000) {
        powerConditions.push({ powerWatt: { lte: parseInt(maxPower) } });
      }
      
      if (powerConditions.length > 0) {
        conditions.push({
          models: {
            some: {
              AND: powerConditions
            }
          }
        });
      }
    }
    
    // Temperature range filter
    if (minTemp || maxTemp) {
      const tempConditions: any[] = [];
      if (minTemp && parseInt(minTemp) > -50) {
        tempConditions.push(
          { workTemperatureMin: { gte: parseInt(minTemp) } }
        );
      }
      if (maxTemp && parseInt(maxTemp) < 100) {
        tempConditions.push(
          { workTemperatureMax: { lte: parseInt(maxTemp) } }
        );
      }
      
      if (tempConditions.length > 0) {
        conditions.push({
          models: {
            some: {
              AND: tempConditions
            }
          }
        });
      }
    }
    
    // Humidity range filter
    if (minHumidity || maxHumidity) {
      const humidityConditions: any[] = [];
      if (minHumidity && parseInt(minHumidity) > 0) {
        humidityConditions.push(
          { humidityMin: { gte: parseInt(minHumidity) } }
        );
      }
      if (maxHumidity && parseInt(maxHumidity) < 100) {
        humidityConditions.push(
          { humidityMax: { lte: parseInt(maxHumidity) } }
        );
      }
      
      if (humidityConditions.length > 0) {
        conditions.push({
          models: {
            some: {
              AND: humidityConditions
            }
          }
        });
      }
    }
    
    // Speed range filter
    if (minSpeed || maxSpeed) {
      const speedConditions: any[] = [];
      if (minSpeed && parseInt(minSpeed) > 0) {
        speedConditions.push({ maxSpeedMeterPerMin: { gte: parseInt(minSpeed) } });
      }
      if (maxSpeed && parseInt(maxSpeed) < 2000) {
        speedConditions.push({ maxSpeedMeterPerMin: { lte: parseInt(maxSpeed) } });
      }
      
      if (speedConditions.length > 0) {
        conditions.push({
          models: {
            some: {
              performance: {
                AND: speedConditions
              }
            }
          }
        });
      }
    }
    
    // Acceleration range filter
    if (minAcceleration || maxAcceleration) {
      const accelerationConditions: any[] = [];
      if (minAcceleration && parseFloat(minAcceleration) > 0) {
        accelerationConditions.push({ maxAcceleration: { gte: parseFloat(minAcceleration) } });
      }
      if (maxAcceleration && parseFloat(maxAcceleration) < 100) {
        accelerationConditions.push({ maxAcceleration: { lte: parseFloat(maxAcceleration) } });
      }
      
      if (accelerationConditions.length > 0) {
        conditions.push({
          models: {
            some: {
              performance: {
                AND: accelerationConditions
              }
            }
          }
        });
      }
    }
    
    // Material name filter
    if (materialName) {
      conditions.push({
        models: {
          some: {
            materialCapabilities: {
              some: {
                material: {
                  materialName: { contains: materialName, mode: 'insensitive' }
                }
              }
            }
          }
        }
      });
    }
    
    // Thickness range filter
    if (minThickness || maxThickness) {
      const thicknessConditions: any[] = [];
      if (minThickness && parseFloat(minThickness) > 0.1) {
        thicknessConditions.push({ minThickness: { lte: parseFloat(minThickness) } });
      }
      if (maxThickness && parseFloat(maxThickness) < 100) {
        thicknessConditions.push({ maxThickness: { gte: parseFloat(maxThickness) } });
      }
      
      if (thicknessConditions.length > 0) {
        conditions.push({
          models: {
            some: {
              materialCapabilities: {
                some: {
                  AND: thicknessConditions
                }
              }
            }
          }
        });
      }
    }
    
    // Applications filter
    if (applications && applications.length > 0) {
      conditions.push({
        models: {
          some: {
            applications: {
              some: {
                application: { in: applications }
              }
            }
          }
        }
      });
    }
    
    // Source types filter
    if (sourceTypes && sourceTypes.length > 0) {
      conditions.push({
        models: {
          some: {
            sourceType: { in: sourceTypes }
          }
        }
      });
    }
    
    // Cooling types filter
    if (coolingTypes && coolingTypes.length > 0) {
      conditions.push({
        models: {
          some: {
            coolingType: { in: coolingTypes }
          }
        }
      });
    }
    
    // Laser wavelengths filter
    if (laserWavelengths && laserWavelengths.length > 0) {
      conditions.push({
        models: {
          some: {
            laserWavelength: { in: laserWavelengths }
          }
        }
      });
    }
    
    // Gas types filter
    if (gasTypes && gasTypes.length > 0) {
      conditions.push({
        models: {
          some: {
            consumableGases: {
              some: {
                gasType: { in: gasTypes }
              }
            }
          }
        }
      });
    }

    // Build final where clause
    const whereClause = conditions.length > 0 ? { AND: conditions } : {};

    // Get total count for pagination
    const total = await prisma.device.count({ where: whereClause });
    const pages = Math.ceil(total / limit);

    // Fetch devices with all related data
    const devices = await prisma.device.findMany({
      where: whereClause,
      select: {
        id: true,
        name: true,
        slug: true,
        type: true,
        description: true,
        weight: true,
        length: true,
        width: true,
        height: true,
        voltage: true,
        image: true,
        isSparepart: true,
        deviceType: {
          include: {
            parent: true
          }
        },
        models: {
          include: {
            materialCapabilities: {
              include: {
                material: true
              }
            },
            performance: true,
            applications: true,
            coolingSystems: true,
            consumableGases: true
          }
        },
        deviceGallery: {
          take: 3,
          orderBy: { order: 'asc' },
          where: { isActive: true }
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
      orderBy: [
        { createdAt: 'desc' },
        { id: 'desc' }
      ]
    });

    // Serialize the data to handle BigInt values
    const serializedDevices = serializeData(devices);

    return NextResponse.json({
      devices: serializedDevices,
      pagination: {
        page,
        limit,
        total,
        pages
      },
      success: true
    });
  } catch (error) {
    console.error('Error fetching consultation devices:', error);
    return NextResponse.json(
      { 
        error: 'خطا در دریافت اطلاعات دستگاه‌ها',
        details: process.env.NODE_ENV === 'development' ? error : undefined
      },
      { status: 500 }
    );
  }
} 