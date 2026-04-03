const TOSS_SECRET_KEY = process.env.TOSS_SECRET_KEY!
const TOSS_API_BASE = 'https://api.tosspayments.com/v1'

const authHeader = `Basic ${Buffer.from(`${TOSS_SECRET_KEY}:`).toString('base64')}`

export interface TossPaymentConfirmRequest {
  paymentKey: string
  orderId: string
  amount: number
}

export interface TossPaymentResponse {
  paymentKey: string
  orderId: string
  orderName: string
  status: string
  totalAmount: number
  method: string
  approvedAt: string
}

export async function confirmPayment(
  params: TossPaymentConfirmRequest
): Promise<TossPaymentResponse> {
  const response = await fetch(`${TOSS_API_BASE}/payments/confirm`, {
    method: 'POST',
    headers: {
      Authorization: authHeader,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(params),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.message || '결제 확인에 실패했습니다.')
  }

  return response.json()
}

export async function cancelPayment(paymentKey: string, cancelReason: string) {
  const response = await fetch(`${TOSS_API_BASE}/payments/${paymentKey}/cancel`, {
    method: 'POST',
    headers: {
      Authorization: authHeader,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ cancelReason }),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.message || '결제 취소에 실패했습니다.')
  }

  return response.json()
}

export const NAMING_PRICE = 3000 // 원
