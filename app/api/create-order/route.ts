import { NextRequest, NextResponse } from 'next/server'
import Razorpay from 'razorpay'
import { createClient } from '@/lib/supabase/server'

export async function POST(req: NextRequest) {
  try {
    // 1. Authenticate session
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID
    const keySecret = process.env.RAZORPAY_KEY_SECRET

    if (!keyId || !keySecret) {
      return NextResponse.json({ error: 'Payment gateway configuration missing' }, { status: 500 })
    }

    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    })

    const order = await razorpay.orders.create({
      amount: 2900, // ₹29 in paise
      currency: 'INR',
      receipt: `rcpt_${user.id.replace(/-/g, '').slice(0, 10)}_${Date.now()}`,
      notes: {
        user_id: user.id,
      }
    })

    return NextResponse.json(order)
  } catch (err: any) {
    console.error('Order creation failed:', err)
    return NextResponse.json({ error: 'Order creation failed' }, { status: 500 })
  }
}
