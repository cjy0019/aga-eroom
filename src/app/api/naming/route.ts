import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { generateNames } from '@/lib/claude/naming'
import { createServiceClient } from '@/lib/supabase/server'

const namingSchema = z.object({
  requestId: z.string().uuid(),
  lastName: z.string().min(1).max(2),
  gender: z.enum(['male', 'female']),
  birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  birthTime: z.string().optional(),
  parentNames: z.string().optional(),
  specialRequests: z.string().max(200).optional(),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const parsed = namingSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: '입력 데이터가 올바르지 않습니다.' },
        { status: 400 }
      )
    }

    const { requestId, ...namingRequest } = parsed.data
    const supabase = createServiceClient()

    // 결제 확인
    const { data: paymentData } = await supabase
      .from('naming_requests')
      .select('status, paid_at')
      .eq('id', requestId)
      .single()

    if (!paymentData || paymentData.status !== 'paid') {
      return NextResponse.json(
        { error: '결제가 완료되지 않았습니다.' },
        { status: 403 }
      )
    }

    // AI 작명 생성
    const result = await generateNames(namingRequest)

    // 결과 저장
    await supabase.from('naming_results').insert({
      request_id: requestId,
      names: result.suggestions,
      summary: result.summary,
    })

    return NextResponse.json(result)
  } catch (error) {
    console.error('Naming API error:', error)
    return NextResponse.json(
      { error: '작명 처리 중 오류가 발생했습니다.' },
      { status: 500 }
    )
  }
}
