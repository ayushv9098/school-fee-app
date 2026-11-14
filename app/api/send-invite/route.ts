import { Resend } from 'resend'
import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

function escapeHtml(str: string): string {
  if (typeof str !== 'string') return ''
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

function isValidEmail(email: string): boolean {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
}

export async function POST(req: Request) {
  try {
    // 1. Authenticate admin session
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Authorize: Admin check (staff/teachers forbidden from sending invites)
    const { data: callerTeacher } = await supabase
      .from('teachers')
      .select('id, role')
      .eq('auth_user_id', user.id)
      .maybeSingle()

    if (callerTeacher && (callerTeacher.role === 'teacher' || callerTeacher.role === 'attendance_staff')) {
      return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 })
    }

    const resendApiKey = process.env.RESEND_API_KEY
    if (!resendApiKey) {
      return NextResponse.json({ error: 'Email service not configured' }, { status: 500 })
    }

    const body = await req.json().catch(() => ({}))
    const { to, teacherName, teacherId } = body

    if (!to || !isValidEmail(to) || !teacherName) {
      return NextResponse.json({ error: 'Valid recipient email and teacher name are required' }, { status: 400 })
    }

    const cleanEmail = to.trim().toLowerCase()

    // 2. Validate teacher record belongs to this authenticated admin's school
    let teacherQuery = supabase
      .from('teachers')
      .select('id, name, email, user_id')
      .eq('user_id', user.id)

    if (typeof teacherId === 'string' && teacherId.trim()) {
      teacherQuery = teacherQuery.eq('id', teacherId.trim())
    } else {
      teacherQuery = teacherQuery.ilike('email', cleanEmail)
    }

    const { data: teacherRecord, error: teacherErr } = await teacherQuery.maybeSingle()

    if (teacherErr || !teacherRecord) {
      return NextResponse.json({ error: 'Teacher record not found in your school records' }, { status: 404 })
    }

    // 3. Resolve and validate application origin safely
    let origin = process.env.NEXT_PUBLIC_APP_URL
    if (!origin) {
      try {
        const reqUrl = new URL(req.url)
        origin = reqUrl.origin
      } catch {
        origin = 'http://localhost:3000'
      }
    }

    try {
      const parsedOrigin = new URL(origin)
      if (parsedOrigin.protocol !== 'http:' && parsedOrigin.protocol !== 'https:') {
        origin = 'http://localhost:3000'
      }
    } catch {
      origin = 'http://localhost:3000'
    }

    const inviteLink = `${origin}/teacher-signup?email=${encodeURIComponent(cleanEmail)}&teacher_id=${encodeURIComponent(teacherRecord.id)}`
    const safeTeacherName = escapeHtml(teacherName || teacherRecord.name)

    const resend = new Resend(resendApiKey)
    const { data, error } = await resend.emails.send({
      from: process.env.EMAIL_FROM || 'Ayushman Academy <onboarding@resend.dev>',
      to: cleanEmail,
      subject: 'Join Ayushman Educational Academy - Teacher Portal',
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e4e4e7; border-radius: 16px; background-color: #ffffff;">
          <h2 style="color: #18181b; text-align: center; margin-top: 0;">Welcome, ${safeTeacherName}!</h2>
          <p style="color: #52525b; line-height: 1.6; text-align: center;">You have been invited to join the <strong>Ayushman Educational Academy</strong> staff portal.</p>
          
          <div style="text-align: center; margin: 32px 0;">
            <a href="${inviteLink}" style="display: inline-block; background-color: #18181b; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: 500;">Complete Account Setup</a>
          </div>

          <p style="color: #a1a1aa; font-size: 12px; text-align: center; margin-top: 32px;">
            © 2026 Ayushman Educational Academy. All rights reserved.
          </p>
        </div>
      `,
    })

    if (error) {
      console.error('Resend API Error:', error)
      return NextResponse.json({ error: error.message, inviteLink }, { status: 500 })
    }

    return NextResponse.json({ success: true, data, inviteLink })
  } catch (error: any) {
    console.error('Server Error in send-invite:', error)
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 })
  }
}
