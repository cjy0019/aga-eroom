import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { confirmPayment, NAMING_PRICE } from '@/lib/payment/toss'
import { createServiceClient } from '@/lib/supabase/server'

const confirmSchema = z.object({
  paymentKey: z.string(),
  orderId: z.string(),
  amount: z.number(),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const parsed = confirmSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: '결제 정보가 올바르지 않습니다.' },
        { status: 400 }
      )
    }

    const { paymentKey, orderId, amount } = parsed.data

    if (amount !== NAMING_PRICE) {
      return NextResponse.json(
        { error: '결제 금액이 올바르지 않습니다.' },
        { status: 400 }
      )
    }

    const supabase = createServiceClient()

    // DB에서 주문 확인
    const { data: requestData } = await supabase
      .from('naming_requests')
      .select('id, status')
      .eq('id', orderId)
      .single()

    if (!requestData || requestData.status !== 'pending') {
      return NextResponse.json(
        { error: '유효하지 않은 주문입니다.' },
        { status: 400 }
      )
    }

    // 토스페이먼츠 결제 확인
    const payment = await confirmPayment({ paymentKey, orderId, amount })

    // DB 업데이트
    await supabase
      .from('naming_requests')
      .update({
        status: 'paid',
        paid_at: payment.approvedAt,
        amount: payment.totalAmount,
      })
      .eq('id', orderId)

    await supabase.from('payments').insert({
      request_id: orderId,
      toss_payment_key: paymentKey,
      amount: payment.totalAmount,
      status: 'paid',
    })

    return NextResponse.json({ success: true, requestId: orderId })
  } catch (error) {
    console.error('Payment confirm error:', error)
    return NextResponse.json(
      { error: '결제 확인 중 오류가 발생했습니다.' },
      { status: 500 }
    )
  }
}
