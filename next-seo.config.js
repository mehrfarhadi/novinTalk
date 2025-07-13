const siteUrl = process.env.NEXT_PUBLIC_URL || 'https://dglaser.ir';

const SEO = {
  title: "دیجی لیزر | فروشگاه تخصصی دستگاه های لیزر",
  titleTemplate: "%s | دیجی لیزر",
  defaultTitle: "دیجی لیزر | فروشگاه تخصصی دستگاه های لیزر",
  description: "دیجی لیزر - مرجع تخصصی فروش دستگاه های لیزر، برش لیزر، حکاکی لیزر و تجهیزات صنعتی با بهترین قیمت و کیفیت.",
  canonical: siteUrl,
  openGraph: {
    type: 'website',
    locale: 'fa_IR',
    url: siteUrl,
    site_name: 'دیجی لیزر',
    images: [
      {
        url: `${siteUrl}/og-image.jpg`,
        width: 1200,
        height: 630,
        alt: 'دیجی لیزر - دستگاه های لیزر',
      },
    ],
  },
  twitter: {
    handle: '@dglaser',
    site: '@dglaser',
    cardType: 'summary_large_image',
  },
};

export default SEO; 