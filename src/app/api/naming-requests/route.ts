import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createServiceClient } from '@/lib/supabase/server'
import { generateOrderId } from '@/lib/utils'

const requestSchema = z.object({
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
    const parsed = requestSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: '입력 데이터가 올바르지 않습니다.' },
        { status: 400 }
      )
    }

    const supabase = createServiceClient()
    const requestId = generateOrderId()

    const { error } = await supabase.from('naming_requests').insert({
      id: requestId,
      last_name: parsed.data.lastName,
      baby_gender: parsed.data.gender,
      birth_date: parsed.data.birthDate,
      birth_time: parsed.data.birthTime ?? null,
      parent_names: parsed.data.parentNames ?? null,
      special_requests: parsed.data.specialRequests ?? null,
      status: 'pending',
      amount: 3000,
    })

    if (error) {
      console.error('DB insert error:', error)
      return NextResponse.json(
        { error: '요청 생성에 실패했습니다.' },
        { status: 500 }
      )
    }

    return NextResponse.json({ requestId })
  } catch (error) {
    console.error('Create naming request error:', error)
    return NextResponse.json(
      { error: '서버 오류가 발생했습니다.' },
      { status: 500 }
    )
  }
}
