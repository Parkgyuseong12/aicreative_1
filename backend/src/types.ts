// 크롤링한 블로그 제목 데이터
export interface BlogTitle {
  text: string;
  url?: string;
  views?: number;
  likes?: number;
  crawledAt: string;
  category: 'fashion' | 'beauty';
}

// 제목 패턴 분석 결과
export interface TitlePattern {
  averageLength: number;
  commonPatterns: string[];
  popularWords: string[];
  emojiUsageRate: number;
  structureTypes: {
    question: number; // 의문문 비율
    exclamation: number; // 감탄문 비율
    numbers: number; // 숫자 포함 비율
  };
}

// AI 생성 제목
export interface GeneratedTitle {
  text: string;
  confidence: number;
  pattern: string;
}

// 제목 생성 요청
export interface GenerateTitleRequest {
  keyword: string;
  count?: number;
  category: 'fashion' | 'beauty';
}

// 제목 생성 응답
export interface GenerateTitleResponse {
  titles: GeneratedTitle[];
  generatedAt: string;
  sourcePatterns: TitlePattern;
}

// 인기 제목 조회 응답
export interface TrendingTitlesResponse {
  titles: BlogTitle[];
  totalCount: number;
  lastCrawledAt: string | null;
}
