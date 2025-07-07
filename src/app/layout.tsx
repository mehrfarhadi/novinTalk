import "@/styles/globals.css";
import { type Metadata } from "next";
import { Toaster } from "sonner";
import { TRPCReactProvider } from "@/trpc/react";
import { Providers } from "./providers";
import { ConditionalHeader } from "@/components/conditional-header";
import { ConditionalFooter } from "@/components/conditional-footer";
import { VerticalLaserLoader } from "@/components/vertical-laser-loader";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_URL || 'https://novintalk.com'),
  title: {
    default: "نوین تاک | فروش دستگاه های لیزر و تجهیزات صنعتی",
    template: "%s | نوین تاک"
  },
  description: "نوین تاک - مرجع تخصصی فروش دستگاه های لیزر، برش لیزر، حکاکی لیزر و تجهیزات صنعتی با بهترین قیمت و کیفیت. مشاوره رایگان و گارانتی معتبر.",
  keywords: [
    "دستگاه لیزر",
    "برش لیزر", 
    "حکاکی لیزر",
    "دستگاه CNC",
    "تجهیزات صنعتی",
    "نوین تاک",
    "لیزر فایبر",
    "لیزر CO2",
    "ماشین آلات صنعتی"
  ],
  authors: [{ name: "شرکت نوین تاک" }],
  creator: "نوین تاک",
  publisher: "نوین تاک",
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
    url: process.env.NEXT_PUBLIC_URL,
    siteName: 'نوین تاک',
    title: 'نوین تاک | فروش دستگاه های لیزر و تجهیزات صنعتی',
    description: 'مرجع تخصصی فروش دستگاه های لیزر، برش لیزر، حکاکی لیزر و تجهیزات صنعتی با بهترین قیمت و کیفیت',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'نوین تاک - دستگاه های لیزر',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'نوین تاک | فروش دستگاه های لیزر و تجهیزات صنعتی',
    description: 'مرجع تخصصی فروش دستگاه های لیزر، برش لیزر، حکاکی لیزر و تجهیزات صنعتی',
    images: ['/og-image.jpg'],
  },
  verification: {
    google: 'google-site-verification-code', // Replace with actual verification code
    yandex: 'yandex-verification-code', // Replace with actual verification code  
  },
  alternates: {
    canonical: process.env.NEXT_PUBLIC_URL,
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
              "name": "شرکت نوین تاک",
              "alternateName": "نوین تاک",
              "url": process.env.NEXT_PUBLIC_URL,
              "logo": `${process.env.NEXT_PUBLIC_URL}/logo.png`,
              "contactPoint": {
                "@type": "ContactPoint",
                "telephone": "+98-21-12345678",
                "contactType": "customer service",
                "areaServed": "IR",
                "availableLanguage": "Persian"
              },
              "sameAs": [
                "https://instagram.com/novintalk",
                "https://t.me/novintalk",
                "https://linkedin.com/company/novintalk"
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
        <Providers>
          <TRPCReactProvider>
            <VerticalLaserLoader />
            <ConditionalHeader />
            <main>
              {children}
            </main>
            <ConditionalFooter />
          </TRPCReactProvider>
        </Providers>
        <Toaster position="top-center" />
      </body>
    </html>
  );
}