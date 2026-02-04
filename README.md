# 네이버 블로그 제목 생성기

AI를 활용하여 네이버 블로그 노출에 최적화된 제목을 자동으로 생성하는 웹 애플리케이션입니다.

## 주요 기능

- **실시간 트렌드 분석**: 현재 네이버 패션/뷰티 메인에 노출된 인기 블로그 제목을 크롤링하여 분석
- **AI 기반 제목 생성**: Claude AI가 트렌드 패턴을 학습하여 키워드에 맞는 최적화된 제목 생성
- **패턴 분석 표시**: 현재 인기 제목들의 특징(길이, 이모지 사용률, 단어 빈도 등) 시각화
- **간편한 사용**: 키워드 입력만으로 5~15개의 제목 후보 생성

## 기술 스택

### 백엔드
- Node.js + Express
- TypeScript
- Playwright (웹 크롤링)
- Anthropic Claude API (AI 제목 생성)

### 프론트엔드
- React 19
- TypeScript
- Vite
- Tailwind CSS

## 설치 및 실행

### 1. 저장소 클론

```bash
git clone <repository-url>
cd aicreative_1
```

### 2. 백엔드 설정

```bash
cd backend
npm install

# .env 파일 생성
cp .env.example .env
```

`.env` 파일에 Claude API 키를 설정합니다:

```env
ANTHROPIC_API_KEY=your_api_key_here
PORT=3001
NODE_ENV=development
CRAWL_INTERVAL=3600000
CRAWL_LIMIT=50
FRONTEND_URL=http://localhost:5173
```

Claude API 키는 [Anthropic Console](https://console.anthropic.com/)에서 발급받을 수 있습니다.

### 3. Playwright 브라우저 설치

```bash
# backend 폴더에서 실행
npx playwright install chromium
```

### 4. 백엔드 실행

```bash
# 개발 모드
npm run dev

# 또는 빌드 후 실행
npm run build
npm start
```

백엔드 서버가 `http://localhost:3001`에서 실행됩니다.

### 5. 프론트엔드 설정 및 실행

```bash
cd ../frontend
npm install

# .env 파일 생성 (이미 있으면 스킵)
cp .env.example .env

# 개발 서버 실행
npm run dev
```

프론트엔드가 `http://localhost:5173`에서 실행됩니다.

## 사용 방법

1. 웹 브라우저에서 `http://localhost:5173` 접속
2. 카테고리 선택 (패션 또는 뷰티)
3. 키워드 입력 (예: "겨울 코디", "립스틱 추천")
4. 생성 개수 선택 (5~15개)
5. "제목 생성하기" 버튼 클릭
6. 생성된 제목 중 마음에 드는 것을 클릭하여 복사

## API 엔드포인트

### 제목 생성
```http
POST /api/titles/generate
Content-Type: application/json

{
  "keyword": "겨울 코디",
  "count": 10,
  "category": "fashion"
}
```

### 인기 제목 조회
```http
GET /api/titles/trending?category=fashion&limit=20
```

### 크롤링 강제 실행
```http
POST /api/crawl/refresh
Content-Type: application/json

{
  "category": "fashion"
}
```

### 패턴 분석 결과 조회
```http
GET /api/patterns?category=fashion
```

## 프로젝트 구조

```
aicreative_1/
├── backend/                    # 백엔드 서버
│   ├── src/
│   │   ├── routes/            # API 라우트
│   │   ├── services/          # 비즈니스 로직
│   │   │   ├── crawlerService.ts   # 크롤링
│   │   │   ├── analysisService.ts  # 제목 분석
│   │   │   └── aiService.ts        # AI 제목 생성
│   │   ├── utils/             # 유틸리티
│   │   └── index.ts           # 서버 진입점
│   ├── data/                  # 크롤링 데이터 저장
│   └── package.json
│
├── frontend/                   # 프론트엔드
│   ├── src/
│   │   ├── components/
│   │   │   └── BlogTitleGenerator.tsx
│   │   ├── types/
│   │   └── App.tsx
│   └── package.json
│
├── BLOG_TITLE_GENERATOR_ARCHITECTURE.md  # 아키텍처 문서
└── README.md
```

## 주의사항

### 크롤링 관련
- 네이버 이용약관을 준수하여 과도한 요청을 하지 않습니다
- 기본적으로 1시간에 1회만 크롤링이 실행됩니다
- 크롤링한 데이터는 분석용으로만 사용됩니다

### API 사용
- Claude API 사용량에 따라 비용이 발생할 수 있습니다
- API 키는 절대 공개 저장소에 커밋하지 마세요

## 개발 상태

- [x] 백엔드 API 구현
- [x] 웹 크롤링 기능
- [x] 제목 패턴 분석
- [x] AI 제목 생성
- [x] 프론트엔드 UI
- [ ] 테스트 코드 작성
- [ ] 배포 설정

## 라이선스

MIT

## 기여

이슈와 PR은 언제나 환영합니다!
