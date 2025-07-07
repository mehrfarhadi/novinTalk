import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { updates } = body;

    if (!updates || !Array.isArray(updates)) {
      return NextResponse.json(
        { error: 'داده‌های نامعتبر' },
        { status: 400 }
      );
    }

    const results = {
      success: 0,
      failed: 0,
      errors: [] as string[]
    };

    // Process updates in batches
    for (const update of updates) {
      try {
        const { id, price, type } = update;

        if (!id || !price || price <= 0) {
          results.failed++;
          results.errors.push(`شناسه یا قیمت نامعتبر: ${id}`);
          continue;
        }

        if (type === 'model') {
          // Update model price
          await prisma.deviceModel.update({
            where: { id: parseInt(id.toString()) },
            data: { price: parseFloat(price.toString()) }
          });
        } else {
          results.failed++;
          results.errors.push(`نوع نامعتبر: ${type}`);
          continue;
        }

        results.success++;
      } catch (error) {
        results.failed++;
        results.errors.push(`خطا در به‌روزرسانی ${update.id}: ${error instanceof Error ? error.message : 'خطای نامشخص'}`);
      }
    }

    return NextResponse.json({
      message: 'به‌روزرسانی قیمت‌ها تکمیل شد',
      results
    });

  } catch (error) {
    console.error('Error updating prices:', error);
    return NextResponse.json(
      { error: 'خطا در به‌روزرسانی قیمت‌ها' },
      { status: 500 }
    );
  }
} 