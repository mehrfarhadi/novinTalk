import nodemailer from 'nodemailer';

// Create email transporter
const createTransporter = () => {
  // Check if we have email configuration
  if (!process.env.EMAIL_HOST || !process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.warn('Email configuration missing. Emails will not be sent.');
    return null;
  }

  // Use Gmail configuration by default if no specific host is set
  const host = process.env.EMAIL_HOST || 'smtp.gmail.com';
  const port = parseInt(process.env.EMAIL_PORT || '587');
  const secure = process.env.EMAIL_SECURE === 'true';

  return nodemailer.createTransport({
    host,
    port,
    secure, // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
    // Add connection timeout and other settings
    connectionTimeout: 15000, // 15 seconds
    greetingTimeout: 10000, // 10 seconds
    socketTimeout: 15000, // 15 seconds
    // Ignore TLS certificate errors for development
    tls: {
      rejectUnauthorized: false
    }
  });
};

// Helper function to get page display name
function getPageDisplayName(pageName?: string): string {
  if (!pageName) return 'فرم تماس عمومی';
  
  const pageNames: Record<string, string> = {
    'contact': 'صفحه تماس',
    'product-price-request': 'درخواست قیمت محصول',
    'test': 'تست سیستم',
    'home': 'صفحه اصلی',
    'products': 'صفحه محصولات',
    'articles': 'صفحه مقالات',
    'about': 'درباره ما',
    'services': 'خدمات',
  };
  
  return pageNames[pageName] || pageName;
}

