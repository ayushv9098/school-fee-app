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
    <main className="min-h-[100dvh] bg-zinc-50 dark:bg-zinc-950 flex flex-col items-center justify-center px-6 py-10">
      <div className="w-full max-w-xs text-center">
        {/* Plain <img> ensures offline rendering never calls /_next/image */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/logo-crest.png"
          width={52}
          height={52}
          alt="Ayushman Educational Academy Logo"
          className="mx-auto mb-6 h-13 w-13 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-1.5 object-contain shadow-xs"
        />

        <div className="mx-auto mb-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400">
          <WifiOff className="h-4 w-4" aria-hidden="true" />
        </div>

        <h1 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 text-balance">
          You&apos;re offline
        </h1>

        <p className="mt-2 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
          Check your internet connection and try again.
        </p>

        <OfflineActions />

        <p className="mt-10 text-xs text-zinc-400 dark:text-zinc-500">
          Ayushman Educational Academy
        </p>
      </div>
    </main>
  )
}
