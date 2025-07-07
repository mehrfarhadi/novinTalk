import { NextRequest, NextResponse } from 'next/server';
import { testEmailConfiguration, sendContactFormNotification, sendSimpleTestEmail } from '@/lib/email';

export async function GET() {
  try {
    const result = await testEmailConfiguration();
    return NextResponse.json(result);
  } catch (error) {
    console.error('Email test error:', error);
    return NextResponse.json(
      { success: false, error: 'خطا در تست تنظیمات ایمیل' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { testType, email } = body;

    if (testType === 'simple' && email) {
      // Send simple test email
      const result = await sendSimpleTestEmail(email);
      
      if (result.success) {
        return NextResponse.json({
          success: true,
          message: 'ایمیل ساده با موفقیت ارسال شد',
          messageId: result.messageId
        });
      } else {
        return NextResponse.json({
          success: false,
          message: 'خطا در ارسال ایمیل ساده',
          error: result.message || result.error
        }, { status: 500 });
      }
    }

    // Send a test contact form notification (default behavior)
    const testData = {
      id: 999999,
      name: 'تست سیستم',
      phone: '09123456789',
      email: 'test@example.com',
      message: 'این یک پیام تستی از سیستم است برای بررسی عملکرد ارسال ایمیل.',
      pageName: 'test',
      createdAt: new Date(),
    };

    const result = await sendContactFormNotification(testData);
    
    if (result.success) {
      return NextResponse.json({
        success: true,
        message: 'ایمیل تستی با موفقیت ارسال شد',
        messageId: result.messageId
      });
    } else {
      return NextResponse.json({
        success: false,
        message: 'خطا در ارسال ایمیل تستی',
        error: result.message || result.error
      }, { status: 500 });
    }
  } catch (error) {
    console.error('Test email send error:', error);
    return NextResponse.json(
      { success: false, error: 'خطا در ارسال ایمیل تستی' },
      { status: 500 }
    );
  }
} 