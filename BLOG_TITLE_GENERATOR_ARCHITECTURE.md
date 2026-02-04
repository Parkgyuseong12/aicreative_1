# 네이버 블로그 제목 생성기 아키텍처

## 1. 시스템 개요

```
┌─────────────────────────────────────────────────────────────────┐
│                         사용자                                    │
│                           │                                      │
│                           ▼                                      │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                    웹 인터페이스 (React)                  │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌────────────────┐  │   │
│  │  │ 키워드 입력  │  │ 제목 생성    │  │ 인기 제목 표시  │  │   │
│  │  │   폼        │  │   결과      │  │   패널         │  │   │
│  │  └─────────────┘  └─────────────┘  └────────────────┘  │   │
│  └─────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      백엔드 API (Node.js)                        │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │   │
│  │  │ 크롤링 엔진   │  │ 제목 분석기   │  │ AI 생성기    │  │   │
│  │  │ (Playwright) │  │ (패턴 추출)   │  │ (Claude API) │  │   │
│  │  └──────────────┘  └──────────────┘  └──────────────┘  │   │
│  └─────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                         데이터 저장                               │
│  ┌─────────────────────┐  ┌─────────────────────────────┐     │
│  │    파일 시스템       │  │      Redis (선택)            │     │
│  │  - 크롤링한 제목 데이터│  │  - 제목 캐시                 │     │
│  │  - 분석 결과         │  │  - 생성 이력                 │     │
│  └─────────────────────┘  └─────────────────────────────┘     │
└─────────────────────────────────────────────────────────────────┘
```

---

## 2. 핵심 기능

### 2.1 네이버 패션/뷰티 메인 크롤링

**목표**: 현재 노출되고 있는 인기 블로그 제목 수집

**크롤링 대상 페이지**:
- https://m.blog.naver.com/prologue/PrologueList.naver?categoryNo=7 (패션)
- https://m.blog.naver.com/prologue/PrologueList.naver?categoryNo=12 (뷰티)

**수집 데이터**:
- 블로그 제목
- 조회수 / 좋아요 수
- 작성 시간
- 카테고리 태그

**크롤링 주기**:
- 사용자 요청 시 실시간 크롤링 (또는)
- 1시간마다 자동 크롤링 후 캐시

### 2.2 제목 패턴 분석

수집한 제목들을 분석하여 다음과 같은 패턴을 추출:

1. **길이 분석**: 평균 글자 수, 최빈 길이
2. **구조 패턴**:
   - 이모지 사용 여부 및 위치
   - 숫자 사용 패턴 (예: "TOP 5", "3가지 방법")
   - 특수문자 사용 (✨, 💕, ⭐ 등)
3. **키워드 빈도**: 자주 사용되는 단어/구문
4. **문장 구조**:
   - 의문문 vs 평서문
   - "~하는 방법", "~추천", "~리뷰" 등의 패턴

**분석 결과 예시**:
```json
{
  "averageLength": 28,
  "commonPatterns": [
    "✨ {키워드} 추천",
    "{키워드} 완벽 가이드 💕",
    "요즘 핫한 {키워드} TOP 5"
  ],
  "popularWords": ["추천", "리뷰", "꿀팁", "가이드", "완벽"],
  "emojiUsageRate": 0.75
}
```

### 2.3 AI 기반 제목 생성

**입력**: 사용자 키워드 (예: "겨울 코디")

**처리 과정**:
1. 최신 크롤링 데이터에서 패턴 추출
2. Claude API에 다음 정보를 프롬프트로 전달:
   - 사용자 키워드
   - 분석된 제목 패턴
   - 인기 제목 샘플 5~10개
3. AI가 패턴을 학습하여 5~10개의 제목 후보 생성

