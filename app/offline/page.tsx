import type { Metadata } from 'next'
import { WifiOff } from 'lucide-react'
import { OfflineActions } from './offline-actions'

export const metadata: Metadata = {
  title: 'Offline',
  robots: {
    index: false,
    follow: false,
  },
}

export default function OfflinePage() {
  return (
    <main className="min-h-[100dvh] bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-8 text-center shadow-sm">
        {/* Plain <img> is intentional here: /_next/image requires network access */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/logo-crest.png"
          width={56}
          height={56}
          alt="Ayushman Educational Academy Logo"
          className="mx-auto mb-5 h-14 w-14 rounded-xl object-contain"
        />

        <div className="mb-4 inline-flex items-center gap-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-3 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300">
          <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Connection Unavailable</span>
        </div>

        <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 text-balance">
          You are currently offline
        </h1>

        <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          Unable to connect to Ayushman Educational Academy. Please check your
          Wi-Fi or mobile data connection.
        </p>

        <address className="mt-6 not-italic rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 p-4 text-left">
          <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Ayushman Educational Academy
          </p>
          <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
            Kundiya Dhaga Road, Semli Bari, District Sehore, Madhya Pradesh
          </p>
          <div className="mt-3 space-y-1 border-t border-zinc-200 dark:border-zinc-800 pt-3 text-xs text-zinc-700 dark:text-zinc-300">
            <p>Director: Nilesh Vishwakarma</p>
            <p>
              Phone:{' '}
              <a
                href="tel:+919098293521"
                className="font-medium text-zinc-900 dark:text-zinc-100 underline underline-offset-4 decoration-zinc-300 dark:decoration-zinc-700 hover:decoration-zinc-900 dark:hover:decoration-zinc-100 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100"
              >
                9098293521
              </a>
            </p>
          </div>
        </address>

        <OfflineActions />
      </div>
    </main>
  )
}
