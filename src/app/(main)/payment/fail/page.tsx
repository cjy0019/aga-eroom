'use client'

import { useRouter, useSearchParams } from 'next/navigation'

export default function PaymentFailPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const requestId = searchParams.get('requestId')
  const errorCode = searchParams.get('code')
  const errorMessage = searchParams.get('message')

  const isUserCancel = errorCode === 'PAY_PROCESS_CANCELED'

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center space-y-4">
        <div className="text-5xl">{isUserCancel ? '😅' : '😢'}</div>
        <h2 className="text-xl font-bold text-gray-800">
          {isUserCancel ? '결제를 취소했어요' : '결제에 실패했어요'}
        </h2>
        <p className="text-sm text-gray-500">
          {isUserCancel
            ? '언제든 다시 시도해 주세요!'
            : errorMessage ?? '일시적인 오류가 발생했어요. 다시 시도해 주세요.'}
        </p>
        <div className="flex gap-3 justify-center pt-2">
          {requestId && (
            <button
              onClick={() => router.push(`/payment?requestId=${requestId}`)}
              className="px-6 py-3 bg-rose-500 text-white rounded-xl font-semibold text-sm"
            >
              다시 결제하기
            </button>
          )}
          <button
            onClick={() => router.push('/name')}
            className="px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold text-sm"
          >
            처음으로
          </button>
        </div>
      </div>
    </div>
  )
}
