'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useNamingStore } from '@/lib/store/naming'
import { NAMING_PRICE } from '@/lib/payment/kakao'
import { formatPrice } from '@/lib/utils'

export default function PaymentPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const requestId = searchParams.get('requestId')
  const { formData } = useNamingStore()

  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!requestId || !formData.lastName) {
    if (typeof window !== 'undefined') router.replace('/name')
    return null
  }

  async function handleKakaoPay() {
    setIsLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/payment/ready', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ requestId }),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error ?? '결제 준비 실패')
      }

      const { redirectUrl, pcRedirectUrl } = await res.json()

      // 모바일/PC 분기 리다이렉트
      const isMobile = /Mobi|Android/i.test(navigator.userAgent)
      window.location.href = isMobile ? redirectUrl : pcRedirectUrl
    } catch (e) {
      setError(e instanceof Error ? e.message : '오류가 발생했습니다.')
      setIsLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-8">

      {/* Header */}
      <div className="mb-6">
        <button
          onClick={() => router.back()}
          className="w-9 h-9 flex items-center justify-center rounded-full bg-white shadow-sm text-gray-600 hover:bg-gray-50 mb-4"
        >
          ←
        </button>
        <div className="text-3xl mb-1">💛</div>
        <h1 className="text-2xl font-black text-gray-900">카카오페이로 결제</h1>
        <p className="text-sm text-gray-500 mt-1">안전하고 빠른 카카오페이 간편결제</p>
      </div>

      {/* Order Summary */}
      <div className="bg-white rounded-2xl p-5 mb-6 border border-gray-100 shadow-sm">
        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">주문 정보</p>
        <div className="flex justify-between items-center mb-4">
          <div>
            <p className="font-bold text-gray-800">아가작명 AI 작명 서비스</p>
            <p className="text-sm text-gray-500 mt-0.5">
              {formData.lastName} 아기 · {formData.gender === 'male' ? '남아 👦' : '여아 👧'}
            </p>
          </div>
          <p className="text-xl font-black text-yellow-500">{formatPrice(NAMING_PRICE)}</p>
        </div>

        <div className="border-t border-dashed border-gray-100 pt-3">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <span className="text-lg">🔮</span>
            <span>AI 사주 분석 + 이름 10개 추천</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600 mt-1.5">
            <span className="text-lg">漢</span>
            <span>한자 의미 + 오행 분석 포함</span>
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-3 mb-4">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {/* KakaoPay Button */}
      <button
        onClick={handleKakaoPay}
        disabled={isLoading}
        className="w-full py-4 bg-yellow-400 hover:bg-yellow-500 disabled:opacity-60 text-gray-900 font-black text-lg rounded-2xl transition-all shadow-md shadow-yellow-200 active:scale-[0.98] flex items-center justify-center gap-2"
      >
        {isLoading ? (
          <>
            <div className="w-5 h-5 border-2 border-gray-700 border-t-transparent rounded-full animate-spin" />
            카카오페이 연결 중...
          </>
        ) : (
          <>
            <span className="text-xl">💛</span>
            {formatPrice(NAMING_PRICE)} 카카오페이로 결제
          </>
        )}
      </button>

      <div className="mt-4 space-y-2">
        <p className="text-center text-xs text-gray-400">
          결제 후 AI 작명이 즉시 시작됩니다 ✨
        </p>
        <p className="text-center text-xs text-gray-300">
          카카오페이 앱이 자동으로 열립니다
        </p>
      </div>

    </div>
  )
}
