const KAKAO_PAY_API = 'https://open-api.kakaopay.com/online/v1/payment'
const CID = process.env.KAKAO_PAY_CID ?? 'TC0ONETIME'
const SECRET_KEY = process.env.KAKAO_PAY_SECRET_KEY!

const headers = {
  Authorization: `SECRET_KEY ${SECRET_KEY}`,
  'Content-Type': 'application/json',
}

export const NAMING_PRICE = 3000 // 원

export interface KakaoReadyRequest {
  orderId: string
  userId: string
  itemName: string
  quantity: number
  totalAmount: number
  taxFreeAmount: number
  approvalUrl: string
  cancelUrl: string
  failUrl: string
}

export interface KakaoReadyResponse {
  tid: string
  next_redirect_mobile_url: string
  next_redirect_pc_url: string
  next_redirect_app_url: string
  created_at: string
}

export interface KakaoApproveRequest {
  tid: string
  orderId: string
  userId: string
  pgToken: string
}

export interface KakaoApproveResponse {
  tid: string
  cid: string
  status: string
  partner_order_id: string
  partner_user_id: string
  payment_method_type: string
  amount: {
    total: number
    tax_free: number
    vat: number
  }
  approved_at: string
  item_name: string
}

export async function kakaoPayReady(
  params: KakaoReadyRequest
): Promise<KakaoReadyResponse> {
  const res = await fetch(`${KAKAO_PAY_API}/ready`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      cid: CID,
      partner_order_id: params.orderId,
      partner_user_id: params.userId,
      item_name: params.itemName,
      quantity: params.quantity,
      total_amount: params.totalAmount,
      tax_free_amount: params.taxFreeAmount,
      approval_url: params.approvalUrl,
      cancel_url: params.cancelUrl,
      fail_url: params.failUrl,
    }),
  })

  if (!res.ok) {
    const err = await res.json()
    throw new Error(err.message ?? '카카오페이 결제 준비 실패')
  }

  return res.json()
}

export async function kakaoPayApprove(
  params: KakaoApproveRequest
): Promise<KakaoApproveResponse> {
  const res = await fetch(`${KAKAO_PAY_API}/approve`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      cid: CID,
      tid: params.tid,
      partner_order_id: params.orderId,
      partner_user_id: params.userId,
      pg_token: params.pgToken,
    }),
  })

  if (!res.ok) {
    const err = await res.json()
    throw new Error(err.message ?? '카카오페이 결제 승인 실패')
  }

  return res.json()
}
