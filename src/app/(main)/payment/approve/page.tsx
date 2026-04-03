'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'

export default function PaymentApprovePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const requestId = searchParams.get('requestId')
  const pgToken = searchParams.get('pg_token')

  const [phase, setPhase] = useState<'approving' | 'naming' | 'error'>('approving')
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    if (!requestId || !pgToken) {
      router.replace('/')
      return
    }

    async function approve() {
      try {
        // 카카오페이 승인 API 호출
        const res = await fetch('/api/payment/approve', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ pgToken, requestId }),
        })

        if (!res.ok) {
          const err = await res.json()
          throw new Error(err.error ?? '결제 승인 실패')
        }

        setPhase('naming')

        // AI 작명은 서버에서 비동기 처리 중 — 결과 폴링
        let attempts = 0
        const poll = setInterval(async () => {
          attempts++
          try {
            const r = await fetch(`/api/naming-status?requestId=${requestId}`)
            if (r.ok) {
              const { ready } = await r.json()
              if (ready) {
                clearInterval(poll)
                router.push(`/result?requestId=${requestId}`)
              }
            }
          } catch {
            // 폴링 실패는 무시
          }
          if (attempts >= 30) {
            clearInterval(poll)
            // 30초 후에도 준비 안 되면 그냥 결과 페이지로 (로딩 표시)
            router.push(`/result?requestId=${requestId}`)
          }
        }, 1000)
      } catch (e) {
        setErrorMsg(e instanceof Error ? e.message : '오류가 발생했습니다.')
        setPhase('error')
      }
    }

    approve()
  }, [requestId, pgToken, router])

  if (phase === 'approving' || phase === 'naming') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4 px-4">
          <div className="text-6xl animate-pulse">
            {phase === 'approving' ? '💛' : '🔮'}
          </div>
          <p className="text-xl font-black text-gray-800">
            {phase === 'approving' ? '결제 승인 중...' : 'AI가 이름을 분석하고 있어요'}
          </p>
          <p className="text-sm text-gray-500 leading-relaxed">
            {phase === 'approving'
              ? '잠깐만요, 카카오페이 확인 중이에요'
              : '사주를 보고 딱 맞는 이름을 찾고 있어요 ✨'}
          </p>
          <div className="flex justify-center gap-1.5 pt-2">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="w-2.5 h-2.5 bg-yellow-400 rounded-full animate-bounce"
                style={{ animationDelay: `${i * 0.2}s` }}
              />
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center space-y-4">
        <div className="text-5xl">😢</div>
        <h2 className="text-xl font-bold text-gray-800">결제 처리 중 오류가 발생했어요</h2>
        <p className="text-sm text-gray-500">{errorMsg}</p>
        <div className="flex gap-3 justify-center pt-2">
          <button
            onClick={() => router.push(`/payment?requestId=${requestId}`)}
            className="px-6 py-3 bg-yellow-400 text-gray-900 rounded-xl font-semibold text-sm"
          >
            다시 시도
          </button>
          <button
            onClick={() => router.push('/')}
            className="px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold text-sm"
          >
            처음으로
          </button>
        </div>
      </div>
    </div>
  )
}
