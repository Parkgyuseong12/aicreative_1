import type { BlogTitle, TitlePattern } from '../types.js';

/**
 * 제목 데이터를 분석하여 패턴 추출
 */
export function analyzePatterns(titles: BlogTitle[]): TitlePattern {
  if (titles.length === 0) {
    return getDefaultPattern();
  }

  // 1. 평균 길이 계산
  const averageLength = Math.round(
    titles.reduce((sum, t) => sum + t.text.length, 0) / titles.length
  );

  // 2. 이모지 사용률
  const emojiRegex = /[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}✨💕⭐🎉]/gu;
  const titlesWithEmoji = titles.filter((t) => emojiRegex.test(t.text)).length;
  const emojiUsageRate = titlesWithEmoji / titles.length;

  // 3. 구조 타입 분석
  const questionCount = titles.filter((t) => t.text.includes('?') || t.text.includes('까')).length;
  const exclamationCount = titles.filter((t) => t.text.includes('!')).length;
  const numbersCount = titles.filter((t) => /\d+/.test(t.text)).length;

  const structureTypes = {
    question: questionCount / titles.length,
    exclamation: exclamationCount / titles.length,
    numbers: numbersCount / titles.length,
  };

  // 4. 자주 사용되는 단어 추출
  const wordFrequency = new Map<string, number>();
  const stopWords = ['은', '는', '이', '가', '을', '를', '의', '에', '와', '과', '도', '로', '으로'];

  titles.forEach((title) => {
    // 간단한 토크나이징 (실제로는 형태소 분석기 사용 권장)
    const words = title.text
      .replace(/[^\w\sㄱ-ㅎㅏ-ㅣ가-힣]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 2 && !stopWords.includes(w));

    words.forEach((word) => {
      wordFrequency.set(word, (wordFrequency.get(word) || 0) + 1);
    });
  });

  // 빈도순 정렬 후 상위 10개
  const popularWords = Array.from(wordFrequency.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([word]) => word);

  // 5. 공통 패턴 추출
  const commonPatterns = extractCommonPatterns(titles);

  return {
    averageLength,
    commonPatterns,
    popularWords,
    emojiUsageRate,
    structureTypes,
  };
}

/**
 * 공통 패턴 추출 (간단한 휴리스틱)
 */
function extractCommonPatterns(titles: BlogTitle[]): string[] {
  const patterns: string[] = [];

  // 패턴 1: "✨ ... 추천"
  if (titles.some((t) => /✨.*추천/g.test(t.text))) {
    patterns.push('✨ {키워드} 추천');
  }

  // 패턴 2: "... 완벽 가이드"
  if (titles.some((t) => /완벽.*가이드/g.test(t.text) || /가이드/g.test(t.text))) {
    patterns.push('{키워드} 완벽 가이드 💕');
  }

  // 패턴 3: "요즘 핫한 ... TOP N"
  if (titles.some((t) => /요즘|핫한|인기|TOP\s?\d+/gi.test(t.text))) {
    patterns.push('요즘 핫한 {키워드} TOP N');
  }

  // 패턴 4: "... 하는 방법"
  if (titles.some((t) => /하는\s?방법|방법/g.test(t.text))) {
    patterns.push('{키워드} 하는 방법 ✨');
  }

  // 패턴 5: "... 리뷰"
  if (titles.some((t) => /리뷰|후기/g.test(t.text))) {
    patterns.push('{키워드} 솔직 리뷰');
  }

  // 패턴 6: "필수템"
  if (titles.some((t) => /필수템|필수|아이템/g.test(t.text))) {
    patterns.push('{키워드} 필수템 💕');
  }

  // 기본 패턴이 없으면
  if (patterns.length === 0) {
    patterns.push('{키워드} 추천', '{키워드} 꿀팁', '{키워드} 완벽 정리');
  }

  return patterns.slice(0, 5); // 최대 5개
}

/**
 * 기본 패턴 (데이터가 없을 때)
 */
function getDefaultPattern(): TitlePattern {
  return {
    averageLength: 28,
    commonPatterns: [
      '✨ {키워드} 추천',
      '{키워드} 완벽 가이드 💕',
      '요즘 핫한 {키워드} TOP 5',
      '{키워드} 하는 방법',
      '{키워드} 솔직 리뷰',
    ],
    popularWords: ['추천', '리뷰', '꿀팁', '가이드', '완벽', '인기', '필수템', '방법', '정리', '비법'],
    emojiUsageRate: 0.7,
    structureTypes: {
      question: 0.1,
      exclamation: 0.6,
      numbers: 0.3,
    },
  };
}

/**
 * 제목이 특정 패턴에 속하는지 감지
 */
export function detectPattern(title: string): string {
  if (/✨.*추천/g.test(title)) return '이모지 + 추천 패턴';
  if (/가이드/g.test(title)) return '가이드 패턴';
  if (/TOP\s?\d+/gi.test(title)) return 'TOP N 패턴';
  if (/방법/g.test(title)) return '방법 제시 패턴';
  if (/리뷰|후기/g.test(title)) return '리뷰 패턴';
  if (/필수템|필수/g.test(title)) return '필수템 패턴';
  if (/\?|까$/g.test(title)) return '의문문 패턴';
  if (/!/g.test(title)) return '감탄 패턴';
  return '일반 패턴';
}
