module.exports = {
  siteUrl: process.env.NEXT_PUBLIC_URL || 'https://dglaser.ir',
  generateRobotsTxt: true,
  changefreq: 'weekly',
  priority: 0.7,
  sitemapSize: 7000,
  exclude: ['/admin/*', '/dashboard/*'],
  robotsTxtOptions: {
    additionalSitemaps: [],
  },
}; 