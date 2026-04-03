import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-rose-50 via-orange-50 to-amber-50">
      <div className="mx-auto max-w-md px-4 py-12">

        {/* Hero */}
        <div className="text-center space-y-4 pt-8">
          <div className="text-7xl animate-bounce">👶</div>
          <h1 className="text-4xl font-black text-gray-900 tracking-tight">
            아가<span className="text-rose-500">작명</span>
          </h1>
          <p className="text-gray-500 text-sm font-medium tracking-widest uppercase">
            AI 사주 기반 아기 이름 서비스
          </p>
        </div>

        {/* Main Copy */}
        <div className="mt-8 bg-white rounded-3xl p-6 shadow-sm border border-rose-100">
          <p className="text-lg font-bold text-gray-800 leading-snug text-center">
            우리 아기 이름,<br />
            <span className="text-rose-500">AI가 사주 보고</span> 골라드려요 🔮
          </p>
          <p className="mt-3 text-sm text-gray-500 text-center leading-relaxed">
            음양오행 분석 + 한자 의미 + 트렌드까지<br />
            딱 10개만 추천해 드립니다
          </p>
        </div>

        {/* Features */}
        <div className="mt-6 grid grid-cols-3 gap-3">
          <div className="bg-white rounded-2xl p-4 text-center shadow-sm border border-orange-100">
            <div className="text-3xl mb-2">🔮</div>
            <p className="text-xs font-semibold text-gray-700">사주 분석</p>
            <p className="text-xs text-gray-400 mt-1">음양오행<br />균형</p>
          </div>
          <div className="bg-white rounded-2xl p-4 text-center shadow-sm border border-orange-100">
            <div className="text-3xl mb-2">漢</div>
            <p className="text-xs font-semibold text-gray-700">한자 풀이</p>
            <p className="text-xs text-gray-400 mt-1">획수 + 뜻<br />분석</p>
          </div>
          <div className="bg-white rounded-2xl p-4 text-center shadow-sm border border-orange-100">
            <div className="text-3xl mb-2">✨</div>
            <p className="text-xs font-semibold text-gray-700">AI 추천</p>
            <p className="text-xs text-gray-400 mt-1">최대 10개<br />맞춤 추천</p>
          </div>
        </div>

        {/* CTA */}
        <div className="mt-8 space-y-3">
          <Link href="/name" className="block">
            <Button size="lg" className="text-lg font-black rounded-2xl shadow-md shadow-rose-200">
              이름 짓기 시작하기 →
            </Button>
          </Link>
          <p className="text-center text-sm text-gray-400">
            단 <span className="font-bold text-gray-600">3,000원</span>으로 평생 쓸 이름을 ✨
          </p>
        </div>

        {/* Social Proof */}
        <div className="mt-8 bg-amber-50 rounded-2xl p-4 border border-amber-100">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-yellow-400 text-sm">★★★★★</span>
            <span className="text-xs text-gray-500">실제 후기</span>
          </div>
          <p className="text-sm text-gray-700 leading-relaxed">
            &ldquo;작명소 가려고 했는데 3만원이라기에... 여기서 했더니 훨씬 마음에 들어요 😭&rdquo;
          </p>
          <p className="text-xs text-gray-400 mt-2">— 초보 엄마 김○○님</p>
        </div>

        {/* Process */}
        <div className="mt-8 space-y-3">
          <h2 className="text-sm font-bold text-gray-500 text-center tracking-widest uppercase">이용 방법</h2>
          <div className="space-y-2">
            {[
              { step: '01', text: '아기 정보 입력 (생년월일, 성별, 성씨)' },
              { step: '02', text: '간편결제 (3,000원, 카카오페이 가능)' },
              { step: '03', text: 'AI가 분석한 이름 10개 확인 🎉' },
            ].map(({ step, text }) => (
              <div key={step} className="flex items-center gap-3 bg-white rounded-xl p-3 shadow-sm">
                <span className="w-8 h-8 bg-rose-100 text-rose-600 rounded-full text-xs font-black flex items-center justify-center flex-shrink-0">
                  {step}
                </span>
                <span className="text-sm text-gray-700">{text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-12 pb-8 text-center text-xs text-gray-300 space-y-1">
          <p>아가작명 © 2025</p>
          <p>사주 분석은 참고용이며, 최종 결정은 부모님께서 해주세요 🙏</p>
        </div>

      </div>
    </main>
  )
}
