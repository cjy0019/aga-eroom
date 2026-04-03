import Anthropic from '@anthropic-ai/sdk'
import type { NamingRequest, NameSuggestion } from '@/types'

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

const SYSTEM_PROMPT = `당신은 한국의 전통 작명 전문가입니다. 사주(四柱), 음양오행(陰陽五行), 한자 획수, 한자 의미를 종합적으로 분석하여 아이에게 최적의 이름을 추천합니다.

## 작명 기준
1. **음양오행 균형**: 생년월일시의 사주를 분석하여 부족한 오행(목화토금수)을 이름으로 보완
2. **한자 획수**: 성+이름의 총 획수가 길한 수리(數理)가 되도록 선택
3. **한자 의미**: 긍정적이고 아름다운 뜻을 가진 한자 선택
4. **발음**: 부르기 쉽고 어감이 좋은 이름

## 출력 형식
반드시 다음 JSON 형식으로만 응답하세요:
{
  "suggestions": [
    {
      "name": "지은",
      "hanja": "知恩",
      "hanjaReading": "알 지, 은혜 은",
      "meaning": "지혜롭고 은혜로운 아이",
      "sajuAnalysis": "목(木) 기운을 보강하여 균형잡힌 사주 구성",
      "strokeCount": 18,
      "element": "목",
      "score": 92
    }
  ],
  "summary": "전체 작명 분석 요약"
}`

export async function generateNames(request: NamingRequest): Promise<{
  suggestions: NameSuggestion[]
  summary: string
}> {
  const userPrompt = `다음 아이의 이름을 5개 추천해주세요:

- 성(姓): ${request.lastName}
- 성별: ${request.gender === 'male' ? '남아' : '여아'}
- 생년월일: ${request.birthDate}
${request.birthTime ? `- 출생시간: ${request.birthTime}` : '- 출생시간: 미상'}
${request.parentNames ? `- 부모 이름: ${request.parentNames}` : ''}
${request.specialRequests ? `- 특별 요청: ${request.specialRequests}` : ''}`

  const response = await client.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 2048,
    system: SYSTEM_PROMPT,
    messages: [
      { role: 'user', content: userPrompt }
    ],
  })

  const content = response.content[0]
  if (content.type !== 'text') {
    throw new Error('Unexpected response type from Claude')
  }

  const jsonMatch = content.text.match(/\{[\s\S]*\}/)
  if (!jsonMatch) {
    throw new Error('Failed to parse naming response')
  }

  return JSON.parse(jsonMatch[0])
}
