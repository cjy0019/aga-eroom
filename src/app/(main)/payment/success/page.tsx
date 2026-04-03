'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'

export default function PaymentSuccessPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const requestId = searchParams.get('requestId')
  const paymentKey = searchParams.get('paymentKey')
  const amount = searchParams.get('amount')

  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    if (!requestId || !paymentKey || !amount) {
      router.replace('/')
      return
    }

    async function confirm() {
      try {
        const res = await fetch('/api/payment/confirm', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            paymentKey,
            orderId: requestId,
            amount: Number(amount),
          }),
        })

        if (!res.ok) {
          const err = await res.json()
          throw new Error(err.error ?? '결제 확인 실패')
        }

        setStatus('success')

        // 작명 API 호출 후 결과 페이지로
        const stored = JSON.parse(
          localStorage.getItem('naming-store') ?? '{}'
        )
        const formData = stored?.state?.formData ?? {}

        const namingRes = await fetch('/api/naming', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            requestId,
            ...formData,
          }),
        })

        if (!namingRes.ok) throw new Error('AI 작명 중 오류가 발생했습니다.')

        router.push(`/result?requestId=${requestId}`)
      } catch (e) {
        console.error(e)
        setErrorMsg(e instanceof Error ? e.message : '오류가 발생했습니다.')
        setStatus('error')
      }
    }

    confirm()
  }, [requestId, paymentKey, amount, router])

  if (status === 'loading' || status === 'success') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="text-5xl animate-pulse">🔮</div>
          <p className="text-lg font-bold text-gray-800">
            {status === 'loading' ? '결제 확인 중...' : 'AI가 이름을 분석하고 있어요...'}
          </p>
          <p className="text-sm text-gray-500">잠깐만 기다려 주세요 ✨</p>
          <div className="flex justify-center gap-1 pt-2">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="w-2 h-2 bg-rose-400 rounded-full animate-bounce"
                style={{ animationDelay: `${i * 0.15}s` }}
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
        <h2 className="text-xl font-bold text-gray-800">오류가 발생했어요</h2>
        <p className="text-sm text-gray-500">{errorMsg}</p>
        <button
          onClick={() => router.push('/')}
          className="mt-4 px-6 py-3 bg-rose-500 text-white rounded-xl font-semibold"
        >
          처음으로 돌아가기
        </button>
      </div>
    </div>
  )
}
