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

function generateEmailTemplate({ 
  studentName, 
  className, 
  remainingFee, 
  totalFee, 
  schoolName = 'Ayushman Educational Academy', 
  dueDate 
}: { 
  studentName: string
  className: string
  remainingFee: number
  totalFee?: number
  schoolName?: string
  dueDate?: string
}) {
  const safeStudentName = escapeHtml(studentName)
  const safeClassName = escapeHtml(className)
  const safeSchoolName = escapeHtml(schoolName)
  const safeDueDate = dueDate ? escapeHtml(dueDate) : ''
  const percentage = totalFee && totalFee > 0 ? Math.round((remainingFee / totalFee) * 100) : 0
  
  return {
    subject: `Fee Payment Reminder - ₹${remainingFee.toLocaleString('en-IN')} Pending`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #18181b; }
          .container { max-width: 600px; margin: 0 auto; padding: 24px; }
          .header { background: #18181b; color: white; padding: 28px; border-radius: 12px 12px 0 0; text-align: center; }
          .content { background: #fafafa; padding: 28px; border: 1px #e4e4e7 solid; }
          .fee-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #dc2626; }
          .amount { font-size: 28px; color: #dc2626; font-weight: bold; }
          .footer { background: #f4f4f5; padding: 20px; text-align: center; font-size: 12px; color: #71717a; border-radius: 0 0 12px 12px; }
          .student-info { background: #fff; padding: 16px; border-radius: 8px; margin: 12px 0; border: 1px solid #e4e4e7; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1 style="margin: 0; font-size: 22px;">${safeSchoolName}</h1>
            <p style="margin: 6px 0 0 0; opacity: 0.8; font-size: 14px;">Fee Payment Reminder</p>
          </div>
          
          <div class="content">
            <p>Dear Parent/Guardian,</p>
            <p>This is a friendly reminder regarding the pending school fee payment for your ward.</p>
            
            <div class="student-info">
              <h3 style="margin-top: 0; font-size: 15px;">Student Details</h3>
              <p style="margin: 4px 0;"><strong>Name:</strong> ${safeStudentName}</p>
              <p style="margin: 4px 0;"><strong>Class:</strong> ${safeClassName}</p>
              ${safeDueDate ? `<p style="margin: 4px 0;"><strong>Due Date:</strong> ${safeDueDate}</p>` : ''}
            </div>
            
            <div class="fee-box">
              <h3 style="margin-top: 0; font-size: 15px;">Pending Amount</h3>
              <p class="amount">₹${remainingFee.toLocaleString('en-IN')}</p>
              ${totalFee ? `<p style="margin: 4px 0; font-size: 13px; color: #71717a;">Total Fee: ₹${totalFee.toLocaleString('en-IN')} (${percentage}% pending)</p>` : ''}
            </div>
            
            <p style="font-size: 13px; color: #52525b;">Please clear the dues at your earliest convenience. If you have already paid, please disregard this reminder.</p>
          </div>
          
          <div class="footer">
            <p style="margin: 0;"><strong>${safeSchoolName}</strong></p>
            <p style="margin: 4px 0;">This is an automated message.</p>
          </div>
        </div>
      </body>
      </html>
    `,
  }
}

export async function POST(req: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Authorize: Verify admin access (staff/teachers forbidden)
    const { data: teacherProfile } = await supabase
      .from('teachers')
      .select('id, role')
      .eq('auth_user_id', user.id)
      .maybeSingle()

    if (teacherProfile && (teacherProfile.role === 'teacher' || teacherProfile.role === 'attendance_staff')) {
      return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 })
    }

    const resendApiKey = process.env.RESEND_API_KEY
    if (!resendApiKey) {
      return NextResponse.json({ error: 'Email service not configured' }, { status: 500 })
    }

    const body = await req.json().catch(() => ({}))
    const { 
      to, 
      studentName, 
      className, 
      remainingFee, 
      totalFee, 
      schoolName, 
      dueDate 
    } = body

    if (!to || !isValidEmail(to) || !studentName || remainingFee === undefined || remainingFee === null) {
      return NextResponse.json(
        { error: 'Missing or invalid required fields: valid email (to), studentName, remainingFee' }, 
        { status: 400 }
      )
    }

    const resend = new Resend(resendApiKey)

    const emailContent = generateEmailTemplate({
      studentName: String(studentName),
      className: String(className || ''),
      remainingFee: Math.max(0, Number(remainingFee) || 0),
      totalFee: totalFee ? Math.max(0, Number(totalFee)) : undefined,
      schoolName: schoolName ? String(schoolName) : undefined,
      dueDate: dueDate ? String(dueDate) : undefined
    })

    const { data, error } = await resend.emails.send({
      from: process.env.EMAIL_FROM || 'onboarding@resend.dev',
      to: to.trim().toLowerCase(),
      subject: emailContent.subject,
      html: emailContent.html,
    })

    if (error) {
      console.error('Email error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ 
      success: true, 
      data,
      message: `Email sent successfully to ${to}`
    })
  } catch (error: any) {
    console.error('Server error in send-reminder:', error)
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 })
  }
}
