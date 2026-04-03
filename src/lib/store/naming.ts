'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { NamingRequest } from '@/types'

interface NamingStore {
  // 입력 폼 데이터
  formData: Partial<NamingRequest>
  setFormData: (data: Partial<NamingRequest>) => void
  resetFormData: () => void

  // 결제 관련
  requestId: string | null
  setRequestId: (id: string) => void

  // 현재 단계
  currentStep: number
  setStep: (step: number) => void
}

export const useNamingStore = create<NamingStore>()(
  persist(
    (set) => ({
      formData: {},
      setFormData: (data) =>
        set((state) => ({ formData: { ...state.formData, ...data } })),
      resetFormData: () => set({ formData: {}, requestId: null, currentStep: 1 }),

      requestId: null,
      setRequestId: (id) => set({ requestId: id }),

      currentStep: 1,
      setStep: (step) => set({ currentStep: step }),
    }),
    {
      name: 'naming-store',
      partialize: (state) => ({
        formData: state.formData,
        requestId: state.requestId,
      }),
    }
  )
)
