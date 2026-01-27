/**
 * 두쫀쿠 앱 - 데이터 타입 정의
 */

// ============================================
// 재고 상태 enum
// ============================================
export type StockStatus = 'sold_out' | 'low' | 'available';

export const STOCK_THRESHOLDS = {
  SOLD_OUT: 0,      // 0개: 품절
  LOW: 5,           // 1~5개: 임박
  // 6개 이상: 여유
} as const;

/**
 * 재고 수량에 따른 상태 계산 함수
 */
export function getStockStatus(quantity: number): StockStatus {
  if (quantity <= STOCK_THRESHOLDS.SOLD_OUT) return 'sold_out';
  if (quantity <= STOCK_THRESHOLDS.LOW) return 'low';
  return 'available';
}

/**
 * 재고 상태 한글 라벨
 */
export const STOCK_STATUS_LABEL: Record<StockStatus, string> = {
  sold_out: '품절',
  low: '임박',
  available: '여유',
};

/**
 * 재고 상태별 색상 (UI용)
 */
export const STOCK_STATUS_COLOR: Record<StockStatus, string> = {
  sold_out: '#EF4444',  // 빨강
  low: '#F59E0B',       // 주황
  available: '#10B981', // 초록
};

// ============================================
// 매장 관련 타입
// ============================================

/** 요일별 영업시간 */
export interface OperatingHours {
  open: string;   // "09:00"
  close: string;  // "21:00"
  isClosed: boolean; // 정기 휴무일
}

/** 일주일 영업시간 */
export interface WeeklyOperatingHours {
  mon: OperatingHours;
  tue: OperatingHours;
  wed: OperatingHours;
  thu: OperatingHours;
  fri: OperatingHours;
  sat: OperatingHours;
  sun: OperatingHours;
}

/** 위경도 좌표 */
export interface Coordinates {
  lat: number;  // 위도
  lng: number;  // 경도
}

/** 매장 정보 */
export interface Store {
  id: number;
  name: string;
  address: string;
  addressDetail?: string;      // 상세주소
  coordinates: Coordinates;
  phone: string;
  operatingHours: WeeklyOperatingHours;
  isOpen?: boolean;            // 현재 영업 중 여부 (런타임 계산)
  distance?: number;           // 사용자로부터 거리 (km, 런타임 계산)
  createdAt: string;           // ISO 8601
  updatedAt: string;
}

// ============================================
// 쿠키(메뉴) 관련 타입
// ============================================

/** 쿠키 카테고리 */
export type CookieCategory = 'classic' | 'seasonal' | 'premium' | 'mini';

/** 쿠키 기본 정보 (마스터 데이터) */
export interface Cookie {
  id: number;
  name: string;
  category: CookieCategory;
  description: string;
  price: number;              // 원 단위
  imageUrl: string;
  isActive: boolean;          // 판매 중 여부
}

// ============================================
// 재고 관련 타입
// ============================================

/** 매장별 쿠키 재고 */
export interface Inventory {
  storeId: number;
  cookieId: number;
  quantity: number;
  status: StockStatus;        // 계산된 상태
  lastUpdatedAt: string;      // ISO 8601
}

/** 매장 상세 페이지용 - 쿠키 정보 + 재고 통합 */
export interface CookieWithInventory extends Cookie {
  inventory: {
    quantity: number;
    status: StockStatus;
    statusLabel: string;      // "품절", "임박", "여유"
    lastUpdatedAt: string;
  };
}

/** 매장 상세 정보 (재고 포함) */
export interface StoreDetail extends Store {
  cookies: CookieWithInventory[];
  summary: {
    totalItems: number;       // 전체 메뉴 수
    availableItems: number;   // 구매 가능 메뉴 수
    soldOutItems: number;     // 품절 메뉴 수
  };
}

// ============================================
// API 응답 타입
// ============================================

/** 주변 매장 목록 API 응답 */
export interface NearbyStoresResponse {
  stores: (Store & {
    availableCount: number;   // 재고 있는 쿠키 수
    totalCount: number;       // 전체 쿠키 수
  })[];
  userLocation: Coordinates;
  radiusKm: number;
}

/** 매장 상세 API 응답 */
export interface StoreDetailResponse {
  store: StoreDetail;
}

/** 실시간 재고 업데이트 WebSocket 이벤트 */
export interface InventoryUpdateEvent {
  storeId: number;
  cookieId: number;
  cookieName: string;
  previousQuantity: number;
  currentQuantity: number;
  status: StockStatus;
  statusLabel: string;
  updatedAt: string;
}
