'use client'

import type { ReactNode } from 'react'
import { AlertCircle, RefreshCw } from 'lucide-react'

export const errorSecondaryButtonClassName =
  'inline-flex min-h-9 items-center justify-center px-3 text-sm font-medium text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100 rounded-md'

interface ErrorFallbackProps {
  description: string
  digest?: string
  onRetry: () => void
  secondaryAction: ReactNode
}

/** Shared calm monochrome error fallback used by route and global error boundaries. */
export function ErrorFallback({
  description,
  digest,
  onRetry,
  secondaryAction,
}: ErrorFallbackProps) {
  return (
    <div className="w-full max-w-xs text-center">
      <div className="mx-auto mb-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300">
        <AlertCircle className="h-5 w-5" aria-hidden="true" />
      </div>

      <h1 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 text-balance">
        Something went wrong
      </h1>

      <p className="mt-2 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
        {description}
      </p>

      {digest && (
        <p className="mt-2.5 font-mono text-xs text-zinc-400 dark:text-zinc-500">
          Ref: {digest}
        </p>
      )}

      <div className="mt-7 flex flex-col items-center gap-3">
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white shadow-xs transition-[background-color,transform] duration-150 hover:bg-zinc-800 active:scale-[0.97] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100 cursor-pointer"
        >
          <RefreshCw className="h-4 w-4 shrink-0" aria-hidden="true" />
          Try again
        </button>
        {secondaryAction}
      </div>

      <p className="mt-10 text-xs text-zinc-400 dark:text-zinc-500">
        Ayushman Educational Academy
      </p>
    </div>
  )
}
