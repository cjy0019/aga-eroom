import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: '아가작명 - AI 사주 기반 아기 이름 짓기',
  description: '음양오행과 사주를 분석하여 아이에게 가장 잘 맞는 이름을 추천해 드립니다.',
  keywords: ['아기이름', '작명', '사주', '음양오행', 'AI작명', '한자이름'],
  openGraph: {
    title: '아가작명 - AI 사주 기반 아기 이름 짓기',
    description: '음양오행과 사주를 분석하여 아이에게 가장 잘 맞는 이름을 추천해 드립니다.',
    type: 'website',
    locale: 'ko_KR',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  )
}
