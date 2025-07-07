import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'مشاوره خرید دستگاه لیزر | انتخاب بهترین دستگاه لیزر | نوین تاک',
  description: 'مشاوره تخصصی خرید دستگاه لیزر با بهترین قیمت. مقایسه مشخصات فنی، کاربردها و قیمت دستگاه‌های لیزر برش، حکاکی و جوشکاری. مشاوره رایگان',
  keywords: [
    'مشاوره خرید دستگاه لیزر',
    'قیمت دستگاه لیزر',
    'دستگاه لیزر برش',
    'دستگاه لیزر حکاکی',
    'مقایسه دستگاه لیزر',
    'خرید دستگاه لیزر',
    'دستگاه لیزر CO2',
    'دستگاه لیزر فایبر',
    'مشاوره فنی لیزر',
    'انتخاب دستگاه لیزر',
    'قیمت دستگاه برش لیزر',
    'دستگاه لیزر صنعتی',
    'لیزر برش فلز',
    'لیزر حکاکی چوب',
    'مشاوره رایگان لیزر'
  ],
  authors: [{ name: 'نوین تاک' }],
  creator: 'نوین تاک',
  publisher: 'نوین تاک',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'fa_IR',
    url: 'https://novintalk.com/services/laser-consultation',
    title: 'مشاوره خرید دستگاه لیزر | انتخاب بهترین دستگاه لیزر',
    description: 'مشاوره تخصصی و انتخاب بهترین دستگاه لیزر برای کسب و کار شما با بهترین قیمت. مقایسه مشخصات فنی و کاربردهای مختلف',
    siteName: 'نوین تاک',
    images: [
      {
        url: '/images/laser-consultation-og.jpg',
        width: 1200,
        height: 630,
        alt: 'مشاوره خرید دستگاه لیزر - نوین تاک'
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'مشاوره خرید دستگاه لیزر | نوین تاک',
    description: 'مشاوره تخصصی خرید دستگاه لیزر با بهترین قیمت. مقایسه و انتخاب بهترین دستگاه لیزر',
    images: ['/images/laser-consultation-twitter.jpg']
  },
  alternates: {
    canonical: 'https://novintalk.com/services/laser-consultation',
    languages: {
      'fa-IR': 'https://novintalk.com/services/laser-consultation',
      'en-US': 'https://novintalk.com/en/services/laser-consultation'
    }
  },
  verification: {
    google: 'google-site-verification-code',
    yandex: 'yandex-verification-code',
    yahoo: 'yahoo-site-verification'
  },
  category: 'technology',
  classification: 'Business',
  referrer: 'origin-when-cross-origin',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL('https://novintalk.com'),
  other: {
    'revisit-after': '7 days',
    'distribution': 'global',
    'rating': 'general',
    'language': 'fa',
    'geo.region': 'IR',
    'geo.country': 'Iran',
    'geo.placename': 'Tehran',
    'ICBM': '35.6892,51.3890'
  }
}; 