import "@/styles/globals.css";
import { type Metadata } from "next";
import { Toaster } from "sonner";
import { Providers } from "./providers";
import { ConditionalHeader } from "@/components/conditional-header";
import { ConditionalFooter } from "@/components/conditional-footer";
import { VerticalLaserLoader } from "@/components/vertical-laser-loader";
import { DefaultSeo } from 'next-seo';
import SEO from '../../next-seo.config';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_URL || 'http://localhost:3000'),
  title: {
    default: "دیجی لیزر | فروشگاه تخصصی دستگاه های لیزر",
    template: "%s | دیجی لیزر"
  },
  description: "دیجی لیزر - مرجع تخصصی فروش دستگاه های لیزر، برش لیزر، حکاکی لیزر و تجهیزات صنعتی با بهترین قیمت و کیفیت. مشاوره رایگان و گارانتی معتبر.",
  keywords: [
    "دستگاه لیزر",
    "برش لیزر", 
    "حکاکی لیزر",
    "دستگاه CNC",
    "تجهیزات صنعتی",
    "دیجی لیزر",
    "تعمیر دستگاه لیزر",
    "دستگاه لیزر چوب",
    "لیزر فایبر",
    "برش فلز",
    "تعمیرات سورس لیزر",
    "دستگاه لیزر فیبر",
    "دستگاه لیزر فلزات ",
    "لیزر CO2",
    "ماشین آلات صنعتی",
    "دستگاه لیزر چوب",
    "دستگاه لیزر فلزات",
    "دستگاه لیزر فیبر",
    "دستگاه لیزر چوب",
    "دستگاه لیزر فلزات",
    "لیزر CO2",
  ],
  authors: [{ name: "شرکت دیجی لیزر" }],
  creator: "دیجی لیزر",
  publisher: "دیجی لیزر",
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
    url: process.env.NEXT_PUBLIC_URL || 'http://localhost:3000',
    siteName: 'دیجی لیزر',
    title: 'دیجی لیزر | فروش دستگاه های لیزر و تجهیزات صنعتی',
    description: 'مرجع تخصصی فروش دستگاه های لیزر، برش لیزر، حکاکی لیزر و تجهیزات صنعتی با بهترین قیمت و کیفیت',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'دیجی لیزر - دستگاه های لیزر',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'دیجی لیزر | فروش دستگاه های لیزر و تجهیزات صنعتی',
    description: 'مرجع تخصصی فروش دستگاه های لیزر، برش لیزر، حکاکی لیزر و تجهیزات صنعتی',
    images: ['/og-image.jpg'],
  },
  verification: {
    google: 'google-site-verification-code', // Replace with actual verification code
    yandex: 'yandex-verification-code', // Replace with actual verification code  
  },
  alternates: {
    canonical: process.env.NEXT_PUBLIC_URL || 'http://localhost:3000',
  },
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/icon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/icon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
    other: [
      { rel: "mask-icon", url: "/safari-pinned-tab.svg", color: "#dc2626" },
    ],
  },
  manifest: "/site.webmanifest",
  category: 'technology',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const baseUrl = process.env.NEXT_PUBLIC_URL || 'http://localhost:3000';
  
  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <head>
        <meta name="theme-color" content="#dc2626" />
        <meta name="msapplication-TileColor" content="#dc2626" />
        <meta name="msapplication-config" content="/browserconfig.xml" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        
        {/* JSON-LD for Organization */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              "name": "شرکت دیجی لیزر",
              "alternateName": "دیجی لیزر",
              "url": baseUrl,
              "logo": `${baseUrl}/logo.png`,
              "contactPoint": {
                "@type": "ContactPoint",
                "telephone": "+98-21-12345678",
                "contactType": "customer service",
                "areaServed": "IR",
                "availableLanguage": "Persian"
              },
              "sameAs": [
                "https://instagram.com/dglaser",
                "https://t.me/dglaser",
                "https://linkedin.com/company/dglaser"
              ],
              "address": {
                "@type": "PostalAddress",
                "streetAddress": "خیابان ولیعصر",
                "addressLocality": "تهران",
                "addressRegion": "تهران",
                "postalCode": "12345",
                "addressCountry": "IR"
              }
            })
          }}
        />
      </head>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <DefaultSeo {...SEO} />
        <Providers>
          <VerticalLaserLoader />
          <ConditionalHeader />
          <main>
            {children}
          </main>
          <ConditionalFooter />
        </Providers>
        <Toaster position="top-center" />
      </body>
    </html>
  );
}