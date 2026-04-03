'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { loadTossPayments } from '@tosspayments/tosspayments-sdk'
import { useNamingStore } from '@/lib/store/naming'
import { NAMING_PRICE } from '@/lib/payment/toss'
import { formatPrice } from '@/lib/utils'

const CLIENT_KEY = process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY!

export default function PaymentPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const requestId = searchParams.get('requestId')
  const { formData } = useNamingStore()

  const [isReady, setIsReady] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const widgetRef = useRef<any>(null)
  const paymentMethodRef = useRef<HTMLDivElement>(null)
  const agreementRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!requestId || !formData.lastName) {
      router.replace('/name')
      return
    }

    let mounted = true

    async function initToss() {
      const toss = await loadTossPayments(CLIENT_KEY)
      const widgets = toss.widgets({ customerKey: requestId! })
      widgetRef.current = widgets

      await widgets.setAmount({ currency: 'KRW', value: NAMING_PRICE })

      await Promise.all([
        widgets.renderPaymentMethods({
          selector: '#payment-method',
          variantKey: 'DEFAULT',
        }),
        widgets.renderAgreement({
          selector: '#agreement',
          variantKey: 'AGREEMENT',
        }),
      ])

      if (mounted) setIsReady(true)
    }

    initToss().catch(console.error)

    return () => { mounted = false }
  }, [requestId, formData.lastName, router])

  async function handlePayment() {
    if (!widgetRef.current || !requestId) return
    setIsLoading(true)

    try {
      await widgetRef.current.requestPayment({
        orderId: requestId,
        orderName: '아가작명 AI 작명 서비스',
        successUrl: `${window.location.origin}/payment/success?requestId=${requestId}`,
        failUrl: `${window.location.origin}/payment/fail?requestId=${requestId}`,
        customerName: `${formData.lastName} 아기 부모님`,
      })
    } catch (e: unknown) {
      const err = e as { code?: string; message?: string }
      if (err?.code !== 'USER_CANCEL') {
        console.error('Payment error:', e)
      }
      setIsLoading(false)
    }
  }

  if (!requestId || !formData.lastName) return null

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
        <div className="text-3xl mb-1">💳</div>
        <h1 className="text-2xl font-black text-gray-900">결제하기</h1>
        <p className="text-sm text-gray-500 mt-1">카카오페이, 네이버페이 모두 가능해요</p>
      </div>

      {/* Order Summary */}
      <div className="bg-white rounded-2xl p-4 mb-6 border border-gray-100 shadow-sm">
        <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">주문 정보</p>
        <div className="flex justify-between items-center">
          <div>
            <p className="font-bold text-gray-800">아가작명 AI 작명 서비스</p>
            <p className="text-sm text-gray-500 mt-0.5">
              {formData.lastName} 아기 · {formData.gender === 'male' ? '남아 👦' : '여아 👧'}
            </p>
          </div>
          <p className="text-xl font-black text-rose-500">{formatPrice(NAMING_PRICE)}</p>
        </div>
      </div>

      {/* Toss Widget */}
      <div className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm mb-4">
        <div id="payment-method" ref={paymentMethodRef} />
        <div id="agreement" ref={agreementRef} />
      </div>

      {!isReady && (
        <div className="flex items-center justify-center py-8">
          <div className="w-6 h-6 border-2 border-rose-400 border-t-transparent rounded-full animate-spin" />
          <span className="ml-2 text-sm text-gray-500">결제 모듈 로딩 중...</span>
        </div>
      )}

      {/* Pay Button */}
      {isReady && (
        <button
          onClick={handlePayment}
          disabled={isLoading}
          className="w-full py-4 bg-rose-500 hover:bg-rose-600 disabled:opacity-60 text-white font-black text-lg rounded-2xl transition-all shadow-md shadow-rose-200 active:scale-[0.98]"
        >
          {isLoading ? '처리 중...' : `${formatPrice(NAMING_PRICE)} 결제하기`}
        </button>
      )}

      <p className="text-center text-xs text-gray-400 mt-4">
        결제 즉시 AI 작명이 시작됩니다 ✨
      </p>
    </div>
  )
}
