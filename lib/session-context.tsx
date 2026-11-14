'use client'

import { createContext, useContext, useState, useEffect } from 'react'

type SessionContextType = {
  academicYear: string
  setAcademicYear: (year: string) => void
  availableYears: string[]
  isInitialized: boolean
}

const SessionContext = createContext<SessionContextType | undefined>(undefined)

const AVAILABLE_YEARS = ['2024-25', '2025-26', '2026-27', '2027-28']

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const availableYears = AVAILABLE_YEARS
  const [academicYear, setAcademicYearState] = useState('2025-26')
  const [isInitialized, setIsInitialized] = useState(false)

  useEffect(() => {
    try {
      const saved = localStorage.getItem('selectedAcademicYear')
      if (saved && AVAILABLE_YEARS.includes(saved)) {
        setAcademicYearState(saved)
      }
    } catch {
      // ignore
    }
    setIsInitialized(true)
  }, [])

  const setAcademicYear = (year: string) => {
    setAcademicYearState(year)
    try {
      localStorage.setItem('selectedAcademicYear', year)
    } catch {
      // ignore
    }
  }

  return (
    <SessionContext.Provider value={{ academicYear, setAcademicYear, availableYears, isInitialized }}>
      {children}
    </SessionContext.Provider>
  )
}

export function useSession() {
  const context = useContext(SessionContext)
  if (context === undefined) {
    throw new Error('useSession must be used within a SessionProvider')
  }
  return context
}
