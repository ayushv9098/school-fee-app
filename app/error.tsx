'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import {
  ErrorFallback,
  errorSecondaryButtonClassName,
} from '@/components/error-fallback'

export default function Error({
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
    <div className="min-h-[100dvh] bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center px-4 py-10">
      <ErrorFallback
        description="An unexpected error occurred while loading this view. Please try again or return to the login page."
        digest={error.digest}
        onRetry={() => (unstable_retry ?? reset)?.()}
        secondaryAction={
          <Link href="/login" className={errorSecondaryButtonClassName}>
            Back to login
          </Link>
        }
      />
    </div>
  )
}
