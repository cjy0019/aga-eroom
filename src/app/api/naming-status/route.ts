import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  const requestId = request.nextUrl.searchParams.get('requestId')

  if (!requestId) {
    return NextResponse.json({ error: 'requestId 필요' }, { status: 400 })
  }

  const supabase = createServiceClient()

  const { data } = await supabase
    .from('naming_results')
    .select('id')
    .eq('request_id', requestId)
    .single()

  return NextResponse.json({ ready: !!data })
}
