import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { sendContactFormNotification } from '@/lib/email';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, phone, message, productName } = body;

    // Validation - only phone is required
    if (!phone) {
      return NextResponse.json(
        { error: 'شماره تلفن الزامی است' },
        { status: 400 }
      );
    }

    // Phone validation (Persian phone number format)
    // Convert Persian digits to English digits
    const persianToEnglish = (str: string) => {
      const persianNumbers = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
      const englishNumbers = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
      
      for (let i = 0; i < 10; i++) {
        const persianNum = persianNumbers[i];
        const englishNum = englishNumbers[i];
        if (persianNum && englishNum) {
          str = str.replace(new RegExp(persianNum, 'g'), englishNum);
        }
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

    // Create message content
    let messageContent = message?.trim() || '';
    if (productName) {
      messageContent = `درخواست قیمت برای محصول: ${productName}\n\n${messageContent}`;
    }

    // Save to database using our ContactForm model
    const contactForm = await prisma.contactForm.create({
      data: {
        name: name?.trim() || 'کاربر',
        phone: cleanPhone,
        message: messageContent || 'درخواست تماس',
        pageName: productName ? 'product-price-request' : 'contact',
        isContacted: false
      }
    });

    // Send email notification to admin (async, don't wait for it)
    sendContactFormNotification({
      id: contactForm.id,
      name: contactForm.name || undefined,
      phone: contactForm.phone || undefined,
      email: contactForm.email || undefined,
      message: contactForm.message || undefined,
      pageName: contactForm.pageName || undefined,
      createdAt: contactForm.createdAt,
    }).then((result) => {
      if (result.success) {
        console.log(`Email notification sent for contact form #${contactForm.id}`);
      } else {
        console.log(`Failed to send email notification for contact form #${contactForm.id}:`, result.message);
      }
    }).catch((error) => {
      console.error(`Error sending email notification for contact form #${contactForm.id}:`, error);
    });

    return NextResponse.json(
      { 
        message: 'درخواست شما با موفقیت ارسال شد',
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