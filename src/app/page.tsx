import Link from 'next/link'

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-rose-50 to-white">
      <div className="container mx-auto px-4 py-16 max-w-md">
        <div className="text-center space-y-6">
          <div className="text-6xl">👶</div>
          <h1 className="text-3xl font-bold text-gray-900">
            아가작명
          </h1>
          <p className="text-gray-600 leading-relaxed">
            AI가 사주(음양오행)를 분석하여<br />
            아이에게 가장 잘 맞는 이름을 추천합니다
          </p>
          <div className="space-y-3 pt-4">
            <Link
              href="/name"
              className="block w-full bg-rose-500 hover:bg-rose-600 text-white font-semibold py-4 px-6 rounded-xl transition-colors text-center"
            >
              이름 짓기 시작하기
            </Link>
            <p className="text-sm text-gray-400">1회 이용 3,000원</p>
          </div>
          <div className="grid grid-cols-3 gap-4 pt-8">
            <div className="text-center p-4 bg-white rounded-xl shadow-sm">
              <div className="text-2xl mb-2">🔮</div>
              <p className="text-xs text-gray-600">사주 분석</p>
            </div>
            <div className="text-center p-4 bg-white rounded-xl shadow-sm">
              <div className="text-2xl mb-2">漢</div>
              <p className="text-xs text-gray-600">한자 의미</p>
            </div>
            <div className="text-center p-4 bg-white rounded-xl shadow-sm">
              <div className="text-2xl mb-2">✨</div>
              <p className="text-xs text-gray-600">AI 추천</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
