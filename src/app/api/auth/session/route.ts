import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

// Auth routes need to be dynamic for security reasons
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json({
        user: null,
        isAuthenticated: false,
      });
    }

    return NextResponse.json({
      user: session.user,
      isAuthenticated: true,
      isAdmin: session.user?.isSuperAdmin || false,
    });
  } catch (error) {
    console.error('Error getting session:', error);
    return NextResponse.json(
      { error: 'خطا در دریافت اطلاعات کاربر' },
      { status: 500 }
    );
  }
} 