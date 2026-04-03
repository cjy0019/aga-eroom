'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Progress } from '@/components/ui/progress'
import { useNamingStore } from '@/lib/store/naming'
import type { Gender } from '@/types'

const TOTAL_STEPS = 3

const STEP_TITLES = [
  '아기 기본 정보',
  '생년월일 & 시간',
  '부모님 정보 & 요청사항',
]

const STEP_EMOJIS = ['👶', '🗓️', '💌']

export default function NamePage() {
  const router = useRouter()
  const { formData, setFormData } = useNamingStore()
  const [step, setStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Local form state
  const [lastName, setLastName] = useState(formData.lastName ?? '')
  const [gender, setGender] = useState<Gender | ''>(formData.gender ?? '')
  const [birthDate, setBirthDate] = useState(formData.birthDate ?? '')
  const [birthTime, setBirthTime] = useState(formData.birthTime ?? '')
  const [parentNames, setParentNames] = useState(formData.parentNames ?? '')
  const [specialRequests, setSpecialRequests] = useState(formData.specialRequests ?? '')

  const canProceedStep1 = lastName.trim().length > 0 && gender !== ''
  const canProceedStep2 = birthDate.trim().length > 0

  function handleNext() {
    setError(null)
    if (step < TOTAL_STEPS) {
      setStep(step + 1)
    }
  }

  function handleBack() {
    setError(null)
    if (step > 1) setStep(step - 1)
    else router.push('/')
  }

  async function handleSubmit() {
    setIsLoading(true)
    setError(null)

    const data = {
      lastName: lastName.trim(),
      gender: gender as Gender,
      birthDate,
      birthTime: birthTime || undefined,
      parentNames: parentNames.trim() || undefined,
      specialRequests: specialRequests.trim() || undefined,
    }

    setFormData(data)

    try {
      const res = await fetch('/api/naming-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error ?? '요청 실패')
      }

      const { requestId } = await res.json()
      useNamingStore.getState().setRequestId(requestId)
      router.push(`/payment?requestId=${requestId}`)
    } catch (e) {
      setError(e instanceof Error ? e.message : '오류가 발생했습니다.')
      setIsLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-8">

      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={handleBack}
          className="w-9 h-9 flex items-center justify-center rounded-full bg-white shadow-sm text-gray-600 hover:bg-gray-50"
        >
          ←
        </button>
        <div className="flex-1">
          <Progress value={step} max={TOTAL_STEPS} />
        </div>
        <span className="text-xs text-gray-400 whitespace-nowrap">{step}/{TOTAL_STEPS}</span>
      </div>

      {/* Step Title */}
      <div className="mb-8">
        <div className="text-4xl mb-2">{STEP_EMOJIS[step - 1]}</div>
        <h1 className="text-2xl font-black text-gray-900">{STEP_TITLES[step - 1]}</h1>
      </div>

      {/* Step 1: 기본 정보 */}
      {step === 1 && (
        <div className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="lastName">아기 성씨 <span className="text-rose-500">*</span></Label>
            <Input
              id="lastName"
              placeholder="예) 김, 이, 박"
              maxLength={2}
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
            />
            <p className="text-xs text-gray-400">성(姓)만 입력해주세요 (1~2글자)</p>
          </div>

          <div className="space-y-2">
            <Label>성별 <span className="text-rose-500">*</span></Label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setGender('male')}
                className={`py-4 rounded-2xl border-2 font-bold text-lg transition-all ${
                  gender === 'male'
                    ? 'border-blue-400 bg-blue-50 text-blue-600'
                    : 'border-gray-200 bg-white text-gray-500 hover:border-gray-300'
                }`}
              >
                👦 남아
              </button>
              <button
                type="button"
                onClick={() => setGender('female')}
                className={`py-4 rounded-2xl border-2 font-bold text-lg transition-all ${
                  gender === 'female'
                    ? 'border-rose-400 bg-rose-50 text-rose-600'
                    : 'border-gray-200 bg-white text-gray-500 hover:border-gray-300'
                }`}
              >
                👧 여아
              </button>
            </div>
          </div>

          <Button
            size="lg"
            onClick={handleNext}
            disabled={!canProceedStep1}
            className="rounded-2xl"
          >
            다음으로 →
          </Button>
        </div>
      )}

      {/* Step 2: 생년월일 */}
      {step === 2 && (
        <div className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="birthDate">생년월일 <span className="text-rose-500">*</span></Label>
            <Input
              id="birthDate"
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              max={new Date().toISOString().split('T')[0]}
            />
            <p className="text-xs text-gray-400">예정일도 괜찮아요 🙂</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="birthTime">출생 시간 <span className="text-gray-400 font-normal">(선택)</span></Label>
            <Input
              id="birthTime"
              type="time"
              value={birthTime}
              onChange={(e) => setBirthTime(e.target.value)}
            />
            <p className="text-xs text-gray-400">시간을 알면 사주 분석이 더 정확해져요</p>
          </div>

          <Button
            size="lg"
            onClick={handleNext}
            disabled={!canProceedStep2}
            className="rounded-2xl"
          >
            다음으로 →
          </Button>
        </div>
      )}

      {/* Step 3: 부모 정보 & 요청사항 */}
      {step === 3 && (
        <div className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="parentNames">부모님 이름 <span className="text-gray-400 font-normal">(선택)</span></Label>
            <Input
              id="parentNames"
              placeholder="예) 김철수, 이영희"
              value={parentNames}
              onChange={(e) => setParentNames(e.target.value)}
            />
            <p className="text-xs text-gray-400">획수 균형을 위해 활용돼요</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="specialRequests">원하는 느낌 / 키워드 <span className="text-gray-400 font-normal">(선택)</span></Label>
            <Textarea
              id="specialRequests"
              placeholder="예) 강인하고 멋진 이름, 자연에서 영감받은 이름, 받침 없는 이름..."
              value={specialRequests}
              onChange={(e) => setSpecialRequests(e.target.value)}
              maxLength={200}
              rows={3}
            />
            <p className="text-xs text-gray-400 text-right">{specialRequests.length}/200</p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-3">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <div className="bg-amber-50 rounded-xl p-4 border border-amber-100">
            <p className="text-sm font-bold text-gray-700 mb-1">📋 입력 정보 확인</p>
            <div className="text-xs text-gray-600 space-y-1">
              <p>성씨: <span className="font-semibold">{lastName}</span></p>
              <p>성별: <span className="font-semibold">{gender === 'male' ? '남아 👦' : '여아 👧'}</span></p>
              <p>생년월일: <span className="font-semibold">{birthDate}</span></p>
              {birthTime && <p>출생시간: <span className="font-semibold">{birthTime}</span></p>}
            </div>
          </div>

          <Button
            size="lg"
            onClick={handleSubmit}
            disabled={isLoading}
            className="rounded-2xl"
          >
            {isLoading ? '처리 중...' : '결제하고 이름 받기 💳'}
          </Button>

          <p className="text-center text-xs text-gray-400">
            결제 후 즉시 AI가 이름을 분석해드려요 ✨
          </p>
        </div>
      )}

    </div>
  )
}
