import { createClient as createServerClient } from '@/lib/supabase/server'
import { createClient as createAdminClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  try {
    // 1. Authenticate caller session
    const supabase = await createServerClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user || !user.email) {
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

    // User can ONLY link their own authenticated session email
    const userEmail = user.email.trim().toLowerCase()

    let teacherId: string | null = null
    try {
      const body = await req.json()
      if (body && typeof body.teacherId === 'string') {
        teacherId = body.teacherId.trim()
      }
    } catch {
      // Body may be empty or not json
    }

    // 2. Locate existing teacher record matching caller's authenticated email
    let teacherQuery = supabaseAdmin
      .from('teachers')
      .select('id, name, role, auth_user_id, email')
      .ilike('email', userEmail)

    if (teacherId) {
      teacherQuery = teacherQuery.eq('id', teacherId)
    }

    const { data: teachers, error: fetchError } = await teacherQuery

    if (fetchError) {
      console.error('Fetch Teacher Error:', fetchError)
      return NextResponse.json({ error: 'Database fetch error', linked: false }, { status: 500 })
    }

    if (!teachers || teachers.length === 0) {
      return NextResponse.json({ 
        error: 'No teacher profile found matching your authenticated email address', 
        linked: false 
      }, { status: 404 })
    }

    const targetTeacher = teachers[0]

    // If already linked to another auth account, prevent takeover
    if (targetTeacher.auth_user_id && targetTeacher.auth_user_id !== user.id) {
      return NextResponse.json({ 
        error: 'This teacher account is already linked to another user', 
        linked: false 
      }, { status: 409 })
    }

    // 3. Strictly update auth_user_id ONLY - NO role tampering permitted
    const { data: updatedTeacher, error: updateError } = await supabaseAdmin
      .from('teachers')
      .update({ auth_user_id: user.id })
      .eq('id', targetTeacher.id)
      .select('id, name, role')
      .single()

    if (updateError) {
      console.error('Teacher Link Update Error:', updateError)
      return NextResponse.json({ error: updateError.message, linked: false }, { status: 500 })
    }

    return NextResponse.json({ 
      success: true, 
      linked: true, 
      teacher: updatedTeacher 
    })
  } catch (error: any) {
    console.error('API Server Error:', error)
    return NextResponse.json({ error: error?.message || 'Server error', linked: false }, { status: 500 })
  }
}