// Send contact form notification to admin
export async function sendContactFormNotification(contactData: {
  id: number;
  name?: string;
  phone?: string;
  email?: string;
  message?: string;
  pageName?: string;
  createdAt: Date;
}) {
  const transporter = createTransporter();
  
  if (!transporter) {
    console.log('Email not configured. Skipping email notification.');
    return { success: false, message: 'Email not configured' };
  }

  try {
    const adminEmail = process.env.ADMIN_EMAIL || process.env.EMAIL_USER;
    
    if (!adminEmail) {
      console.error('Admin email not configured');
      return { success: false, message: 'Admin email not configured' };
    }

    // Create email content
    const subject = `پیام جدید از فرم تماس - ${contactData.name || 'کاربر'}`;
    
    const htmlContent = `
      <!DOCTYPE html>
      <html dir="rtl" lang="fa">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>پیام جدید از فرم تماس</title>
        <style>
          body {
            font-family: 'Tahoma', 'Vazir', sans-serif;
            line-height: 1.6;
            color: #333;
            direction: rtl;
            text-align: right;
          }
          .container {
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f9f9f9;
          }
          .card {
            background: white;
            border-radius: 8px;
            padding: 24px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
          }
          .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 20px;
            border-radius: 8px 8px 0 0;
            margin: -24px -24px 24px -24px;
          }
          .info-row {
            display: flex;
            margin-bottom: 12px;
            border-bottom: 1px solid #eee;
            padding-bottom: 8px;
          }
          .info-label {
            font-weight: bold;
            min-width: 100px;
            color: #555;
          }
          .info-value {
            flex: 1;
            color: #333;
          }
          .message-box {
            background: #f8f9fa;
            border: 1px solid #e9ecef;
            border-radius: 6px;
            padding: 16px;
            margin-top: 16px;
          }
          .footer {
            margin-top: 24px;
            padding-top: 16px;
            border-top: 1px solid #eee;
            font-size: 12px;
            color: #666;
            text-align: center;
          }
          .badge {
            display: inline-block;
            padding: 4px 8px;
            background: #e3f2fd;
            color: #1976d2;
            border-radius: 4px;
            font-size: 12px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="card">
            <div class="header">
              <h2 style="margin: 0;">🔔 پیام جدید از فرم تماس</h2>
              <p style="margin: 8px 0 0 0; opacity: 0.9;">
                ${new Date(contactData.createdAt).toLocaleDateString('fa-IR', {
                  weekday: 'long',
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </p>
            </div>
            
            <div class="info-row">
              <span class="info-label">شماره پیام:</span>
              <span class="info-value">#${contactData.id}</span>
            </div>
            
            <div class="info-row">
              <span class="info-label">نام:</span>
              <span class="info-value">${contactData.name || 'ثبت نشده'}</span>
            </div>
            
            <div class="info-row">
              <span class="info-label">شماره تماس:</span>
              <span class="info-value">
                ${contactData.phone ? `<a href="tel:${contactData.phone}" style="color: #1976d2; text-decoration: none;">${contactData.phone}</a>` : 'ثبت نشده'}
              </span>
            </div>
            
            <div class="info-row">
              <span class="info-label">ایمیل:</span>
              <span class="info-value">
                ${contactData.email ? `<a href="mailto:${contactData.email}" style="color: #1976d2; text-decoration: none;">${contactData.email}</a>` : 'ثبت نشده'}
              </span>
            </div>
            
            <div class="info-row">
              <span class="info-label">منبع:</span>
              <span class="info-value">
                <span class="badge">${getPageDisplayName(contactData.pageName)}</span>
              </span>
            </div>
            
            ${contactData.message ? `
              <div class="message-box">
                <strong>پیام:</strong><br>
                ${contactData.message.replace(/\n/g, '<br>')}
              </div>
            ` : ''}
            
            <div class="footer">
              <p>
                این ایمیل به صورت خودکار از سیستم مدیریت محتوای وب‌سایت ارسال شده است.<br>
                برای پاسخ به این پیام، مستقیماً با مشتری تماس بگیرید.
              </p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;

    const textContent = `
پیام جدید از فرم تماس

شماره پیام: #${contactData.id}
نام: ${contactData.name || 'ثبت نشده'}
شماره تماس: ${contactData.phone || 'ثبت نشده'}
ایمیل: ${contactData.email || 'ثبت نشده'}
منبع: ${getPageDisplayName(contactData.pageName)}
تاریخ: ${new Date(contactData.createdAt).toLocaleDateString('fa-IR')}

${contactData.message ? `پیام:\n${contactData.message}` : ''}

---
این ایمیل به صورت خودکار ارسال شده است.
    `;

    // Send email
    const info = await transporter.sendMail({
      from: `"سیستم فرم تماس" <${process.env.EMAIL_USER}>`,
      to: adminEmail,
      subject: subject,
      text: textContent,
      html: htmlContent,
    });

    console.log('Contact form notification sent:', info.messageId);
    return { success: true, messageId: info.messageId };

  } catch (error) {
    console.error('Error sending contact form notification:', error);
    
    // Provide more specific error messages
    let errorMessage = 'Unknown email error';
    if (error instanceof Error) {
      if (error.message.includes('ECONNREFUSED')) {
        errorMessage = 'SMTP connection refused - check host and port';
      } else if (error.message.includes('EAUTH')) {
        errorMessage = 'SMTP authentication failed - check username and password';
      } else if (error.message.includes('ETIMEDOUT')) {
        errorMessage = 'SMTP connection timeout - check network and firewall';
      } else if (error.message.includes('socket disconnected')) {
        errorMessage = 'SMTP connection lost - check server configuration';
      } else if (error.message.includes('SPF') || error.message.includes('550-5.7.26')) {
        errorMessage = 'SPF authentication failed - domain not authorized to send from this IP. Use Gmail instead.';
      } else {
        errorMessage = error.message;
      }
    }
    
    return { success: false, error: errorMessage };
  }
}

// Test email configuration
export async function testEmailConfiguration() {
  const transporter = createTransporter();
  
  if (!transporter) {
    return { success: false, message: 'Email not configured' };
  }

  try {
    await transporter.verify();
    return { success: true, message: 'Email configuration is valid' };
  } catch (error) {
    console.error('Email configuration test failed:', error);
    
    let errorMessage = 'Unknown email error';
    if (error instanceof Error) {
      if (error.message.includes('ECONNREFUSED')) {
        errorMessage = 'SMTP connection refused - check host and port';
      } else if (error.message.includes('EAUTH')) {
        errorMessage = 'SMTP authentication failed - check username and password';
      } else if (error.message.includes('ETIMEDOUT')) {
        errorMessage = 'SMTP connection timeout - check network and firewall';
      } else if (error.message.includes('socket disconnected')) {
        errorMessage = 'SMTP connection lost - check server configuration';
      } else if (error.message.includes('SPF') || error.message.includes('550-5.7.26')) {
        errorMessage = 'SPF authentication failed - domain not authorized to send from this IP. Use Gmail instead.';
      } else {
        errorMessage = error.message;
      }
    }
    
    return { success: false, error: errorMessage };
  }
}

// Simple test email function
export async function sendSimpleTestEmail(toEmail: string) {
  const transporter = createTransporter();
  
  if (!transporter) {
    return { success: false, message: 'Email not configured' };
  }

  try {
    const info = await transporter.sendMail({
      from: `"تست سیستم" <${process.env.EMAIL_USER}>`,
      to: toEmail,
      subject: 'تست ساده ایمیل',
      text: 'این یک ایمیل تست ساده است.',
      html: `
        <div dir="rtl" style="font-family: Tahoma, Arial, sans-serif;">
          <h2>تست ایمیل</h2>
          <p>این یک ایمیل تست ساده است.</p>
          <p>اگر این ایمیل را دریافت کردید، یعنی سیستم درست کار می‌کند.</p>
          <hr>
          <small>ارسال شده در: ${new Date().toLocaleString('fa-IR')}</small>
        </div>
      `
    });

    console.log('Simple test email sent:', info.messageId);
    return { success: true, messageId: info.messageId };

  } catch (error) {
    console.error('Error sending simple test email:', error);
    
    let errorMessage = 'Unknown email error';
    if (error instanceof Error) {
      if (error.message.includes('ECONNREFUSED')) {
        errorMessage = 'SMTP connection refused - check host and port';
      } else if (error.message.includes('EAUTH')) {
        errorMessage = 'SMTP authentication failed - check username and password';
      } else if (error.message.includes('ETIMEDOUT')) {
        errorMessage = 'SMTP connection timeout - check network and firewall';
      } else if (error.message.includes('socket disconnected')) {
        errorMessage = 'SMTP connection lost - check server configuration';
      } else if (error.message.includes('SPF') || error.message.includes('550-5.7.26')) {
        errorMessage = 'SPF authentication failed - domain not authorized to send from this IP. Use Gmail instead.';
      } else {
        errorMessage = error.message;
      }
    }
    
    return { success: false, error: errorMessage };
  }
} 