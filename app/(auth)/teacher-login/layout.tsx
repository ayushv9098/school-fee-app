import type { Metadata } from 'next'
import { SITE_NAME } from '@/lib/constants'

export const metadata: Metadata = {
  title: 'Teacher Portal Login',
  description:
    'Teacher portal login for Ayushman Educational Academy, Kundiya Dhaga Road, Semli Bari, District Sehore (M.P.).',
  alternates: {
    canonical: '/teacher-login',
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: '/teacher-login',
    siteName: SITE_NAME,
    title: 'Teacher Portal Login | Ayushman Educational Academy',
    description:
      'Teacher portal login for Ayushman Educational Academy, Kundiya Dhaga Road, Semli Bari, District Sehore (M.P.).',
  },
}

export default function TeacherLoginLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
