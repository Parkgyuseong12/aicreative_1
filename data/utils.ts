/**
 * 두쫀쿠 앱 - 유틸리티 함수
 */

import {
  StockStatus,
  STOCK_THRESHOLDS,
  STOCK_STATUS_LABEL,
  getStockStatus,
  Store,
  Cookie,
  Inventory,
  CookieWithInventory,
  StoreDetail,
  WeeklyOperatingHours,
  OperatingHours,
} from './schema';

// ============================================
// 재고 관련 유틸리티
// ============================================

/**
 * 재고 데이터에 상태 정보를 추가
 */
export function enrichInventory(inventory: Omit<Inventory, 'status'>): Inventory {
  return {
    ...inventory,
    status: getStockStatus(inventory.quantity),
  };
}

/**
 * 쿠키와 재고 정보를 병합
 */
export function mergeCookieWithInventory(
  cookie: Cookie,
  inventory: Inventory | undefined
): CookieWithInventory {
  const quantity = inventory?.quantity ?? 0;
  const status = getStockStatus(quantity);

  return {
    ...cookie,
    inventory: {
      quantity,
      status,
      statusLabel: STOCK_STATUS_LABEL[status],
      lastUpdatedAt: inventory?.lastUpdatedAt ?? new Date().toISOString(),
    },
  };
}

/**
 * 매장 상세 정보 생성 (재고 요약 포함)
 */
export function createStoreDetail(
  store: Store,
  cookies: Cookie[],
  inventories: Inventory[]
): StoreDetail {
  const inventoryMap = new Map(
    inventories.map((inv) => [`${inv.storeId}-${inv.cookieId}`, inv])
  );

  const cookiesWithInventory = cookies
    .filter((cookie) => cookie.isActive)
    .map((cookie) => {
      const inventory = inventoryMap.get(`${store.id}-${cookie.id}`);
      return mergeCookieWithInventory(cookie, inventory);
    });

  const summary = {
    totalItems: cookiesWithInventory.length,
    availableItems: cookiesWithInventory.filter(
      (c) => c.inventory.status === 'available'
    ).length,
    soldOutItems: cookiesWithInventory.filter(
      (c) => c.inventory.status === 'sold_out'
    ).length,
  };

  return {
    ...store,
    cookies: cookiesWithInventory,
    summary,
  };
}

// ============================================
// 영업시간 관련 유틸리티
// ============================================

type DayOfWeek = keyof WeeklyOperatingHours;

const DAY_MAP: DayOfWeek[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

/**
 * 현재 요일의 영업시간 가져오기
 */
export function getTodayOperatingHours(
  operatingHours: WeeklyOperatingHours
): OperatingHours {
  const today = DAY_MAP[new Date().getDay()];
  return operatingHours[today];
}

/**
 * 현재 영업 중인지 확인
 */
export function isStoreOpen(operatingHours: WeeklyOperatingHours): boolean {
  const today = getTodayOperatingHours(operatingHours);

  if (today.isClosed) return false;

  const now = new Date();
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(
    now.getMinutes()
  ).padStart(2, '0')}`;

  return currentTime >= today.open && currentTime < today.close;
}

/**
 * 영업 종료까지 남은 시간 (분)
 */
export function getMinutesUntilClose(
  operatingHours: WeeklyOperatingHours
): number | null {
  const today = getTodayOperatingHours(operatingHours);

  if (today.isClosed) return null;

  const now = new Date();
  const [closeHour, closeMin] = today.close.split(':').map(Number);
  const closeTime = new Date();
  closeTime.setHours(closeHour, closeMin, 0, 0);

  const diff = closeTime.getTime() - now.getTime();
  return diff > 0 ? Math.floor(diff / 60000) : null;
}

// ============================================
// 거리 계산 유틸리티
// ============================================

/**
 * 두 좌표 간의 거리 계산 (km) - Haversine 공식
 */
export function calculateDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371; // 지구 반지름 (km)
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10; // 소수점 1자리
}

function toRad(deg: number): number {
  return deg * (Math.PI / 180);
}

/**
 * 매장 목록에 거리 정보 추가
 */
export function addDistanceToStores(
  stores: Store[],
  userLat: number,
  userLng: number
): (Store & { distance: number })[] {
  return stores
    .map((store) => ({
      ...store,
      distance: calculateDistance(
        userLat,
        userLng,
        store.coordinates.lat,
        store.coordinates.lng
      ),
    }))
    .sort((a, b) => a.distance - b.distance);
}

// ============================================
// 포맷팅 유틸리티
// ============================================

/**
 * 가격 포맷팅 (원 단위)
 */
export function formatPrice(price: number): string {
  return `${price.toLocaleString('ko-KR')}원`;
}

/**
 * 거리 포맷팅
 */
export function formatDistance(km: number): string {
  if (km < 1) {
    return `${Math.round(km * 1000)}m`;
  }
  return `${km.toFixed(1)}km`;
}

/**
 * 마지막 업데이트 시간 포맷팅 (상대 시간)
 */
export function formatLastUpdated(isoString: string): string {
  const updated = new Date(isoString);
  const now = new Date();
  const diffMs = now.getTime() - updated.getTime();
  const diffMin = Math.floor(diffMs / 60000);

  if (diffMin < 1) return '방금 전';
  if (diffMin < 60) return `${diffMin}분 전`;

  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour}시간 전`;

  return updated.toLocaleDateString('ko-KR');
}

// ============================================
// 재고 상태별 UI 헬퍼
// ============================================

/**
 * 재고 상태에 따른 배지 스타일 (Tailwind CSS)
 */
export function getStockBadgeStyle(status: StockStatus): string {
  const styles: Record<StockStatus, string> = {
    sold_out: 'bg-red-100 text-red-800 border-red-200',
    low: 'bg-amber-100 text-amber-800 border-amber-200',
    available: 'bg-green-100 text-green-800 border-green-200',
  };
  return styles[status];
}

/**
 * 재고 수량에 따른 메시지
 */
export function getStockMessage(quantity: number, status: StockStatus): string {
  if (status === 'sold_out') return '품절되었습니다';
  if (status === 'low') return `${quantity}개 남음 - 서두르세요!`;
  return `${quantity}개 재고`;
}
