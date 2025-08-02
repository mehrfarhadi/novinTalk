import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// Force dynamic rendering to prevent static generation errors
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';
    const deviceId = searchParams.get('deviceId');
    const minPower = searchParams.get('minPower');
    const maxPower = searchParams.get('maxPower');

    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = {};
    
    if (search) {
      where.modelName = { contains: search, mode: 'insensitive' };
    }

    if (deviceId) {
      where.deviceId = parseInt(deviceId);
    }

    if (minPower || maxPower) {
      where.powerWatt = {};
      if (minPower) where.powerWatt.gte = parseInt(minPower);
      if (maxPower) where.powerWatt.lte = parseInt(maxPower);
    }

    // Get models with related data
    const [models, total] = await Promise.all([
      prisma.deviceModel.findMany({
        where,
        include: {
          device: true,
          applications: true,
          materialCapabilities: {
            include: {
              material: true
            }
          },
          performance: true
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' }
      }),
      prisma.deviceModel.count({ where })
    ]);

    const pages = Math.ceil(total / limit);

    return NextResponse.json({
      models,
      pagination: {
        page,
        limit,
        total,
        pages
      }
    });
  } catch (error) {
    console.error('Error fetching device models:', error);
    return NextResponse.json(
      { error: 'خطا در دریافت مدل‌های دستگاه' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      deviceId,
      modelName,
      powerWatt,
      sourceType,
      price,
      workTemperatureMin,
      workTemperatureMax,
      humidityMin,
      humidityMax,
      laserWavelength,
      coolingType,
      additionalSpecs,
      length,
      width,
      controller,
      maxSpeedMeterPerMin,
      maxAcceleration,
      applications = [],
      materialCapabilities = []
    } = body;

    // Validation
    if (!deviceId || !modelName) {
      return NextResponse.json(
        { error: 'شناسه دستگاه و نام مدل الزامی است' },
        { status: 400 }
      );
    }

    // Check if device exists
    const device = await prisma.device.findUnique({
      where: { id: parseInt(deviceId) }
    });

    if (!device) {
      return NextResponse.json(
        { error: 'دستگاه مورد نظر یافت نشد' },
        { status: 404 }
      );
    }

    // Create device model
    const model = await prisma.deviceModel.create({
      data: {
        deviceId: parseInt(deviceId),
        modelName,
        powerWatt: powerWatt ? parseInt(powerWatt) : null,
        sourceType,
        price: price ? parseFloat(price) : null,
        workTemperatureMin: workTemperatureMin ? parseFloat(workTemperatureMin) : null,
        workTemperatureMax: workTemperatureMax ? parseFloat(workTemperatureMax) : null,
        humidityMin: humidityMin ? parseFloat(humidityMin) : null,
        humidityMax: humidityMax ? parseFloat(humidityMax) : null,
        laserWavelength,
        coolingType,
        additionalSpecs,
        length: length ? parseFloat(length) : null,
        width: width ? parseFloat(width) : null,
        controller,
        applications: applications.length > 0 ? {
          create: applications.map((app: string) => ({
            application: app
          }))
        } : undefined,
        materialCapabilities: materialCapabilities.length > 0 ? {
          create: materialCapabilities.map((cap: any) => ({
            materialId: parseInt(cap.materialId),
            minThickness: cap.minThickness ? parseFloat(cap.minThickness) : null,
            maxThickness: cap.maxThickness ? parseFloat(cap.maxThickness) : null
          }))
        } : undefined,
        performance: (maxSpeedMeterPerMin || maxAcceleration) ? {
          create: {
            maxSpeedMeterPerMin: maxSpeedMeterPerMin ? parseFloat(maxSpeedMeterPerMin) : null,
            maxAcceleration: maxAcceleration || null
          }
        } : undefined
      },
      include: {
        device: true,
        applications: true,
        materialCapabilities: {
          include: {
            material: true
          }
        },
        performance: true
      }
    });

    return NextResponse.json(model, { status: 201 });
  } catch (error) {
    console.error('Error creating device model:', error);
    
    // Check for specific Prisma errors
    if (error instanceof Error) {
      if (error.message.includes('Foreign key constraint')) {
        return NextResponse.json({ 
          error: 'دستگاه مورد نظر یافت نشد' 
        }, { status: 400 });
      }
    }
    
    return NextResponse.json(
      { error: 'خطا در ایجاد مدل دستگاه' },
      { status: 500 }
    );
  }
} 
 