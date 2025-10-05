import type { Metadata } from 'next';
import { metadata as pageMetadata } from './metadata';

export const metadata: Metadata = pageMetadata;

export default function LaserConsultationLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Service",
            "name": "مشاوره هوشمند خرید دستگاه لیزر",
            "description": "مشاوره هوشمند و تعاملی برای انتخاب بهترین دستگاه لیزر با سیستم دسته‌بندی پیشرفته بر اساس نوع، متریال، ضخامت و توان",
            "provider": {
              "@type": "Organization",
              "name": "دیجی لیزر",
              "url": "https://dglaser.ir",
              "telephone": "+98-21-44238530",
              "email": "info@dglaser.ir",
              "address": {
                "@type": "PostalAddress",
                "streetAddress": "مرزداران، پلاک 315",
                "addressLocality": "تهران",
                "addressCountry": "IR"
              }
            },
            "serviceType": "مشاوره فنی و راهنمای خرید",
            "areaServed": {
              "@type": "Country",
              "name": "ایران"
            },
            "offers": {
              "@type": "Offer",
              "price": "0",
              "priceCurrency": "IRR",
              "description": "مشاوره رایگان و هوشمند خرید دستگاه لیزر"
            },
            "audience": {
              "@type": "BusinessAudience",
              "audienceType": "کسب‌وکارها و صنایع"
            },
            "aggregateRating": {
              "@type": "AggregateRating",
              "ratingValue": "4.8",
              "reviewCount": "152"
            }
          })
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [
              {
                "@type": "Question",
                "name": "چگونه بهترین دستگاه لیزر را انتخاب کنم؟",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "با استفاده از سیستم مشاوره هوشمند ما، ابتدا نوع دستگاه لیزر (برش، حکاکی یا قطعات یدکی) را انتخاب کنید. سپس بر اساس نوع دستگاه، متریال مورد نظر، ضخامت برش یا توان دستگاه را مشخص کنید تا بهترین گزینه‌ها را مشاهده کنید."
                }
              },
              {
                "@type": "Question",
                "name": "تفاوت لیزر فایبر و CO2 چیست؟",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "لیزر فایبر برای برش و حکاکی فلزات مناسب است، در حالی که لیزر CO2 برای مواد غیرفلزی مانند چوب، اکریلیک و چرم استفاده می‌شود."
                }
              },
              {
                "@type": "Question",
                "name": "آیا مشاوره رایگان است؟",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "بله، مشاوره هوشمند ما کاملاً رایگان است و می‌توانید بدون هیچ هزینه‌ای بهترین دستگاه لیزر را برای نیاز خود پیدا کنید."
                }
              },
              {
                "@type": "Question",
                "name": "چه دسته‌بندی‌هایی از دستگاه لیزر موجود است؟",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "دستگاه‌های لیزر به انواع مختلفی از جمله لیزر برش (فلزات و غیرفلزات)، لیزر حکاکی، لیزر جوشکاری و قطعات یدکی دسته‌بندی می‌شوند. هر دسته دارای زیردسته‌های متعدد بر اساس کاربرد و متریال است."
                }
              },
              {
                "@type": "Question",
                "name": "چگونه دستگاه لیزر را بر اساس متریال انتخاب کنم؟",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "در سیستم مشاوره ما، پس از انتخاب نوع دستگاه لیزر برش، می‌توانید متریال مورد نظر (مانند فولاد، استیل، آلومینیوم، چوب، اکریلیک) و ضخامت آن را مشخص کنید. سیستم دستگاه‌های مناسب را بر اساس توانایی برش آن متریال و ضخامت نمایش می‌دهد."
                }
              }
            ]
          })
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
              {
                "@type": "ListItem",
                "position": 1,
                "name": "خانه",
                "item": "https://dglaser.ir"
              },
              {
                "@type": "ListItem",
                "position": 2,
                "name": "خدمات",
                "item": "https://dglaser.ir/services"
              },
              {
                "@type": "ListItem",
                "position": 3,
                "name": "مشاوره خرید دستگاه لیزر",
                "item": "https://dglaser.ir/services/laser-consultation"
              }
            ]
          })
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "HowTo",
            "name": "راهنمای انتخاب دستگاه لیزر",
            "description": "نحوه استفاده از سیستم مشاوره هوشمند برای انتخاب بهترین دستگاه لیزر",
            "image": "https://dglaser.ir/images/laser-consultation-og.jpg",
            "totalTime": "PT5M",
            "estimatedCost": {
              "@type": "MonetaryAmount",
              "currency": "IRR",
              "value": "0"
            },
            "step": [
              {
                "@type": "HowToStep",
                "position": 1,
                "name": "انتخاب نوع دستگاه لیزر",
                "text": "از بین دسته‌بندی‌های موجود (لیزر برش، حکاکی، قطعات یدکی)، نوع دستگاه مورد نیاز خود را انتخاب کنید. می‌توانید به زیردسته‌های بیشتر دسترسی داشته باشید.",
                "itemListElement": [{
                  "@type": "HowToDirection",
                  "text": "روی دسته‌بندی مورد نظر کلیک کنید و در صورت وجود زیردسته، به سطوح پایین‌تر بروید"
                }]
              },
              {
                "@type": "HowToStep",
                "position": 2,
                "name": "مشخص کردن مشخصات فنی (برای دستگاه‌های لیزر برش)",
                "text": "برای دستگاه‌های لیزر برش، نوع متریال و ضخامت برش مورد نظر خود را انتخاب کنید.",
                "itemListElement": [{
                  "@type": "HowToDirection",
                  "text": "متریال (فولاد، استیل، آلومینیوم، چوب و...) و ضخامت مورد نیاز را از لیست انتخاب کنید"
                }]
              },
              {
                "@type": "HowToStep",
                "position": 3,
                "name": "انتخاب توان دستگاه (برای دستگاه‌های حکاکی)",
                "text": "برای دستگاه‌های حکاکی، محدوده توان مورد نیاز خود را با استفاده از اسلایدر یا گزینه‌های پیش‌فرض مشخص کنید.",
                "itemListElement": [{
                  "@type": "HowToDirection",
                  "text": "توان دستگاه را با استفاده از اسلایدر یا انتخاب از میان گزینه‌های کم‌توان، متوسط، پرقدرت و فوق پرقدرت تنظیم کنید"
                }]
              },
              {
                "@type": "HowToStep",
                "position": 4,
                "name": "مشاهده نتایج و انتخاب دستگاه",
                "text": "لیست دستگاه‌های مناسب با مشخصات و قیمت را مشاهده کرده و دستگاه مورد نظر خود را انتخاب کنید.",
                "itemListElement": [{
                  "@type": "HowToDirection",
                  "text": "از بین دستگاه‌های پیشنهادی، گزینه مناسب را انتخاب کرده یا با تیم پشتیبانی تماس بگیرید"
                }]
              }
            ]
          })
        }}
      />
      {children}
    </>
  );
}
