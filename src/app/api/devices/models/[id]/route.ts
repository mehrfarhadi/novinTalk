import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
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

    // Check if model exists
    const existingModel = await prisma.deviceModel.findUnique({
      where: { id: parseInt(id) },
      include: {
        performance: true,
        applications: true,
        materialCapabilities: true
      }
    });

    if (!existingModel) {
      return NextResponse.json(
        { error: 'مدل مورد نظر یافت نشد' },
        { status: 404 }
      );
    }

    // Update device model
    const model = await prisma.deviceModel.update({
      where: { id: parseInt(id) },
      data: {
        deviceId: deviceId ? parseInt(deviceId) : undefined,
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
        // Update applications
        applications: {
          deleteMany: {},
          create: applications.map((app: string) => ({
            application: app
          }))
        },
        // Update material capabilities
        materialCapabilities: {
          deleteMany: {},
          create: materialCapabilities.map((cap: any) => ({
            materialId: parseInt(cap.materialId),
            minThickness: cap.minThickness ? parseFloat(cap.minThickness) : null,
            maxThickness: cap.maxThickness ? parseFloat(cap.maxThickness) : null
          }))
        },
        // Update or create performance
        performance: existingModel.performance ? {
          update: {
            maxSpeedMeterPerMin: maxSpeedMeterPerMin ? parseFloat(maxSpeedMeterPerMin) : null,
            maxAcceleration: maxAcceleration || null
          }
        } : (maxSpeedMeterPerMin || maxAcceleration) ? {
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

    return NextResponse.json(model);
  } catch (error) {
    console.error('Error updating device model:', error);
    return NextResponse.json(
      { error: 'خطا در به‌روزرسانی مدل دستگاه' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    // Check if model exists
    const existingModel = await prisma.deviceModel.findUnique({
      where: { id: parseInt(id) }
    });

    if (!existingModel) {
      return NextResponse.json(
        { error: 'مدل مورد نظر یافت نشد' },
        { status: 404 }
      );
    }

    // Delete the model (cascade will handle related records)
    await prisma.deviceModel.delete({
      where: { id: parseInt(id) }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting device model:', error);
    return NextResponse.json(
      { error: 'خطا در حذف مدل دستگاه' },
      { status: 500 }
    );
  }
} 