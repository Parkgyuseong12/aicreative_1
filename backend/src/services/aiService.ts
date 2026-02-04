import Anthropic from '@anthropic-ai/sdk';
import type { BlogTitle, TitlePattern, GeneratedTitle } from '../types.js';
import { analyzePatterns, detectPattern } from './analysisService.js';

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

/**
 * AI를 사용하여 블로그 제목 생성
 */
export async function generateTitles(
  keyword: string,
  category: 'fashion' | 'beauty',
  recentTitles: BlogTitle[],
  count: number = 10
): Promise<{ titles: GeneratedTitle[]; patterns: TitlePattern }> {
  // 1. 제목 패턴 분석
  const patterns = analyzePatterns(recentTitles);

  // 2. 프롬프트 생성
  const prompt = buildPrompt(keyword, category, patterns, recentTitles, count);

  console.log('🤖 AI 제목 생성 시작...');

  try {
    // 3. Claude API 호출
    const message = await client.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 2048,
      temperature: 0.8, // 창의성을 위해 약간 높게 설정
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    });

    // 4. 응답 파싱
    const content = message.content[0];
    if (content.type !== 'text') {
      throw new Error('Unexpected response type from Claude API');
    }

    const generatedTitles = parseTitlesFromResponse(content.text, count);

    console.log(`✅ AI 제목 생성 완료: ${generatedTitles.length}개`);

    return {
      titles: generatedTitles,
      patterns,
    };
  } catch (error) {
    console.error('❌ AI 제목 생성 실패:', error);

    // 에러 발생 시 기본 템플릿 기반 제목 생성
    console.log('📝 기본 템플릿으로 폴백');
    const fallbackTitles = generateFallbackTitles(keyword, patterns, count);
    return {
      titles: fallbackTitles,
      patterns,
    };
  }
}

/**
 * Claude API용 프롬프트 생성
 */
function buildPrompt(
  keyword: string,
  category: string,
  patterns: TitlePattern,
  recentTitles: BlogTitle[],
  count: number
): string {
  const categoryName = category === 'fashion' ? '패션' : '뷰티';
  const emojiPercentage = (patterns.emojiUsageRate * 100).toFixed(0);

  // 최근 인기 제목 샘플 (최대 15개)
  const titleSamples = recentTitles
    .slice(0, 15)
    .map((t, i) => `${i + 1}. ${t.text}`)
    .join('\n');

  return `당신은 네이버 블로그 SEO 전문가입니다. 현재 네이버 ${categoryName} 메인에 노출되고 있는 인기 블로그 제목들의 특징을 분석하여, 사용자의 키워드로 노출에 최적화된 제목을 생성해야 합니다.

## 현재 인기 제목들의 특징

- **평균 길이**: ${patterns.averageLength}자
- **이모지 사용률**: ${emojiPercentage}%
- **자주 사용되는 단어**: ${patterns.popularWords.join(', ')}
- **공통 패턴**:
${patterns.commonPatterns.map((p, i) => `  ${i + 1}. ${p}`).join('\n')}

- **구조 분석**:
  - 의문문: ${(patterns.structureTypes.question * 100).toFixed(0)}%
  - 감탄문: ${(patterns.structureTypes.exclamation * 100).toFixed(0)}%
  - 숫자 포함: ${(patterns.structureTypes.numbers * 100).toFixed(0)}%

## 현재 노출 중인 인기 제목 예시

${titleSamples}

## 요구사항

사용자 키워드: **"${keyword}"**

위의 패턴과 스타일을 정확히 모방하여, 네이버 블로그 노출에 최적화된 제목을 **${count}개** 생성해주세요.

### 생성 규칙
1. 각 제목은 **독창적이고 다양**해야 합니다
2. 인기 제목들의 **길이, 이모지 사용률, 단어 선택, 패턴**을 따라야 합니다
3. 자연스럽고 클릭하고 싶은 제목이어야 합니다
4. 현재 트렌드를 반영하되, 키워드를 자연스럽게 포함해야 합니다
5. 과장되거나 어색하지 않아야 합니다

### 출력 형식
각 제목은 번호와 함께 한 줄씩 출력해주세요. 추가 설명 없이 제목만 작성하세요.

예시:
1. ✨ 겨울 코디 완벽 가이드 | 이번 시즌 필수템
2. 요즘 핫한 겨울 코디 TOP 5 🧥 놓치면 후회!
...`;
}

/**
 * AI 응답에서 제목 파싱
 */
function parseTitlesFromResponse(responseText: string, expectedCount: number): GeneratedTitle[] {
  const lines = responseText.split('\n').filter((line) => line.trim());
  const titles: GeneratedTitle[] = [];

  for (const line of lines) {
    // "1. 제목" 또는 "1) 제목" 형식 파싱
    const match = line.match(/^\d+[\.\)]\s*(.+)$/);
    if (match && match[1]) {
      const titleText = match[1].trim();
      if (titleText.length > 5) {
        // 최소 길이 체크
        titles.push({
          text: titleText,
          confidence: 0.95 - titles.length * 0.03, // 순서대로 신뢰도 약간 감소
          pattern: detectPattern(titleText),
        });
      }
    }

    if (titles.length >= expectedCount) break;
  }

  // 충분한 제목이 생성되지 않은 경우 추가 파싱 시도
  if (titles.length < expectedCount / 2) {
    console.warn('⚠️  AI 응답 파싱 결과가 부족함, 전체 텍스트 재파싱 시도');
    // 줄바꿈으로 구분된 모든 비어있지 않은 라인을 제목으로 간주
    const allLines = responseText.split('\n').filter((line) => {
      const cleaned = line.trim().replace(/^\d+[\.\)]\s*/, '');
      return cleaned.length > 10 && cleaned.length < 100;
    });

    for (const line of allLines) {
      if (titles.length >= expectedCount) break;
      const cleaned = line.trim().replace(/^\d+[\.\)]\s*/, '');
      if (!titles.some((t) => t.text === cleaned)) {
        titles.push({
          text: cleaned,
          confidence: 0.85,
          pattern: detectPattern(cleaned),
        });
      }
    }
  }

  return titles.slice(0, expectedCount);
}

/**
 * AI 실패 시 폴백: 템플릿 기반 제목 생성
 */
function generateFallbackTitles(
  keyword: string,
  patterns: TitlePattern,
  count: number
): GeneratedTitle[] {
  const templates = [
    `✨ ${keyword} 추천 | 완벽 정리`,
    `${keyword} 완벽 가이드 💕`,
    `요즘 핫한 ${keyword} TOP 5`,
    `${keyword} 하는 방법 완벽 정리 ✨`,
    `${keyword} 솔직 리뷰 | 실제 사용 후기`,
    `이번 시즌 ${keyword} 필수템 💕`,
    `${keyword} 추천 베스트 모음`,
    `${keyword} 꿀팁 대방출 ✨`,
    `${keyword} 완전 정복! 초보자 가이드`,
    `${keyword} 제대로 알고 시작하자 💕`,
  ];

  return templates.slice(0, count).map((text, index) => ({
    text,
    confidence: 0.7 - index * 0.02,
    pattern: detectPattern(text),
  }));
}
