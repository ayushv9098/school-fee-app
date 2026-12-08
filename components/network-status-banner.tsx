'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { Wifi, WifiOff } from 'lucide-react'

export function NetworkStatusBanner() {
  const pathname = usePathname()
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

    queueMicrotask(syncInitialStatus)

    window.addEventListener('offline', handleOffline)
    window.addEventListener('online', handleOnline)

    return () => {
      clearReconnectTimer()
      window.removeEventListener('offline', handleOffline)
      window.removeEventListener('online', handleOnline)
    }
  }, [])

  // Never show a duplicate banner on the dedicated /offline page
  if (pathname === '/offline') {
    return null
  }

  if (isOffline) {
    return (
      <div
        role="alert"
        aria-live="assertive"
        aria-atomic="true"
        className="fixed bottom-4 left-1/2 z-50 w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-full border border-zinc-200 bg-white/95 px-3.5 py-2 text-zinc-900 shadow-lg backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-900/95 dark:text-zinc-100"
      >
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-medium">
            <WifiOff className="h-3.5 w-3.5 shrink-0 text-zinc-500 dark:text-zinc-400" aria-hidden="true" />
            <span>You&apos;re offline</span>
          </div>
          <span className="h-3.5 w-px bg-zinc-200 dark:bg-zinc-800" aria-hidden="true" />
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="text-xs font-medium text-zinc-900 underline underline-offset-4 decoration-zinc-300 transition-[color,transform] duration-150 hover:decoration-zinc-900 active:scale-[0.97] dark:text-zinc-100 dark:decoration-zinc-700 dark:hover:decoration-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100 rounded-sm cursor-pointer"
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
        className="fixed bottom-4 left-1/2 z-50 w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-full border border-zinc-200 bg-white/95 px-4 py-2 text-zinc-900 shadow-lg backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-900/95 dark:text-zinc-100"
      >
        <div className="flex items-center gap-2 text-xs sm:text-sm font-medium">
          <Wifi className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          <span>Back online</span>
        </div>
      </div>
    )
  }

  return null
}
