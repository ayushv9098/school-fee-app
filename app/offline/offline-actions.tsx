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
    <div className="mt-7 flex flex-col items-center gap-3">
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white shadow-xs transition-[background-color,transform] duration-150 hover:bg-zinc-800 active:scale-[0.97] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100 cursor-pointer"
      >
        <RefreshCw className="h-4 w-4 shrink-0" aria-hidden="true" />
        Try again
      </button>
      <a
        href="/login"
        className="inline-flex min-h-9 items-center justify-center px-3 text-sm font-medium text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100 rounded-md"
      >
        Back to login
      </a>
    </div>
  )
}
