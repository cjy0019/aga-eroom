import { notFound } from 'next/navigation'
import Link from 'next/link'
import { createServiceClient } from '@/lib/supabase/server'
import type { NameSuggestion } from '@/types'

const ELEMENT_EMOJI: Record<string, string> = {
  목: '🌳',
  화: '🔥',
  토: '🪨',
  금: '⚡',
  수: '💧',
}

const ELEMENT_COLOR: Record<string, string> = {
  목: 'bg-green-50 text-green-700 border-green-200',
  화: 'bg-red-50 text-red-700 border-red-200',
  토: 'bg-yellow-50 text-yellow-700 border-yellow-200',
  금: 'bg-gray-50 text-gray-700 border-gray-200',
  수: 'bg-blue-50 text-blue-700 border-blue-200',
}

interface ResultPageProps {
  searchParams: { requestId?: string }
}

export default async function ResultPage({ searchParams }: ResultPageProps) {
  const requestId = searchParams.requestId

  if (!requestId) notFound()

  const supabase = createServiceClient()

  const { data: request } = await supabase
    .from('naming_requests')
    .select('last_name, baby_gender, birth_date, status')
    .eq('id', requestId)
    .single()

  if (!request || request.status !== 'paid') notFound()

  const { data: result } = await supabase
    .from('naming_results')
    .select('names, summary, created_at')
    .eq('request_id', requestId)
    .single()

  // 결제는 완료됐지만 AI 작명이 아직 처리 중인 경우
  if (!result) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4 px-4">
          <div className="text-6xl animate-pulse">🔮</div>
          <p className="text-xl font-black text-gray-800">AI가 이름을 분석하고 있어요</p>
          <p className="text-sm text-gray-500">조금만 기다려 주세요 ✨</p>
          <p className="text-xs text-gray-400">이 페이지를 새로고침하면 결과를 확인할 수 있어요</p>
        </div>
      </div>
    )
  }

  const names = result.names as NameSuggestion[]

  return (
    <div className="mx-auto max-w-md px-4 py-8">

      {/* Header */}
      <div className="text-center mb-8">
        <div className="text-5xl mb-3">🎉</div>
        <h1 className="text-2xl font-black text-gray-900">
          {request.last_name} 아기 이름 추천
        </h1>
        <p className="text-sm text-gray-500 mt-2">
          {request.baby_gender === 'male' ? '👦 남아' : '👧 여아'} ·{' '}
          {request.birth_date} 출생
        </p>
      </div>

      {/* AI Summary */}
      {result.summary && (
        <div className="bg-rose-50 rounded-2xl p-4 mb-6 border border-rose-100">
          <p className="text-xs font-bold text-rose-500 uppercase tracking-wider mb-2">🔮 AI 분석 요약</p>
          <p className="text-sm text-gray-700 leading-relaxed">{result.summary}</p>
        </div>
      )}

      {/* Name Cards */}
      <div className="space-y-4 mb-8">
        {names.map((suggestion, index) => (
          <div
            key={index}
            className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100"
          >
            {/* Name + Score */}
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-black text-gray-900">
                    {request.last_name}{suggestion.name}
                  </span>
                  {index === 0 && (
                    <span className="text-xs bg-rose-100 text-rose-600 font-bold px-2 py-0.5 rounded-full">
                      추천 1순위
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-500 mt-0.5">
                  {suggestion.hanja} ({suggestion.hanjaReading})
                </p>
              </div>
              <div className="text-right">
                <div className="text-lg font-black text-rose-500">{suggestion.score}</div>
                <div className="text-xs text-gray-400">점</div>
              </div>
            </div>

            {/* Tags */}
            <div className="flex flex-wrap gap-2 mb-3">
              <span className={`text-xs font-medium px-2 py-1 rounded-full border ${ELEMENT_COLOR[suggestion.element] ?? 'bg-gray-50 text-gray-600 border-gray-200'}`}>
                {ELEMENT_EMOJI[suggestion.element]} {suggestion.element}(오행)
              </span>
              <span className="text-xs font-medium px-2 py-1 rounded-full border bg-purple-50 text-purple-700 border-purple-200">
                획수 {suggestion.strokeCount}획
              </span>
            </div>

            {/* Meaning */}
            <p className="text-sm text-gray-700 leading-relaxed mb-2">
              <span className="font-semibold">뜻:</span> {suggestion.meaning}
            </p>

            {/* Saju Analysis */}
            <div className="bg-gray-50 rounded-xl p-3">
              <p className="text-xs font-bold text-gray-500 mb-1">사주 분석</p>
              <p className="text-xs text-gray-600 leading-relaxed">{suggestion.sajuAnalysis}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Warm Message */}
      <div className="bg-gradient-to-br from-rose-50 to-amber-50 rounded-2xl p-5 border border-rose-100 mb-8 text-center">
        <div className="text-3xl mb-2">💝</div>
        <p className="text-sm text-gray-700 leading-relaxed font-medium">
          어떤 이름을 선택하든,<br />
          부모님의 사랑이 담긴 이름은<br />
          아이에게 가장 좋은 선물이에요 ✨
        </p>
      </div>

      {/* Share / CTA */}
      <div className="space-y-3 pb-8">
        <Link href="/" className="block">
          <button className="w-full py-3 bg-gray-100 text-gray-700 rounded-2xl font-semibold text-sm hover:bg-gray-200 transition-colors">
            다른 이름도 받아보기
          </button>
        </Link>
        <p className="text-center text-xs text-gray-400">
          결과는 이 페이지 주소를 저장해두시면 다시 볼 수 있어요
        </p>
      </div>

    </div>
  )
}
