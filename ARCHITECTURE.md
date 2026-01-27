# 두쫀쿠 매장 위치 & 실시간 재고 웹 앱 아키텍처

## 1. 시스템 개요

```
┌─────────────────────────────────────────────────────────────────────────┐
│                              클라이언트                                   │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                    React SPA (Vite)                              │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌────────────────────────┐ │   │
│  │  │  카카오맵 API │  │ React Query  │  │  WebSocket Client      │ │   │
│  │  │  (지도 표시)  │  │ (데이터 캐싱) │  │  (실시간 재고 업데이트)  │ │   │
│  │  └──────────────┘  └──────────────┘  └────────────────────────┘ │   │
│  └─────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                              백엔드                                      │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                    Node.js + Express                             │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌────────────────────────┐ │   │
│  │  │  REST API    │  │  Socket.io   │  │  Geolocation Service   │ │   │
│  │  │  (CRUD)      │  │  (실시간)     │  │  (거리 계산)            │ │   │
│  │  └──────────────┘  └──────────────┘  └────────────────────────┘ │   │
│  └─────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                            데이터베이스                                   │
│  ┌─────────────────────────────┐  ┌─────────────────────────────────┐  │
│  │      PostgreSQL             │  │           Redis                  │  │
│  │  - 매장 정보 (위치, 운영시간) │  │  - 실시간 재고 캐시              │  │
│  │  - 쿠키 종류 마스터 데이터   │  │  - Pub/Sub (실시간 알림)         │  │
│  │  - 재고 히스토리            │  │  - 세션 관리                     │  │
│  │  - PostGIS (위치 검색)      │  │                                 │  │
│  └─────────────────────────────┘  └─────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 2. 기술 스택 상세

### 프론트엔드

| 기술 | 버전 | 용도 |
|------|------|------|
| **React** | 18.x | UI 컴포넌트 |
| **Vite** | 5.x | 빌드 도구 (빠른 HMR) |
| **TypeScript** | 5.x | 타입 안정성 |
| **React Query (TanStack Query)** | 5.x | 서버 상태 관리 & 캐싱 |
| **Zustand** | 4.x | 클라이언트 상태 관리 (가볍고 간단) |
| **카카오맵 API** | - | 지도 표시 & 마커 |
| **Socket.io-client** | 4.x | 실시간 재고 업데이트 수신 |
| **Tailwind CSS** | 3.x | 스타일링 |

### 백엔드

| 기술 | 버전 | 용도 |
|------|------|------|
| **Node.js** | 20.x LTS | 런타임 |
| **Express** | 4.x | REST API 서버 |
| **Socket.io** | 4.x | WebSocket 실시간 통신 |
| **Prisma** | 5.x | ORM (타입 안전한 DB 접근) |
| **Redis** | 7.x | 실시간 재고 캐시 & Pub/Sub |
| **PostgreSQL + PostGIS** | 16.x | 메인 DB + 위치 기반 쿼리 |

### 인프라 (선택사항)

| 기술 | 용도 |
|------|------|
| **Docker** | 컨테이너화 |
| **Vercel** | 프론트엔드 배포 |
| **Railway / Render** | 백엔드 + DB 배포 |
| **Upstash Redis** | 서버리스 Redis |

---

## 3. 핵심 기능별 아키텍처

### 3.1 지도에서 내 주변 매장 보기

```
사용자 위치 요청
       │
       ▼
┌──────────────────┐     ┌──────────────────┐     ┌──────────────────┐
│  Geolocation API │ ──▶ │  Backend API     │ ──▶ │  PostgreSQL      │
│  (브라우저)       │     │  /stores/nearby  │     │  + PostGIS       │
└──────────────────┘     └──────────────────┘     └──────────────────┘
                                                          │
                         ┌──────────────────┐             │
                         │  카카오맵에       │ ◀───────────┘
                         │  마커 표시        │   매장 목록 반환
                         └──────────────────┘
```

**PostGIS 쿼리 예시:**
```sql
SELECT id, name, address,
       ST_Distance(location, ST_SetSRID(ST_MakePoint($lng, $lat), 4326)) as distance
