import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { kakaoPayApprove } from '@/lib/payment/kakao'
import { createServiceClient } from '@/lib/supabase/server'
import { generateNames } from '@/lib/claude/naming'

const approveSchema = z.object({
  pgToken: z.string(),
  requestId: z.string().uuid(),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const parsed = approveSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: '올바르지 않은 결제 정보입니다.' },
        { status: 400 }
      )
    }

    const { pgToken, requestId } = parsed.data
    const supabase = createServiceClient()

    // payments 테이블에서 tid 조회
    const { data: paymentData } = await supabase
      .from('payments')
      .select('kakao_tid, status')
      .eq('request_id', requestId)
      .single()

    if (!paymentData || paymentData.status !== 'pending') {
      return NextResponse.json(
        { error: '유효하지 않은 결제 요청입니다.' },
        { status: 400 }
      )
    }

    // 카카오페이 승인
    const approved = await kakaoPayApprove({
      tid: paymentData.kakao_tid,
      orderId: requestId,
      userId: requestId,
      pgToken,
    })

    // naming_request 상태 업데이트
    await supabase
      .from('naming_requests')
      .update({
        status: 'paid',
        paid_at: approved.approved_at,
        amount: approved.amount.total,
      })
      .eq('id', requestId)

    // payments 상태 업데이트
    await supabase
      .from('payments')
      .update({ status: 'paid' })
      .eq('request_id', requestId)

    // 작명 요청 데이터 조회
    const { data: namingRequest } = await supabase
      .from('naming_requests')
      .select('last_name, baby_gender, birth_date, birth_time, parent_names, special_requests')
      .eq('id', requestId)
      .single()

    if (!namingRequest) {
      return NextResponse.json({ success: true, requestId })
    }

    // AI 작명 생성 (비동기 시작 — 실패해도 결제는 성공 처리)
    generateNames({
      lastName: namingRequest.last_name,
      gender: namingRequest.baby_gender,
      birthDate: namingRequest.birth_date,
      birthTime: namingRequest.birth_time ?? undefined,
      parentNames: namingRequest.parent_names ?? undefined,
      specialRequests: namingRequest.special_requests ?? undefined,
    })
      .then(async (result) => {
        await supabase.from('naming_results').insert({
          request_id: requestId,
          names: result.suggestions,
          summary: result.summary,
        })
        await supabase
          .from('naming_requests')
          .update({ status: 'completed' })
          .eq('id', requestId)
      })
      .catch((err) => console.error('AI naming error after payment:', err))

    return NextResponse.json({ success: true, requestId })
  } catch (error) {
    console.error('KakaoPay approve error:', error)
    return NextResponse.json(
      { error: '결제 승인 중 오류가 발생했습니다.' },
      { status: 500 }
    )
  }
}
