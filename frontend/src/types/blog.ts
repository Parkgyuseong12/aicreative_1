// 백엔드 API 타입 정의
export interface GeneratedTitle {
  text: string;
  confidence: number;
  pattern: string;
}

export interface TitlePattern {
  averageLength: number;
  commonPatterns: string[];
  popularWords: string[];
  emojiUsageRate: number;
  structureTypes: {
    question: number;
    exclamation: number;
    numbers: number;
  };
}

export interface GenerateTitleRequest {
  keyword: string;
  count?: number;
  category: 'fashion' | 'beauty';
}

export interface GenerateTitleResponse {
  titles: GeneratedTitle[];
  generatedAt: string;
  sourcePatterns: TitlePattern;
}

export interface BlogTitle {
  text: string;
  url?: string;
  views?: number;
  likes?: number;
  crawledAt: string;
  category: 'fashion' | 'beauty';
}

export interface TrendingTitlesResponse {
  titles: BlogTitle[];
  totalCount: number;
  lastCrawledAt: string | null;
}