FROM stores
WHERE ST_DWithin(
    location,
    ST_SetSRID(ST_MakePoint($lng, $lat), 4326),
    $radiusKm * 1000  -- 반경 (미터)
)
ORDER BY distance
LIMIT 20;
```

### 3.2 실시간 재고 업데이트

```
┌──────────────────┐
│  매장 POS 시스템  │  (판매/입고 발생)
└────────┬─────────┘
         │ POST /api/inventory/update
         ▼
┌──────────────────┐     ┌──────────────────┐
│  Backend API     │ ──▶ │  PostgreSQL      │  (영구 저장)
│                  │     │  inventory 테이블 │
└────────┬─────────┘     └──────────────────┘
         │
         ▼
┌──────────────────┐     ┌──────────────────┐
│  Redis Pub/Sub   │ ──▶ │  Socket.io       │
│  채널: inventory │     │  room: store_123  │
└──────────────────┘     └────────┬─────────┘
                                  │ emit('inventory_update')
                                  ▼
                         ┌──────────────────┐
                         │  React 클라이언트 │
                         │  실시간 UI 업데이트│
                         └──────────────────┘
```

**실시간 업데이트 흐름:**
1. POS에서 판매/입고 발생 → API 호출
2. PostgreSQL에 재고 변경 저장
3. Redis에 최신 재고 캐시 + Pub/Sub 이벤트 발행
4. Socket.io가 구독 중인 클라이언트에게 푸시
5. React Query가 캐시 무효화 → UI 자동 갱신

---

## 4. 데이터베이스 스키마

### PostgreSQL 테이블 설계

```sql
-- 매장 정보
CREATE TABLE stores (
    id              SERIAL PRIMARY KEY,
    name            VARCHAR(100) NOT NULL,
    address         VARCHAR(255) NOT NULL,
    location        GEOGRAPHY(POINT, 4326) NOT NULL,  -- PostGIS
    phone           VARCHAR(20),
    operating_hours JSONB,  -- {"mon": "09:00-21:00", ...}
    is_active       BOOLEAN DEFAULT true,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- 공간 인덱스
CREATE INDEX idx_stores_location ON stores USING GIST(location);

-- 쿠키 종류 (마스터 데이터)
CREATE TABLE cookies (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,    -- "초코칩 쫀득쿠키"
    category    VARCHAR(50),              -- "클래식", "시즌한정"
    image_url   VARCHAR(255),
    price       INTEGER NOT NULL,
    is_active   BOOLEAN DEFAULT true
);

-- 매장별 재고 (실시간)
CREATE TABLE inventory (
    id          SERIAL PRIMARY KEY,
    store_id    INTEGER REFERENCES stores(id),
    cookie_id   INTEGER REFERENCES cookies(id),
    quantity    INTEGER NOT NULL DEFAULT 0,
    updated_at  TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE(store_id, cookie_id)
);

-- 재고 변경 히스토리 (분석용)
CREATE TABLE inventory_history (
    id              SERIAL PRIMARY KEY,
    store_id        INTEGER REFERENCES stores(id),
    cookie_id       INTEGER REFERENCES cookies(id),
    change_type     VARCHAR(20),  -- 'sale', 'restock', 'adjustment'
    quantity_change INTEGER,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);
```

### Redis 데이터 구조

```
# 매장별 실시간 재고 캐시 (Hash)
store:123:inventory = {
    "cookie_1": "15",
    "cookie_2": "0",
    "cookie_3": "8"
}

# Pub/Sub 채널
channel: inventory_updates
message: { "storeId": 123, "cookieId": 1, "quantity": 14 }
```

---

## 5. API 설계

### REST API 엔드포인트

```
GET    /api/stores                    # 전체 매장 목록
GET    /api/stores/nearby             # 주변 매장 (lat, lng, radius)
GET    /api/stores/:id                # 매장 상세 정보
GET    /api/stores/:id/inventory      # 매장별 재고 현황

GET    /api/cookies                   # 쿠키 종류 목록

POST   /api/inventory/update          # 재고 업데이트 (POS용, 인증 필요)
```

### WebSocket 이벤트

```javascript
// 클라이언트 → 서버
socket.emit('subscribe_store', { storeId: 123 });
socket.emit('unsubscribe_store', { storeId: 123 });

// 서버 → 클라이언트
socket.on('inventory_update', {
    storeId: 123,
    cookieId: 1,
    cookieName: "초코칩 쫀득쿠키",
    quantity: 14,
    updatedAt: "2024-01-15T10:30:00Z"
});
```

---

## 6. 프로젝트 폴더 구조

```
두쫀쿠-app/
├── frontend/                      # React 앱
│   ├── src/
│   │   ├── components/
│   │   │   ├── Map/
│   │   │   │   ├── KakaoMap.tsx      # 카카오맵 래퍼
│   │   │   │   ├── StoreMarker.tsx   # 매장 마커
│   │   │   │   └── StoreInfoWindow.tsx
│   │   │   ├── Store/
│   │   │   │   ├── StoreList.tsx
│   │   │   │   ├── StoreCard.tsx
│   │   │   │   └── InventoryBadge.tsx
│   │   │   └── common/
│   │   ├── hooks/
│   │   │   ├── useGeolocation.ts     # 위치 권한 & 좌표
│   │   │   ├── useNearbyStores.ts    # 주변 매장 쿼리
│   │   │   └── useInventorySocket.ts # 실시간 재고 구독
│   │   ├── api/
│   │   │   └── index.ts              # API 클라이언트
│   │   ├── stores/                   # Zustand 스토어
│   │   ├── types/
│   │   └── App.tsx
│   ├── package.json
│   └── vite.config.ts
│
├── backend/                       # Node.js 서버
│   ├── src/
│   │   ├── routes/
│   │   │   ├── stores.ts
│   │   │   ├── cookies.ts
│   │   │   └── inventory.ts
│   │   ├── services/
│   │   │   ├── storeService.ts
│   │   │   ├── inventoryService.ts
│   │   │   └── geolocationService.ts
│   │   ├── socket/
│   │   │   └── inventorySocket.ts
│   │   ├── prisma/
│   │   │   └── schema.prisma
│   │   └── index.ts
│   ├── package.json
│   └── tsconfig.json
│
├── docker-compose.yml             # PostgreSQL + Redis
└── README.md
```

---

## 7. 핵심 코드 예시

### 카카오맵 + 매장 마커 (프론트엔드)

```tsx
// frontend/src/components/Map/KakaoMap.tsx
import { useEffect, useRef } from 'react';
import { useNearbyStores } from '@/hooks/useNearbyStores';
import { useGeolocation } from '@/hooks/useGeolocation';

export function KakaoMap() {
  const mapRef = useRef<HTMLDivElement>(null);
  const { position } = useGeolocation();
  const { data: stores } = useNearbyStores(position, 3); // 반경 3km

  useEffect(() => {
    if (!mapRef.current || !position) return;

    const map = new kakao.maps.Map(mapRef.current, {
      center: new kakao.maps.LatLng(position.lat, position.lng),
      level: 5,
    });

    stores?.forEach((store) => {
      const marker = new kakao.maps.Marker({
        position: new kakao.maps.LatLng(store.lat, store.lng),
        map,
      });

      // 마커 클릭 시 인포윈도우
      const infowindow = new kakao.maps.InfoWindow({
        content: `
          <div class="store-info">
            <h3>${store.name}</h3>
            <p>${store.totalInventory}개 재고</p>
          </div>
        `,
      });

      kakao.maps.event.addListener(marker, 'click', () => {
        infowindow.open(map, marker);
      });
    });
  }, [position, stores]);

  return <div ref={mapRef} className="w-full h-[500px]" />;
}
```

### 실시간 재고 구독 (프론트엔드)

```tsx
// frontend/src/hooks/useInventorySocket.ts
import { useEffect } from 'react';
import { io } from 'socket.io-client';
import { useQueryClient } from '@tanstack/react-query';

export function useInventorySocket(storeId: number) {
  const queryClient = useQueryClient();

  useEffect(() => {
    const socket = io(import.meta.env.VITE_API_URL);

    socket.emit('subscribe_store', { storeId });

    socket.on('inventory_update', (data) => {
      // React Query 캐시 업데이트 → UI 자동 갱신
      queryClient.setQueryData(['inventory', storeId], (old: any) => ({
        ...old,
        items: old.items.map((item: any) =>
          item.cookieId === data.cookieId
            ? { ...item, quantity: data.quantity }
            : item
        ),
      }));
    });

    return () => {
      socket.emit('unsubscribe_store', { storeId });
      socket.disconnect();
    };
  }, [storeId, queryClient]);
}
```

### 재고 업데이트 + 실시간 알림 (백엔드)

```typescript
// backend/src/services/inventoryService.ts
import { prisma } from '../prisma/client';
import { redis } from '../redis/client';
import { io } from '../socket';

export async function updateInventory(
  storeId: number,
  cookieId: number,
  quantityChange: number
) {
  // 1. PostgreSQL 업데이트
  const inventory = await prisma.inventory.upsert({
    where: { storeId_cookieId: { storeId, cookieId } },
    update: { quantity: { increment: quantityChange } },
    create: { storeId, cookieId, quantity: quantityChange },
    include: { cookie: true },
  });

  // 2. Redis 캐시 업데이트
  await redis.hset(
    `store:${storeId}:inventory`,
    cookieId.toString(),
    inventory.quantity.toString()
  );

  // 3. Socket.io로 실시간 알림
  io.to(`store_${storeId}`).emit('inventory_update', {
    storeId,
    cookieId,
    cookieName: inventory.cookie.name,
    quantity: inventory.quantity,
    updatedAt: new Date().toISOString(),
  });

  // 4. 히스토리 기록
  await prisma.inventoryHistory.create({
    data: {
      storeId,
      cookieId,
      changeType: quantityChange > 0 ? 'restock' : 'sale',
      quantityChange,
    },
  });

  return inventory;
}
```

---

## 8. 기술 선택 이유

### PostgreSQL + PostGIS를 선택한 이유
- **위치 기반 쿼리 최적화**: "반경 3km 내 매장 찾기" 같은 쿼리를 인덱스로 빠르게 처리
- **복잡한 관계 데이터**: 매장-쿠키-재고 간의 관계형 데이터 처리에 적합
- **트랜잭션 안정성**: 재고 변경 시 데이터 무결성 보장

### Redis를 선택한 이유
- **초고속 읽기**: 실시간 재고 조회 시 DB 부하 없이 밀리초 단위 응답
- **Pub/Sub 내장**: 별도 메시지 큐 없이 실시간 이벤트 브로드캐스팅
- **TTL 지원**: 캐시 자동 만료로 메모리 관리

### Socket.io를 선택한 이유
- **폴링 대비 효율성**: HTTP 폴링 대비 80% 이상 트래픽 절감
- **자동 재연결**: 네트워크 불안정 시 자동 복구
- **Room 기능**: 매장별로 구독 그룹 관리 용이

---

## 9. 확장 고려사항

### Phase 2 기능
- [ ] 재고 소진 알림 (Push Notification)
- [ ] 매장 즐겨찾기
- [ ] 특정 쿠키 입고 알림 신청
- [ ] 매장 리뷰 & 별점

### 스케일링
- 매장 수 100개 이상 시: Redis Cluster 도입
- 동시 접속 1만 명 이상 시: Socket.io 수평 확장 (Redis Adapter)
- 전국 서비스 시: CDN + 리전별 DB 복제

---

## 10. 개발 순서 권장

1. **1단계**: 프로젝트 세팅 (Vite + Express + PostgreSQL)
2. **2단계**: 매장/쿠키 CRUD API 개발
3. **3단계**: 카카오맵 연동 + 매장 마커 표시
4. **4단계**: 주변 매장 검색 (PostGIS)
5. **5단계**: 재고 API + Redis 캐싱
6. **6단계**: Socket.io 실시간 업데이트
7. **7단계**: UI 완성 + 반응형 디자인
8. **8단계**: 배포 + 모니터링 설정
