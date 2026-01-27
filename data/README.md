# 데이터 구조 설계

## 재고 상태 분류 기준

| 상태 | 영문 코드 | 수량 기준 | 색상 |
|------|-----------|-----------|------|
| 품절 | `sold_out` | 0개 | 🔴 빨강 (#EF4444) |
| 임박 | `low` | 1~5개 | 🟠 주황 (#F59E0B) |
| 여유 | `available` | 6개 이상 | 🟢 초록 (#10B981) |

```typescript
// 상태 계산 로직
function getStockStatus(quantity: number): StockStatus {
  if (quantity <= 0) return 'sold_out';
  if (quantity <= 5) return 'low';
  return 'available';
}
```

---

## 파일 구조

```
data/
├── schema.ts              # TypeScript 타입 정의
├── utils.ts               # 유틸리티 함수
├── sample-stores.json     # 매장 샘플 데이터
├── sample-cookies.json    # 쿠키(메뉴) 샘플 데이터
├── sample-inventory.json  # 재고 샘플 데이터
├── sample-api-responses.json  # API 응답 예시
└── README.md              # 이 문서
```

---

## 핵심 데이터 구조

### 1. 매장 (Store)

```json
{
  "id": 1,
  "name": "두쫀쿠 강남역점",
  "address": "서울특별시 강남구 강남대로 396",
  "addressDetail": "강남역 11번 출구 앞",
  "coordinates": {
    "lat": 37.4979,
    "lng": 127.0276
  },
  "phone": "02-1234-5678",
  "operatingHours": {
    "mon": { "open": "10:00", "close": "22:00", "isClosed": false },
    "tue": { "open": "10:00", "close": "22:00", "isClosed": false },
    "wed": { "open": "10:00", "close": "22:00", "isClosed": false },
    "thu": { "open": "10:00", "close": "22:00", "isClosed": false },
    "fri": { "open": "10:00", "close": "23:00", "isClosed": false },
    "sat": { "open": "11:00", "close": "23:00", "isClosed": false },
    "sun": { "open": "11:00", "close": "21:00", "isClosed": false }
  },
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-06-15T09:30:00Z"
}
```

### 2. 쿠키 (Cookie)

```json
{
  "id": 1,
  "name": "오리지널 쫀득쿠키",
  "category": "classic",
  "description": "두쫀쿠의 시그니처! 겉바속쫀의 정석",
  "price": 3500,
  "imageUrl": "/images/cookies/original.jpg",
  "isActive": true
}
```

**카테고리 종류:**
- `classic`: 클래식 메뉴
- `seasonal`: 시즌 한정
- `premium`: 프리미엄
- `mini`: 미니/세트

### 3. 재고 (Inventory)

```json
{
  "storeId": 1,
  "cookieId": 2,
  "quantity": 3,
  "status": "low",
  "lastUpdatedAt": "2024-06-15T14:25:00Z"
}
```

### 4. 통합 응답 (CookieWithInventory)

API에서 클라이언트로 전달되는 형태:

```json
{
  "id": 2,
  "name": "더블 초코칩",
  "category": "classic",
  "description": "진한 코코아 반죽에 벨기에 초콜릿 칩이 듬뿍",
  "price": 3800,
  "imageUrl": "/images/cookies/double-choco.jpg",
  "inventory": {
    "quantity": 3,
    "status": "low",
    "statusLabel": "임박",
    "lastUpdatedAt": "2024-06-15T14:25:00Z"
  }
}
```

---

## 실시간 업데이트 이벤트

### inventory_update

재고 변경 시 WebSocket으로 전송:

```json
{
  "storeId": 1,
  "cookieId": 2,
  "cookieName": "더블 초코칩",
  "previousQuantity": 3,
  "currentQuantity": 2,
  "status": "low",
  "statusLabel": "임박",
  "changeType": "sale",
  "updatedAt": "2024-06-15T14:35:00Z"
}
```

### stock_alert

재고 임박/품절 시 알림:

```json
{
  "storeId": 1,
  "cookieId": 2,
  "cookieName": "더블 초코칩",
  "alertType": "low_stock",
  "message": "더블 초코칩이 2개 남았습니다!",
  "quantity": 2,
  "timestamp": "2024-06-15T14:35:00Z"
}
```

---

## 유틸리티 함수 사용법

```typescript
import {
  getStockStatus,
  STOCK_STATUS_LABEL,
  formatPrice,
  formatDistance,
  isStoreOpen,
  calculateDistance,
} from './utils';

// 재고 상태 계산
const status = getStockStatus(3);        // 'low'
const label = STOCK_STATUS_LABEL[status]; // '임박'

// 가격 포맷팅
formatPrice(3500);  // '3,500원'

// 거리 포맷팅
formatDistance(0.3);  // '300m'
formatDistance(2.5);  // '2.5km'

// 영업 중 여부
isStoreOpen(store.operatingHours);  // true/false

// 두 지점 간 거리 (km)
calculateDistance(37.5, 127.0, 37.4, 127.1);  // 12.3
```
