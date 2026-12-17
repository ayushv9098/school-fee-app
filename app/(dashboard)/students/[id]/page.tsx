'use client'

import { createClient } from '@/lib/supabase/client'
import { formatCurrency, getProgressPercent } from '@/lib/calculations'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { ArrowLeft, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { BackButton } from '@/components/ui/back-button'
import AddPaymentButton from '../[id]/add-payment-button'
import dayjs from 'dayjs'
import dynamic from 'next/dynamic'
const ReceiptPDF = dynamic(() => import('@/components/receipt-pdf'), {
  ssr: false,
  loading: () => <div className="h-10 rounded-xl bg-zinc-100 dark:bg-zinc-800/60 animate-pulse" />,
})
import EditStudentButton from './edit-student-button'
import DeleteStudentButton from './delete-student-button'
import PaidCard from './paid-card'
import { useEffect, useState, use } from 'react'

export default function StudentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  
  // Hydration-safe state initialization (matches between SSR and client initial render)
  const [student, setStudent] = useState<any>(null)
  const [payments, setPayments] = useState<any[] | null>(null)
  const [schoolSettings, setSchoolSettings] = useState<any>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    let mounted = true
    if (typeof window !== 'undefined') {
      import('nprogress').then(np => np.default.done()).catch(() => {})

      // Check client-side sessionStorage cache immediately after mount
      try {
        for (let i = 0; i < sessionStorage.length; i++) {
          const key = sessionStorage.key(i)
          if (key && (key === 'students-cache' || key.startsWith('students-cache-'))) {
            const raw = sessionStorage.getItem(key)
            if (raw) {
              const list = JSON.parse(raw)
              if (Array.isArray(list)) {
                const found = list.find((s: any) => s.id === id)
                if (found) {
                  setStudent(found)
                  setLoading(false)
                  break
                }
              }
            }
          }
        }
      } catch (e) {}
    }

    const fetchFresh = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      
      const [
        { data: freshStudent },
        { data: freshPayments },
        { data: freshSettings }
      ] = await Promise.all([
        supabase
          .from('student_fee_summary')
          .select('*')
          .eq('id', id)
          .eq('user_id', user?.id)
          .single(),
        supabase
          .from('payments')
          .select('id, amount, paid_at, mode, note')
          .eq('student_id', id)
          .order('paid_at', { ascending: false }),
        user?.id ? supabase
          .from('school_settings')
          .select('school_name, address, mobile')
          .eq('user_id', user.id)
          .maybeSingle() : Promise.resolve({ data: null })
      ])

      if (!mounted) return
      if (freshStudent) {
        setStudent(freshStudent)
        // Keep sessionStorage cache in sync so students list stays up to date
        try {
          for (let i = 0; i < sessionStorage.length; i++) {
            const key = sessionStorage.key(i)
            if (key && (key === 'students-cache' || key.startsWith('students-cache-'))) {
              const raw = sessionStorage.getItem(key)
              if (raw) {
                const list = JSON.parse(raw)
                if (Array.isArray(list)) {
                  const updated = list.map((s: any) => s.id === id ? { ...s, ...freshStudent } : s)
                  sessionStorage.setItem(key, JSON.stringify(updated))
                }
              }
            }
          }
        } catch (e) {}
      }
      if (freshPayments) setPayments(freshPayments)
      if (freshSettings) setSchoolSettings(freshSettings)
      setLoading(false)
    }
    fetchFresh()
    return () => { mounted = false }
  }, [id, refreshKey])

  if (loading && !student) {
    return (
      <div className="p-10 flex flex-col items-center justify-center min-h-[50vh] gap-3 text-zinc-400">
        <Loader2 className="w-8 h-8 animate-spin text-violet-600" />
        <p className="text-sm">Loading student details...</p>
      </div>
    )
  }

  if (!student && !loading) {
    return (
      <div className="p-6 text-center text-zinc-400">Student not found</div>
    )
  }

  const totalPayable = (student.total_fee || 0) + (student.previous_dues || 0)
  const percent = totalPayable > 0 ? Math.round(((student.total_paid || 0) / totalPayable) * 100) : 0
  const paymentStatus = student.remaining_fee <= 0 ? 'paid' : student.total_paid > 0 ? 'partial' : 'unpaid'

  return (
    <div className="p-4 md:p-6 max-w-3xl mx-auto space-y-5 pb-24 md:pb-6">

      {/* Header & Main Actions */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <BackButton />
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">{student.name}</h1>
              <Badge variant={paymentStatus}>{paymentStatus}</Badge>
              {student.status !== 'active' && (
                <Badge variant="outline" className="capitalize">{student.status}</Badge>
              )}
            </div>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 font-medium">{student.class} • {student.mobile || 'No mobile'}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2 w-full md:w-auto">
          <div className="flex-1 md:flex-none">
            <AddPaymentButton
              studentId={student.id}
              remainingFee={student.remaining_fee}
              isPaid={student.remaining_fee <= 0}
              studentAcademicYear={student.academic_year}
              onSuccess={() => setRefreshKey(prev => prev + 1)}
            />
          </div>
          <EditStudentButton 
            student={student} 
            onSuccess={() => setRefreshKey(prev => prev + 1)}
          />
          <DeleteStudentButton studentId={student.id} studentName={student.name} />
        </div>
      </div>

      {/* Fee Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-1">Current Fee</p>
            <p className="text-xl font-bold text-zinc-900 dark:text-zinc-100">{formatCurrency(student.total_fee)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-1">Previous Dues</p>
            <p className="text-xl font-bold text-amber-600">{formatCurrency(student.previous_dues)}</p>
          </CardContent>
        </Card>
        <PaidCard totalPaid={student.total_paid} remainingFee={student.remaining_fee} />
        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-1">Remaining</p>
            <p className={`text-xl font-bold ${student.remaining_fee > 0 ? 'text-red-500' : 'text-zinc-400'}`}>
              {formatCurrency(student.remaining_fee)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Progress */}
      <Card>
        <CardContent className="p-5 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-zinc-500 dark:text-zinc-400">Overall Payment Progress (Total: {formatCurrency(totalPayable)})</span>
            <span className="font-medium text-zinc-900 dark:text-zinc-100">{percent}%</span>
          </div>
          <Progress value={percent} />
        </CardContent>
      </Card>

      {/* Student Info */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Student Details</CardTitle>
        </CardHeader>
        <CardContent className="p-5 pt-0">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-zinc-500 dark:text-zinc-400">Guardian</p>
              <p className="font-medium text-zinc-900 dark:text-zinc-100">{student.guardian_name || '-'}</p>
            </div>
            <div>
              <p className="text-zinc-500 dark:text-zinc-400">Academic Year</p>
              <p className="font-medium text-zinc-900 dark:text-zinc-100">{student.academic_year || '-'}</p>
            </div>
            <div>
              <p className="text-zinc-500 dark:text-zinc-400">Diary Page Number</p>
              <p className="font-medium text-zinc-900 dark:text-zinc-100">{student.diary_page_number || '-'}</p>
            </div>
            <div className="sm:col-span-2">
              <p className="text-zinc-500 dark:text-zinc-400">Address</p>
              <p className="font-medium text-zinc-900 dark:text-zinc-100">{student.address || '-'}</p>
            </div>
          </div>
        </CardContent>
      </Card>
      {/* Receipt PDF */}
      <ReceiptPDF
        studentName={student.name}
        fatherName={student.guardian_name}
        className={student.class}
        session={student.academic_year}
        amountPaid={student.total_paid}
        totalFees={student.total_fee}
        previousDues={student.previous_dues}
        remainingFees={student.remaining_fee}
        parentMobile={student.mobile}
        payments={payments || []}
        schoolName={schoolSettings?.school_name || 'School Name'}
        schoolAddress={schoolSettings?.address || ''}
        schoolMobile={schoolSettings?.mobile || ''}
      />
      {/* Payment History */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Payment History</CardTitle>
        </CardHeader>
        <CardContent className="p-5 pt-0">
          {payments === null ? (
            <div className="flex justify-center p-4"><Loader2 className="w-5 h-5 animate-spin text-zinc-400" /></div>
          ) : payments.length === 0 ? (
            <p className="text-sm text-zinc-400 text-center py-4">No payments yet</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-zinc-100 dark:border-zinc-800/50">
                    <th className="text-left py-2 pr-4 text-zinc-500 dark:text-zinc-400 font-medium whitespace-nowrap">Date</th>
                    <th className="text-left py-2 pr-4 text-zinc-500 dark:text-zinc-400 font-medium whitespace-nowrap">Amount</th>
                    <th className="text-left py-2 pr-4 text-zinc-500 dark:text-zinc-400 font-medium whitespace-nowrap">Mode</th>
                    <th className="text-left py-2 text-zinc-500 dark:text-zinc-400 font-medium">Note</th>
                  </tr>
                </thead>
                <tbody>
                  {payments?.map(p => (
                    <tr key={p.id} className="border-b border-zinc-50">
                      <td className="py-3 pr-4 text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                        {dayjs(p.paid_at).format('DD MMM YYYY')}
                      </td>
                      <td className="py-3 pr-4 font-medium text-green-600 whitespace-nowrap">
                        {formatCurrency(p.amount)}
                      </td>
                      <td className="py-3 pr-4 text-zinc-600 dark:text-zinc-400 whitespace-nowrap capitalize">{p.mode}</td>
                      <td className="py-3 text-zinc-400 min-w-[150px]">{p.note || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

    </div>
  )
}
