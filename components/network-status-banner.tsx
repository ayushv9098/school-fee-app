'use client'

import { useEffect, useRef, useState } from 'react'
import { Wifi, WifiOff } from 'lucide-react'

export function NetworkStatusBanner() {
  const [isOffline, setIsOffline] = useState(false)
  const [showReconnected, setShowReconnected] = useState(false)
  const wasOfflineRef = useRef(false)
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    const clearReconnectTimer = () => {
      if (reconnectTimerRef.current !== null) {
        clearTimeout(reconnectTimerRef.current)
        reconnectTimerRef.current = null
      }
    }

    const syncInitialStatus = () => {
      if (!navigator.onLine) {
        wasOfflineRef.current = true
        setIsOffline(true)
      }
    }

    const handleOffline = () => {
      clearReconnectTimer()
      wasOfflineRef.current = true
      setShowReconnected(false)
      setIsOffline(true)
    }

    const handleOnline = () => {
      setIsOffline(false)
      if (wasOfflineRef.current) {
        wasOfflineRef.current = false
        clearReconnectTimer()
        setShowReconnected(true)
        reconnectTimerRef.current = setTimeout(() => {
          setShowReconnected(false)
          reconnectTimerRef.current = null
        }, 3000)
      }
    }

    // Defer initial navigator.onLine sync by a microtask so mount state stays hydration-safe.
    queueMicrotask(syncInitialStatus)

    window.addEventListener('offline', handleOffline)
    window.addEventListener('online', handleOnline)

    return () => {
      clearReconnectTimer()
      window.removeEventListener('offline', handleOffline)
      window.removeEventListener('online', handleOnline)
    }
  }, [])

  if (isOffline) {
    return (
      <div
        role="alert"
        aria-live="assertive"
        aria-atomic="true"
        className="fixed inset-x-0 top-0 z-50 border-b border-zinc-800 bg-zinc-950 px-4 py-2.5 text-white shadow-sm dark:border-zinc-300 dark:bg-zinc-100 dark:text-zinc-950"
      >
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5 text-xs sm:text-sm font-medium">
            <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">
              No internet connection — waiting to reconnect
            </span>
          </div>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex min-h-8 shrink-0 items-center justify-center rounded-md border border-zinc-700 bg-zinc-900 px-3 py-1 text-xs font-medium text-white transition-colors hover:bg-zinc-800 dark:border-zinc-300 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white dark:focus-visible:outline-zinc-950 cursor-pointer"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  if (showReconnected) {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="fixed inset-x-0 top-0 z-50 border-b border-zinc-800 bg-zinc-900 px-4 py-2 text-white shadow-sm dark:border-zinc-300 dark:bg-zinc-100 dark:text-zinc-950"
      >
        <div className="mx-auto flex max-w-5xl items-center justify-center gap-2 text-xs sm:text-sm font-medium">
          <Wifi
            className="h-4 w-4 shrink-0 text-emerald-400 dark:text-emerald-700"
            aria-hidden="true"
          />
          <span>Back online</span>
        </div>
      </div>
    )
  }

  return null
}
