import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Page Not Found',
}

export default function NotFound() {
  return (
    <main className="min-h-[100dvh] bg-zinc-50 dark:bg-zinc-950 flex flex-col items-center justify-center px-6 py-10">
      <div className="w-full max-w-xs text-center">
        {/* Plain <img> ensures fallback 404 screen has no /_next/image dependency */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/logo-crest.png"
          width={52}
          height={52}
          alt="Ayushman Educational Academy Logo"
          className="mx-auto mb-6 h-13 w-13 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-1.5 object-contain shadow-xs"
        />

        <p className="text-xs font-medium text-zinc-400 dark:text-zinc-500">
          404
        </p>

        <h1 className="mt-1 text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 text-balance">
          Page not found
        </h1>

        <p className="mt-2 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
          This page does not exist or may have moved.
        </p>

        <div className="mt-7">
          <Link
            href="/login"
            className="inline-flex min-h-10 w-full items-center justify-center rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white shadow-xs transition-[background-color,transform] duration-150 hover:bg-zinc-800 active:scale-[0.97] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100"
          >
            Go to login
          </Link>
        </div>

        <p className="mt-10 text-xs text-zinc-400 dark:text-zinc-500">
          Ayushman Educational Academy
        </p>
      </div>
    </main>
  )
}
