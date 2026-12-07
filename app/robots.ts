import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/constants'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/login'],
        disallow: [
          '/dashboard',
          '/api',
          '/teacher',
          '/students',
          '/payments',
          '/expenses',
          '/classes',
          '/ai',
          '/attendance',
          '/leaves',
          '/staff',
          '/student-records',
          '/call-reminders',
          '/student-attendance',
          '/profile',
          '/how-to-use',
          '/offline',
          '/teacher-signup',
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
