import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))
const MAX_BATCH_CALLS = 10 // Safe cap to prevent serverless timeout (10-15s limit)

export async function POST(req: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json().catch(() => ({}))
    const { studentId, studentIds, callAll } = body
    
    let targetStudents: any[] = []

    if (callAll === true) {
      // Fetch defaulters strictly belonging to this authenticated user
      const { data, error } = await supabase
        .from('student_fee_summary')
        .select('*')
        .eq('user_id', user.id)
        .gt('remaining_fee', 0)
        .eq('status', 'active')
        .limit(MAX_BATCH_CALLS)

      if (error) throw error
      targetStudents = data || []
    } else if (Array.isArray(studentIds) && studentIds.length > 0) {
      // Strictly sanitize array of IDs and enforce tenant boundary
      const cleanIds = studentIds
        .filter((id: unknown): id is string => typeof id === 'string' && id.trim().length > 0)
        .slice(0, MAX_BATCH_CALLS)

      if (cleanIds.length === 0) {
        return NextResponse.json({ error: 'Invalid studentIds provided' }, { status: 400 })
      }

      const { data, error } = await supabase
        .from('student_fee_summary')
        .select('*')
        .in('id', cleanIds)
        .eq('user_id', user.id)

      if (error) throw error
      targetStudents = data || []
    } else if (typeof studentId === 'string' && studentId.trim()) {
      const { data, error } = await supabase
        .from('student_fee_summary')
        .select('*')
        .eq('id', studentId.trim())
        .eq('user_id', user.id)
        .maybeSingle()
       
      if (error) throw error
      if (data) targetStudents = [data]
    } else {
      return NextResponse.json({ error: 'Invalid request: provide studentId, studentIds, or callAll: true' }, { status: 400 })
    }

    if (targetStudents.length === 0) {
      return NextResponse.json({ success: true, message: 'No students to call', total: 0, successful: 0, failed: 0, results: [] })
    }
    
    // Fetch school name from settings
    const { data: schoolSettings } = await supabase
      .from('school_settings')
      .select('school_name')
      .eq('user_id', user.id)
      .maybeSingle()

    const schoolName = schoolSettings?.school_name || 'Ayushman Educational Academy'

    let successful = 0
    let failed = 0
    const results = []

    const apiKey = process.env.ELEVENLABS_API_KEY
    const agentId = process.env.ELEVENLABS_AGENT_ID
    const phoneNumberId = process.env.ELEVENLABS_PHONE_NUMBER_ID

    if (!apiKey || !agentId || !phoneNumberId) {
      return NextResponse.json({ error: 'ElevenLabs configuration missing' }, { status: 500 })
    }

    // Process calls with capped loop
    for (const student of targetStudents.slice(0, MAX_BATCH_CALLS)) {
      try {
        const mobile = student.mobile
        if (!mobile || typeof mobile !== 'string') {
          failed++
          results.push({ id: student.id, name: student.name, status: 'failed', error: 'No mobile number' })
          continue
        }

        // Format to standard Indian phone number format +91
        const cleanMobile = mobile.replace(/\D/g, '')
        let formattedMobile = cleanMobile
        
        if (cleanMobile.length === 10) {
          formattedMobile = `+91${cleanMobile}`
        } else if (!cleanMobile.startsWith('+') && !cleanMobile.startsWith('91')) {
          formattedMobile = `+91${cleanMobile}`
        } else if (!cleanMobile.startsWith('+')) {
          formattedMobile = `+${cleanMobile}`
        }

        const response = await fetch('https://api.elevenlabs.io/v1/convai/twilio/outbound-call', {
          method: 'POST',
          headers: {
            'xi-api-key': apiKey,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            agent_id: agentId,
            agent_phone_number_id: phoneNumberId,
            to_phone_number: formattedMobile,
            conversation_initiation_client_data: {
              dynamic_variables: {
                student_name: student.name,
                class_name: student.class || '',
                due_amount: String(student.remaining_fee || 0),
                school_name: schoolName,
                guardian_name: student.guardian_name || 'Abhibhavak'
              }
            }
          })
        })

        if (!response.ok) {
          const errText = await response.text()
          failed++
          results.push({ id: student.id, name: student.name, status: 'failed', error: errText })
        } else {
          const callData = await response.json()
          successful++
          results.push({ id: student.id, name: student.name, status: 'initiated', call_id: callData.call_id || callData.conversation_id })
        }

        await delay(500)
      } catch (err: any) {
        failed++
        results.push({ id: student.id, name: student.name, status: 'failed', error: err.message })
      }
    }

    return NextResponse.json({
      success: true,
      total: targetStudents.length,
      successful,
      failed,
      results
    })
  } catch (error: any) {
    console.error('Call Reminder Error:', error)
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 })
  }
}
