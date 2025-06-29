import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, phone, message } = body;

    // Validation
    if (!name || !phone || !message) {
      return NextResponse.json(
        { error: 'تمام فیلدها الزامی هستند' },
        { status: 400 }
      );
    }

    // Phone validation (Persian phone number format)
    // Convert Persian digits to English digits
    const persianToEnglish = (str: string) => {
      const persianNumbers = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
      const englishNumbers = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
      
      for (let i = 0; i < 10; i++) {
        str = str.replace(new RegExp(persianNumbers[i], 'g'), englishNumbers[i]);
      }
      return str;
    };

    const convertedPhone = persianToEnglish(phone);
    const cleanPhone = convertedPhone.replace(/[^\d]/g, '');
    const phoneRegex = /^09\d{9}$/;
    
    // Check if the cleaned phone number matches the pattern
    if (!phoneRegex.test(cleanPhone)) {
      return NextResponse.json(
        { error: 'شماره تلفن معتبر نیست. لطفاً شماره را به فرمت ۰۹۱۲۳۴۵۶۷۸۹ وارد کنید' },
        { status: 400 }
      );
    }

    // Save to database using our ContactForm model
    const contactForm = await prisma.contactForm.create({
      data: {
        name: name.trim(),
        phone: cleanPhone,
        message: message.trim(),
        pageName: 'contact',
        isContacted: false
      }
    });

    return NextResponse.json(
      { 
        message: 'پیام با موفقیت ارسال شد',
        id: contactForm.id 
      },
      { status: 200 }
    );

  } catch (error) {
    console.error('Contact API error:', error);
    return NextResponse.json(
      { error: 'خطا در پردازش درخواست' },
      { status: 500 }
    );
  }
} 