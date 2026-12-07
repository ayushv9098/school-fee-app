'use client'

import './globals.css'
import { useEffect } from 'react'
import {
  ErrorFallback,
  errorSecondaryButtonClassName,
} from '@/components/error-fallback'

export default function GlobalError({
  error,
  unstable_retry,
  reset,
}: {
  error: Error & { digest?: string }
  unstable_retry?: () => void
  reset?: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <html lang="en">
      <body className="bg-zinc-50 text-zinc-900 antialiased dark:bg-zinc-950 dark:text-zinc-100">
        <title>Something went wrong | Ayushman Educational Academy</title>
        <main className="min-h-[100dvh] flex items-center justify-center px-4 py-10">
          <ErrorFallback
            description="The application encountered an unexpected error. Please reload or return to the login page."
            digest={error.digest}
            onRetry={() => (unstable_retry ?? reset)?.()}
            secondaryAction={
              <a href="/login" className={errorSecondaryButtonClassName}>
                Back to Login
              </a>
            }
          />
        </main>
      </body>
    </html>
  )
}
