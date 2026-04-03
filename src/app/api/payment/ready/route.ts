import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { kakaoPayReady, NAMING_PRICE } from '@/lib/payment/kakao'
import { createServiceClient } from '@/lib/supabase/server'

const readySchema = z.object({
  requestId: z.string().uuid(),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const parsed = readySchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: '올바르지 않은 요청입니다.' },
        { status: 400 }
      )
    }

    const { requestId } = parsed.data
    const supabase = createServiceClient()

    // DB에서 주문 확인
    const { data: requestData } = await supabase
      .from('naming_requests')
      .select('id, status, last_name')
      .eq('id', requestId)
      .single()

    if (!requestData || requestData.status !== 'pending') {
      return NextResponse.json(
        { error: '유효하지 않은 주문이거나 이미 결제된 주문입니다.' },
        { status: 400 }
      )
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'

    const readyResponse = await kakaoPayReady({
      orderId: requestId,
      userId: requestId,
      itemName: `아가작명 AI 작명 서비스 (${requestData.last_name} 아기)`,
      quantity: 1,
      totalAmount: NAMING_PRICE,
      taxFreeAmount: 0,
      approvalUrl: `${appUrl}/payment/approve?requestId=${requestId}`,
      cancelUrl: `${appUrl}/payment/fail?requestId=${requestId}&code=USER_CANCEL`,
      failUrl: `${appUrl}/payment/fail?requestId=${requestId}`,
    })

    // tid를 DB에 저장
    await supabase.from('payments').insert({
      request_id: requestId,
      kakao_tid: readyResponse.tid,
      amount: NAMING_PRICE,
      status: 'pending',
    })

    return NextResponse.json({
      redirectUrl: readyResponse.next_redirect_mobile_url,
      pcRedirectUrl: readyResponse.next_redirect_pc_url,
      tid: readyResponse.tid,
    })
  } catch (error) {
    console.error('KakaoPay ready error:', error)
    return NextResponse.json(
      { error: '결제 준비 중 오류가 발생했습니다.' },
      { status: 500 }
    )
  }
}
