/**
 * 두쫀쿠 앱 - 데이터 타입 정의
 */

// 재고 상태
export type StockStatus = 'sold_out' | 'low' | 'available';

// 좌표
export interface Coordinates {
  lat: number;
  lng: number;
}

// 영업시간
export interface OperatingHours {
  open: string;
  close: string;
  isClosed: boolean;
}

export interface WeeklyOperatingHours {
  mon: OperatingHours;
  tue: OperatingHours;
  wed: OperatingHours;
  thu: OperatingHours;
  fri: OperatingHours;
  sat: OperatingHours;
  sun: OperatingHours;
}

// 쿠키 카테고리
export type CookieCategory = 'classic' | 'seasonal' | 'premium' | 'mini';

// 쿠키 정보
export interface Cookie {
  id: number;
  name: string;
  category: CookieCategory;
  description: string;
  price: number;
  imageUrl: string;
  isActive: boolean;
}

// 재고 정보
export interface Inventory {
  quantity: number;
  status: StockStatus;
  statusLabel: string;
  lastUpdatedAt: string;
}

// 쿠키 + 재고 통합
export interface CookieWithInventory extends Cookie {
  inventory: Inventory;
}

// 매장 정보
export interface Store {
  id: number;
  name: string;
  address: string;
  addressDetail?: string;
  coordinates: Coordinates;
  phone: string;
  operatingHours: WeeklyOperatingHours;
  isOpen?: boolean;
  distance?: number;
  createdAt: string;
  updatedAt: string;
}

// 매장 + 재고 요약 (지도 마커용)
export interface StoreWithInventory extends Store {
  cookies: CookieWithInventory[];
  summary: {
    totalItems: number;
    availableItems: number;
    soldOutItems: number;
  };
}

// 재고 상태 상수
export const STOCK_THRESHOLDS = {
  SOLD_OUT: 0,
  LOW: 5,
} as const;

export const STOCK_STATUS_LABEL: Record<StockStatus, string> = {
  sold_out: '품절',
  low: '임박',
  available: '여유',
};

export const STOCK_STATUS_COLOR: Record<StockStatus, string> = {
  sold_out: '#9CA3AF', // 회색
  low: '#F59E0B',      // 주황
  available: '#10B981', // 초록
};

// 재고 상태 계산
export function getStockStatus(quantity: number): StockStatus {
  if (quantity <= STOCK_THRESHOLDS.SOLD_OUT) return 'sold_out';
  if (quantity <= STOCK_THRESHOLDS.LOW) return 'low';
  return 'available';
}

// 매장 전체 재고 상태 (하나라도 재고 있으면 true)
export function hasAvailableStock(store: StoreWithInventory): boolean {
  return store.cookies.some(cookie => cookie.inventory.quantity > 0);
}

// 가격 포맷
export function formatPrice(price: number): string {
  return `${price.toLocaleString('ko-KR')}원`;
}
