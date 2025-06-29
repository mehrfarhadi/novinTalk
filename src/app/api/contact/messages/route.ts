import { NextRequest, NextResponse } from 'next/server';

// Mock data - در حالت واقعی از دیتابیس خوانده می‌شود
const mockMessages = [
  {
    id: '1',
    name: 'علی احمدی',
    phone: '09123456789',
    message: 'سلام، می‌خواستم در مورد محصولات شما اطلاعات بیشتری داشته باشم.',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
    isRead: false,
  },
  {
    id: '2',
    name: 'فاطمه محمدی',
    phone: '09987654321',
    message: 'آیا امکان خرید آنلاین وجود دارد؟',
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
    isRead: true,
  },
  {
    id: '3',
    name: 'محمد رضایی',
    phone: '09351234567',
    message: 'سوالی در مورد خدمات پس از فروش دارم.',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
    isRead: true,
  },
];

export async function GET(request: NextRequest) {
  try {
    // TODO: Fetch from database (Strapi or your preferred database)
    // Example with Strapi:
    /*
    const response = await fetch(`${process.env.STRAPI_URL}/api/contact-messages?sort=createdAt:desc`, {
      headers: {
        'Authorization': `Bearer ${process.env.STRAPI_TOKEN}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch messages');
    }

    const data = await response.json();
    return NextResponse.json({ messages: data.data });
    */

    // For now, return mock data
    return NextResponse.json({ messages: mockMessages });

  } catch (error) {
    console.error('Messages API error:', error);
    return NextResponse.json(
      { error: 'خطا در دریافت پیام‌ها' },
      { status: 500 }
    );
  }
} 
 