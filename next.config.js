/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    NEXT_PUBLIC_STRAPI_API_URL: process.env.NEXT_PUBLIC_STRAPI_API_URL || 'https://strapi.dglaser.ir',
  },
  images: {
    domains: [
      'localhost', 
      '127.0.0.1',
      'strapi.dglaser.ir',
      'dglaser.ir'
    ],
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '1337',
        pathname: '/**',
      },
      {
        protocol: 'http',
        hostname: '127.0.0.1',
        port: '1337',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'strapi.dglaser.ir',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'dglaser.ir',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: '**.strapi.io',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'strapi.io',
        pathname: '/**',
      },
      // Allow all domains for production
      {
        protocol: 'http',
        hostname: '**',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: '**',
        pathname: '/**',
      },
    ],
    unoptimized: process.env.NODE_ENV === 'development',
  },
  // Configure static file serving
  experimental: {
    outputFileTracingRoot: process.cwd(),
  },
  // Ensure static files are served properly
  async rewrites() {
    return [
      {
        source: '/uploads/galleries/:path*',
        destination: '/api/galleries/media/:path*',
      },
      {
        source: '/uploads/:path*',
        destination: '/api/uploads/:path*',
      },
    ];
  },
}

export default nextConfig 