**프롬프트 예시**:
```
현재 네이버 패션 메인에 노출되고 있는 인기 블로그 제목들의 특징은 다음과 같습니다:

- 평균 길이: 28자
- 이모지 사용률: 75%
- 자주 사용되는 패턴:
  1. "✨ {키워드} 추천"
  2. "{키워드} 완벽 가이드 💕"
  3. "요즘 핫한 {키워드} TOP 5"

인기 제목 예시:
1. "✨ 올 겨울 필수템! 롱패딩 코디 추천 💕"
2. "데일리룩 완벽 가이드 | 20대 직장인 코디"
3. "요즘 핫한 니트 TOP 5 🧶 완판 전 서둘러!"

사용자가 입력한 키워드: "겨울 코디"

위 패턴을 참고하여 네이버 블로그 노출에 최적화된 제목을 10개 생성해주세요.
```

**출력**: 생성된 제목 목록 + 각 제목의 특징 설명

---

## 3. 기술 스택

### 백엔드
| 기술 | 버전 | 용도 |
|------|------|------|
| **Node.js** | 20.x LTS | 런타임 |
| **Express** | 4.x | REST API 서버 |
| **Playwright** | 1.x | 브라우저 자동화 (크롤링) |
| **Cheerio** | 1.x | HTML 파싱 (정적 페이지용) |
| **Anthropic SDK** | 최신 | Claude API 연동 |
| **TypeScript** | 5.x | 타입 안정성 |

### 프론트엔드 (기존 React 활용)
| 기술 | 버전 | 용도 |
|------|------|------|
| **React** | 19.x | UI 컴포넌트 |
| **Tailwind CSS** | 4.x | 스타일링 |
| **React Query (선택)** | 5.x | API 상태 관리 |

### 데이터 저장
- **파일 시스템**: JSON 파일로 크롤링 데이터 저장
- **Redis (선택)**: 제목 생성 캐시 및 Rate Limiting

---

## 4. API 설계

### REST API 엔드포인트

```
POST   /api/titles/generate          # 제목 생성
GET    /api/titles/trending          # 최신 크롤링한 인기 제목 조회
POST   /api/crawl/refresh            # 크롤링 강제 실행
GET    /api/patterns                 # 현재 제목 패턴 분석 결과
```

### API 상세

#### 1. 제목 생성
```http
POST /api/titles/generate
Content-Type: application/json

{
  "keyword": "겨울 코디",
  "count": 10,
  "category": "fashion" // "fashion" | "beauty"
}

Response:
{
  "titles": [
    {
      "text": "✨ 올 겨울 필수템! 겨울 코디 추천 💕",
      "confidence": 0.95,
      "pattern": "이모지 + 키워드 + 추천"
    },
    // ... 9개 더
  ],
  "generatedAt": "2024-01-15T10:30:00Z",
  "sourcePatterns": { /* 분석 데이터 */ }
}
```

#### 2. 인기 제목 조회
```http
GET /api/titles/trending?category=fashion&limit=20

Response:
{
  "titles": [
    {
      "text": "✨ 올 겨울 필수템! 롱패딩 코디 추천 💕",
      "views": 15234,
      "likes": 892,
      "blogUrl": "https://blog.naver.com/...",
      "crawledAt": "2024-01-15T09:00:00Z"
    },
    // ...
  ],
  "totalCount": 50,
  "lastCrawledAt": "2024-01-15T09:00:00Z"
}
```

---

## 5. 프로젝트 폴더 구조

