import { createClient as createServerClient } from '@/lib/supabase/server'
import { createClient as createAdminClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  try {
    // 1. Authenticate caller session
    const supabase = await createServerClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (!serviceKey) {
      return NextResponse.json({ error: 'Service role key missing' }, { status: 500 })
    }

    const supabaseAdmin = createAdminClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      serviceKey
    )

    // 2. Authorize: Verify caller is an admin (teachers/staff are forbidden)
    const { data: teacherRecord } = await supabaseAdmin
      .from('teachers')
      .select('id, role')
      .eq('auth_user_id', user.id)
      .maybeSingle()

    if (teacherRecord && (teacherRecord.role === 'teacher' || teacherRecord.role === 'attendance_staff')) {
      return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 })
    }

    const body = await req.json()
    const {
      email,
      password,
      name,
      subject,
      mobile,
      address,
      monthly_salary,
      shift_start_time,
      shift_end_time,
      role,
      academic_year
    } = body

    if (!email || typeof email !== 'string' || !password || typeof password !== 'string' || !name || typeof name !== 'string') {
      return NextResponse.json({ error: 'Valid Name, Email, and Password are required' }, { status: 400 })
    }

    const cleanEmail = email.trim().toLowerCase()
    const validRoles = ['teacher', 'attendance_staff']
    const assignedRole = validRoles.includes(role) ? role : 'teacher'
    const targetAcademicYear = (typeof academic_year === 'string' && academic_year.trim()) ? academic_year.trim() : '2025-26'

    // 3. Create User in Supabase Auth
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email: cleanEmail,
      password,
      email_confirm: true,
      user_metadata: { 
        name: name.trim(), 
        role: assignedRole, 
        academic_year: targetAcademicYear 
      }
    })

    if (authError) {
      console.error('Auth Creation Error:', authError)
      return NextResponse.json({ error: authError.message }, { status: 400 })
    }

    // 4. Insert into teachers table strictly scoped to authenticated admin's user.id
    const { data: teacherData, error: dbError } = await supabaseAdmin
      .from('teachers')
      .insert({
        user_id: user.id, // Strictly scoped to authenticated admin, never trusting client
        auth_user_id: authData.user.id,
        name: name.trim(),
        subject: typeof subject === 'string' ? subject.trim() : null,
        email: cleanEmail,
        mobile: typeof mobile === 'string' ? mobile.trim() : null,
        address: typeof address === 'string' ? address.trim() : null,
        monthly_salary: Number(monthly_salary) || 0,
        shift_start_time: shift_start_time || null,
        shift_end_time: shift_end_time || null,
        role: assignedRole,
        academic_year: targetAcademicYear
      })
      .select()
      .single()

    if (dbError) {
      console.error('Database Insert Error:', dbError)
      await supabaseAdmin.auth.admin.deleteUser(authData.user.id)
      return NextResponse.json({ error: dbError.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, teacher: teacherData })
  } catch (error: any) {
    console.error('API Server Error:', error)
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 })
  }
}
