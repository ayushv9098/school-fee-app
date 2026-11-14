import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import { createClient as createServerClient } from '@/lib/supabase/server'
import { createClient as createAdminClient } from '@supabase/supabase-js'

export async function POST(req: NextRequest) {
  try {
    // 1. Authenticate session
    const supabaseUser = await createServerClient()
    const { data: { user } } = await supabaseUser.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET
    if (!keySecret) {
      return NextResponse.json({ error: 'Razorpay secret not configured' }, { status: 500 })
    }

    const body = await req.json().catch(() => ({}))
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = body

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json({ error: 'Missing payment details' }, { status: 400 })
    }

    // 2. Cryptographic signature verification
    const expectedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex')

    if (expectedSignature !== razorpay_signature) {
      return NextResponse.json(
        { error: 'Invalid payment signature' },
        { status: 400 }
      )
    }

    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (!serviceKey) {
      return NextResponse.json({ error: 'Service role key missing' }, { status: 500 })
    }

    const supabaseAdmin = createAdminClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      serviceKey
    )

    // 3. Replay prevention: check if this payment ID was already processed
    const { data: existingSub } = await supabaseAdmin
      .from('subscriptions')
      .select('id, user_id, status')
      .eq('razorpay_payment_id', razorpay_payment_id)
      .maybeSingle()

    if (existingSub) {
      return NextResponse.json({ 
        success: true, 
        message: 'Payment already processed and subscription active', 
        subscriptionId: existingSub.id 
      })
    }

    // 4. Record subscription strictly bound to authenticated user.id from session
    const { data: insertedSub, error: insertError } = await supabaseAdmin
      .from('subscriptions')
      .insert({
        user_id: user.id, // Strictly bound to authenticated session user.id
        email: user.email || null,
        razorpay_payment_id,
        razorpay_order_id,
        status: 'active',
        expires_at: new Date(
          Date.now() + 30 * 24 * 60 * 60 * 1000 // 30 days
        ).toISOString(),
      })
      .select('id, status, expires_at')
      .single()

    if (insertError) {
      console.error('Subscription insert error:', insertError)
      return NextResponse.json(
        { error: 'Failed to record subscription' },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true, subscription: insertedSub })
  } catch (err: any) {
    console.error('Verification error:', err)
    return NextResponse.json(
      { error: 'Verification failed' },
      { status: 500 }
    )
  }
}
