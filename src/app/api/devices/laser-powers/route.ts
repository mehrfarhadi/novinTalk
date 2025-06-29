import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const laserPowers = await prisma.laserPower.findMany({
      include: {
        model: {
          include: {
            device: true
          }
        },
        prices: true,
        materialCapabilities: {
          include: {
            material: true
          }
        }
      },
      orderBy: { powerWatt: 'asc' }
    });

    return NextResponse.json({ laserPowers });
  } catch (error) {
    console.error('Error fetching laser powers:', error);
    return NextResponse.json(
      { error: 'خطا در دریافت توان‌های لیزر' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { modelId, powerWatt, sourceType } = body;

    if (!modelId || !powerWatt || !sourceType) {
      return NextResponse.json(
        { error: 'شناسه مدل، توان و نوع منبع الزامی است' },
        { status: 400 }
      );
    }

    const laserPower = await prisma.laserPower.create({
      data: {
        modelId: parseInt(modelId),
        powerWatt: parseInt(powerWatt),
        sourceType
      },
      include: {
        model: {
          include: {
            device: true
          }
        },
        prices: true,
        materialCapabilities: {
          include: {
            material: true
          }
        }
      }
    });

    return NextResponse.json(laserPower, { status: 201 });
  } catch (error) {
    console.error('Error creating laser power:', error);
    return NextResponse.json(
      { error: 'خطا در ایجاد توان لیزر' },
      { status: 500 }
    );
  }
} 