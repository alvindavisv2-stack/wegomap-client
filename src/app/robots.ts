import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        // /*_rsc= : Next.js background page-data requests (?_rsc=...), not real pages
        disallow: ['/admin/', '/api/', '/*_rsc='],
      },
    ],
    sitemap: `${process.env.NEXT_PUBLIC_SITE_URL || 'https://www.wegomap.com'}/sitemap.xml`,
  }
}
