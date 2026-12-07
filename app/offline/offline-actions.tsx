'use client'

import { useEffect } from 'react'
import { RefreshCw } from 'lucide-react'

export function OfflineActions() {
  useEffect(() => {
    const handleOnline = () => {
      window.location.reload()
    }

    window.addEventListener('online', handleOnline)
    return () => {
      window.removeEventListener('online', handleOnline)
    }
  }, [])

  return (
    <div className="mt-6 flex flex-col gap-2.5">
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100 cursor-pointer"
      >
        <RefreshCw className="h-4 w-4 shrink-0" aria-hidden="true" />
        Retry Connection
      </button>
      <a
        href="/login"
        className="inline-flex min-h-10 w-full items-center justify-center rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100"
      >
        Back to Login
      </a>
    </div>
  )
}
