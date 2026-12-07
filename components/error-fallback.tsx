'use client'

import type { ReactNode } from 'react'
import { AlertCircle, RefreshCw } from 'lucide-react'

export const errorSecondaryButtonClassName =
  'inline-flex min-h-10 w-full items-center justify-center rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100'

interface ErrorFallbackProps {
  description: string
  digest?: string
  onRetry: () => void
  secondaryAction: ReactNode
}

/** Shared monochrome error boundary card used by route and global error boundaries. */
export function ErrorFallback({
  description,
  digest,
  onRetry,
  secondaryAction,
}: ErrorFallbackProps) {
  return (
    <div className="w-full max-w-md rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-8 text-center shadow-sm">
      <div className="mx-auto mb-5 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100">
        <AlertCircle className="h-5 w-5" aria-hidden="true" />
      </div>

      <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 text-balance">
        Something went wrong
      </h1>

      <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
        {description}
      </p>

      {digest && (
        <p className="mt-3 font-mono text-xs text-zinc-500 dark:text-zinc-400">
          Error ID: {digest}
        </p>
      )}

      <div className="mt-6 flex flex-col gap-2.5">
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100 cursor-pointer"
        >
          <RefreshCw className="h-4 w-4 shrink-0" aria-hidden="true" />
          Try Again
        </button>
        {secondaryAction}
      </div>
    </div>
  )
}