```
aicreative_1/
├── frontend/                          # 기존 React 앱
│   └── src/
│       ├── components/
│       │   └── BlogTitle/
│       │       ├── TitleGenerator.tsx     # 제목 생성 폼
│       │       ├── TitleResults.tsx       # 생성 결과 표시
│       │       └── TrendingTitles.tsx     # 인기 제목 목록
│       └── pages/
│           └── BlogTitleGeneratorPage.tsx
│
├── backend/                           # 새로 생성
│   ├── src/
│   │   ├── routes/
│   │   │   ├── titles.ts              # 제목 생성 API
│   │   │   └── crawl.ts               # 크롤링 API
│   │   ├── services/
│   │   │   ├── crawlerService.ts      # Playwright 크롤링
│   │   │   ├── analysisService.ts     # 제목 패턴 분석
│   │   │   └── aiService.ts           # Claude API 연동
│   │   ├── utils/
│   │   │   └── cache.ts               # 캐싱 유틸
│   │   └── index.ts
│   ├── data/                          # 크롤링 데이터 저장
│   │   ├── fashion-titles.json
│   │   ├── beauty-titles.json
│   │   └── patterns.json
│   ├── package.json
│   └── tsconfig.json
│
└── BLOG_TITLE_GENERATOR_ARCHITECTURE.md
```

---

## 6. 핵심 구현 예시

### 6.1 크롤링 엔진 (Playwright)

```typescript
// backend/src/services/crawlerService.ts
import { chromium } from 'playwright';

export async function crawlNaverBlog(category: 'fashion' | 'beauty') {
  const categoryMap = { fashion: 7, beauty: 12 };
  const url = `https://m.blog.naver.com/prologue/PrologueList.naver?categoryNo=${categoryMap[category]}`;

  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  await page.goto(url, { waitUntil: 'networkidle' });

  // 블로그 제목 요소 선택 (실제 선택자는 페이지 구조에 따라 조정)
  const titles = await page.$$eval('.blog_title', (elements) =>
    elements.map((el) => ({
      text: el.textContent?.trim() || '',
      url: el.getAttribute('href') || '',
    }))
  );

  await browser.close();

  return titles.map((title) => ({
    ...title,
    crawledAt: new Date().toISOString(),
    category,
  }));
}
```

### 6.2 AI 제목 생성

```typescript
// backend/src/services/aiService.ts
import Anthropic from '@anthropic-ai/sdk';
import { analyzePatterns } from './analysisService';

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function generateTitles(keyword: string, category: string) {
  // 1. 최신 크롤링 데이터 로드
  const recentTitles = loadRecentTitles(category);

  // 2. 패턴 분석
  const patterns = analyzePatterns(recentTitles);

  // 3. AI 프롬프트 생성
  const prompt = `
현재 네이버 ${category === 'fashion' ? '패션' : '뷰티'} 메인에 노출된 인기 블로그 제목 특징:

- 평균 길이: ${patterns.averageLength}자
- 이모지 사용률: ${(patterns.emojiUsageRate * 100).toFixed(0)}%
- 자주 사용되는 단어: ${patterns.popularWords.join(', ')}

인기 제목 예시:
${recentTitles.slice(0, 10).map((t, i) => `${i + 1}. ${t.text}`).join('\n')}

사용자 키워드: "${keyword}"

위 패턴과 스타일을 정확히 모방하여, 네이버 블로그 노출에 최적화된 제목을 10개 생성해주세요.
각 제목은 독창적이면서도 인기 제목들의 패턴을 따라야 합니다.
`;

  // 4. Claude API 호출
  const message = await client.messages.create({
    model: 'claude-3-5-sonnet-20241022',
    max_tokens: 1024,
    messages: [{ role: 'user', content: prompt }],
  });

  // 5. 응답 파싱
  const content = message.content[0];
  const generatedTitles = content.type === 'text'
    ? content.text.split('\n').filter((line) => /^\d+\./.test(line))
    : [];

  return generatedTitles.map((title, index) => ({
    text: title.replace(/^\d+\.\s*/, '').trim(),
    confidence: 0.9 - index * 0.02, // 임의의 신뢰도
    pattern: detectPattern(title),
  }));
}
```

### 6.3 프론트엔드 컴포넌트

```tsx
// frontend/src/components/BlogTitle/TitleGenerator.tsx
import { useState } from 'react';

