const siteUrl = process.env.NEXT_PUBLIC_URL || 'https://dglaser.ir';

const config = {
  siteUrl,
  generateRobotsTxt: true,
  robotsTxtOptions: {
    policies: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/dashboard/', '/api/', '/admin/'],
      },
    ],
    additionalSitemaps: [
      `${siteUrl}/sitemap.xml`,
    ],
  },
  exclude: ['/dashboard/*', '/api/*', '/admin/*'],
  generateIndexSitemap: false,
};

export default config; 