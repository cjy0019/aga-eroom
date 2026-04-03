export type Gender = 'male' | 'female'

export interface NamingRequest {
  lastName: string
  gender: Gender
  birthDate: string      // YYYY-MM-DD
  birthTime?: string     // HH:mm (optional)
  parentNames?: string   // 부모 이름 (획수 균형용)
  specialRequests?: string
}

export interface NameSuggestion {
  name: string           // 한글 이름 (성 제외)
  hanja: string          // 한자 표기
  hanjaReading: string   // 한자 음독
  meaning: string        // 한자 의미
  sajuAnalysis: string   // 사주/오행 분석
  strokeCount: number    // 획수
  element: string        // 오행 (목화토금수)
  score: number          // AI 추천 점수 (0-100)
}

export interface NamingResult {
  requestId: string
  suggestions: NameSuggestion[]
  summary: string
  createdAt: string
}

export interface PaymentInfo {
  orderId: string
  amount: number
  orderName: string
  customerName: string
  customerEmail?: string
}

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'cancelled'