export function TitleGenerator() {
  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState<'fashion' | 'beauty'>('fashion');
  const [titles, setTitles] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/titles/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ keyword, category, count: 10 }),
      });
      const data = await response.json();
      setTitles(data.titles);
    } catch (error) {
      console.error('Failed to generate titles:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">네이버 블로그 제목 생성기</h1>

      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <label className="block mb-4">
          <span className="text-gray-700 font-medium">카테고리</span>
          <div className="mt-2 space-x-4">
            <button
              className={`px-4 py-2 rounded ${category === 'fashion' ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
              onClick={() => setCategory('fashion')}
            >
              패션
            </button>
            <button
              className={`px-4 py-2 rounded ${category === 'beauty' ? 'bg-pink-500 text-white' : 'bg-gray-200'}`}
              onClick={() => setCategory('beauty')}
            >
              뷰티
            </button>
          </div>
        </label>

        <label className="block mb-4">
          <span className="text-gray-700 font-medium">키워드</span>
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="예: 겨울 코디, 립스틱 추천"
            className="mt-2 w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </label>

        <button
          onClick={handleGenerate}
          disabled={!keyword || loading}
          className="w-full bg-blue-500 text-white py-3 rounded-lg font-medium hover:bg-blue-600 disabled:bg-gray-300"
        >
          {loading ? '생성 중...' : '제목 생성하기'}
        </button>
      </div>

      {titles.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold mb-4">생성된 제목 ({titles.length}개)</h2>
          <ul className="space-y-3">
            {titles.map((title, index) => (
              <li
                key={index}
                className="p-4 border rounded-lg hover:bg-gray-50 cursor-pointer"
                onClick={() => navigator.clipboard.writeText(title.text)}
              >
                <div className="flex justify-between items-start">
                  <span className="text-lg">{title.text}</span>
                  <span className="text-sm text-gray-500">복사</span>
                </div>
                <div className="text-sm text-gray-400 mt-1">{title.pattern}</div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
```

---

## 7. 환경 변수

```env
# backend/.env
ANTHROPIC_API_KEY=your_claude_api_key_here
PORT=3001
NODE_ENV=development

# 크롤링 설정
CRAWL_INTERVAL=3600000  # 1시간 (밀리초)
CRAWL_LIMIT=50          # 페이지당 수집할 제목 개수
```

---

## 8. 개발 순서

1. **백엔드 초기 설정** (Node.js + Express + TypeScript)
2. **크롤링 기능 구현** (Playwright로 네이버 블로그 크롤링)
3. **제목 분석 로직** (패턴 추출 알고리즘)
4. **Claude API 연동** (제목 생성 프롬프트 최적화)
5. **REST API 개발** (제목 생성 + 인기 제목 조회)
6. **프론트엔드 UI** (키워드 입력 폼 + 결과 표시)
7. **통합 테스트** (전체 플로우 검증)
8. **배포** (백엔드: Railway/Render, 프론트엔드: Vercel)

---

## 9. 주의사항 및 법적 고려

### 크롤링 관련
- **네이버 이용약관 준수**: 과도한 요청으로 서버에 부하를 주지 않기
- **Rate Limiting**: 1시간에 최대 1회 크롤링으로 제한
- **User-Agent 설정**: 정상적인 브라우저처럼 동작
- **저작권**: 크롤링한 제목은 분석용으로만 사용하고, 원본 그대로 재배포하지 않음

### AI 생성 제목
- **독창성**: 기존 제목을 그대로 복사하지 않고 패턴만 학습
- **사용자 책임**: 생성된 제목의 최종 사용은 사용자 판단

---

## 10. 확장 기능 (Phase 2)

- [ ] 제목 A/B 테스트 기능 (어떤 제목이 더 클릭률 높을지 예측)
- [ ] 해시태그 자동 추천
- [ ] 제목 히스토리 저장 및 성과 추적
- [ ] 다른 카테고리 추가 (IT, 여행, 맛집 등)
- [ ] Chrome 확장 프로그램 (블로그 작성 시 바로 제목 생성)
