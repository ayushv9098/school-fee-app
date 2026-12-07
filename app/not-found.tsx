import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Page Not Found',
}

export default function NotFound() {
  return (
    <main className="min-h-[100dvh] bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-8 text-center shadow-sm">
        {/* Plain <img> ensures the fallback 404 screen has no /_next/image dependency */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/logo-crest.png"
          width={56}
          height={56}
          alt="Ayushman Educational Academy Logo"
          className="mx-auto mb-5 h-14 w-14 rounded-xl object-contain"
        />

        <p className="text-xs font-medium uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
          404
        </p>

        <h1 className="mt-1.5 text-xl sm:text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 text-balance">
          Page not found
        </h1>

        <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          The page you are looking for does not exist or may have been moved.
          Return to the portal to continue.
        </p>

        <div className="mt-6">
          <Link
            href="/login"
            className="inline-flex min-h-10 w-full items-center justify-center rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100"
          >
            Go to Login
          </Link>
        </div>
      </div>
    </main>
  )
}
