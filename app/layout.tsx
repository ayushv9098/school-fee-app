import type { Metadata } from 'next'
import { Geist } from 'next/font/google'
import './globals.css'
import { Agentation } from 'agentation'
import { SessionProvider } from '@/lib/session-context'
import { Toaster } from 'sonner'
import Script from 'next/script'
import JsonLd from '@/components/seo/json-ld'
import { NetworkStatusBanner } from '@/components/network-status-banner'
import { SITE_URL, SITE_NAME, SCHOOL_INFO } from '@/lib/constants'

const geist = Geist({ subsets: ['latin'] })

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  appleWebApp: {
    capable: true,
    title: SITE_NAME,
    statusBarStyle: 'default',
  },
  title: {
    default: 'Ayushman Educational Academy | Semli Bari, Sehore',
    template: '%s | Ayushman Educational Academy',
  },
  description:
    'Official portal of Ayushman Educational Academy, Kundiya Dhaga Road, Semli Bari, District Sehore (M.P.). Director: Nilesh Vishwakarma. Contact: 9098293521.',
  keywords: [
    'Ayushman Educational Academy',
    'Ayushman Educational Academy Semli Bari',
    'Ayushman Educational Academy Sehore',
    'Ayushman Educational Academy Kundiya Dhaga Road',
    'Nilesh Vishwakarma',
    'Semli Bari school Sehore',
    'Ayushman Academy',
    'school fee management',
  ],
  authors: [{ name: SCHOOL_INFO.director }, { name: SITE_NAME }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  manifest: '/manifest.json',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icons/icon-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    siteName: SITE_NAME,
    title: 'Ayushman Educational Academy | Semli Bari, Sehore',
    description:
      'Official portal of Ayushman Educational Academy, Kundiya Dhaga Road, Semli Bari, District Sehore (M.P.). Director: Nilesh Vishwakarma.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Ayushman Educational Academy | Semli Bari, Sehore',
    description:
      'Official portal of Ayushman Educational Academy, Kundiya Dhaga Road, Semli Bari, District Sehore (M.P.). Director: Nilesh Vishwakarma.',
  },
  verification: {
    google: '0JHKfwWhqYVUvuV0cvGJ4vqVoRJkI5JvK3qD2OE4PoM',
  },
  category: 'education',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <meta name="theme-color" content="#ffffff" />
        <JsonLd />
      </head>
      <body className={geist.className}>
        <NetworkStatusBanner />
        <SessionProvider>
          <Toaster
            position="top-center"
            expand={false}
            richColors
            swipeDirections={['top', 'right', 'left', 'bottom']}
          />
          <div className="fade-in-page">{children}</div>
        </SessionProvider>
        {process.env.NODE_ENV === 'development' && !process.env.CI && <Agentation />}
        <Script
          id="global-logic"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              // Disable mouse wheel scroll on number inputs globally
              document.addEventListener('wheel', function(e) {
                if (document.activeElement && document.activeElement.type === 'number') {
                  document.activeElement.blur();
                }
              }, { passive: true });

              if ('serviceWorker' in navigator) {
                var registerSW = function() {
                  navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' }).then(
                    function(registration) {
                      console.log('ServiceWorker registration successful with scope: ', registration.scope);
                    },
                    function(err) {
                      console.log('ServiceWorker registration failed: ', err);
                    }
                  );
                };
                if (document.readyState === 'complete') {
                  registerSW();
                } else {
                  window.addEventListener('load', registerSW, { once: true });
                }
              }
            `,
          }}
        />
      </body>
    </html>
  )
}
