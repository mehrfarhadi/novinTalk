import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const tags = await prisma.deviceTag.findMany({
      orderBy: {
        name: 'asc'
      }
    });

    return NextResponse.json(tags);
  } catch (error) {
    console.error('Error fetching device tags:', error);
    return NextResponse.json(
      { error: 'خطا در دریافت برچسب‌ها' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, color } = body;

    if (!name) {
      return NextResponse.json(
        { error: 'نام برچسب الزامی است' },
        { status: 400 }
      );
    }

    const tag = await prisma.deviceTag.create({
      data: {
        name,
        color
      }
    });

    return NextResponse.json(tag, { status: 201 });
  } catch (error) {
    console.error('Error creating device tag:', error);
    return NextResponse.json(
      { error: 'خطا در ایجاد برچسب' },
      { status: 500 }
    );
  }
} 