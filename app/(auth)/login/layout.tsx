import type { Metadata } from 'next'
import { SITE_NAME } from '@/lib/constants'

export const metadata: Metadata = {
  title: {
    absolute: 'Ayushman Educational Academy | Semli Bari, Sehore',
  },
  description:
    'Official portal of Ayushman Educational Academy, Kundiya Dhaga Road, Semli Bari, District Sehore (M.P.). Director: Nilesh Vishwakarma. Contact: 9098293521.',
  alternates: {
    canonical: '/login',
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: '/login',
    siteName: SITE_NAME,
    title: 'Ayushman Educational Academy | Semli Bari, Sehore',
    description:
      'Official portal of Ayushman Educational Academy, Kundiya Dhaga Road, Semli Bari, District Sehore (M.P.). Director: Nilesh Vishwakarma. Contact: 9098293521.',
  },
}

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
