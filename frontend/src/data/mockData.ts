import type { StoreWithInventory, CookieWithInventory } from '../types/store';
import { getStockStatus, STOCK_STATUS_LABEL } from '../types/store';

// 쿠키 마스터 데이터
const cookies: Omit<CookieWithInventory, 'inventory'>[] = [
  { id: 1, name: '오리지널 쫀득쿠키', category: 'classic', description: '겉바속쫀의 정석', price: 3500, imageUrl: '/cookies/original.jpg', isActive: true },
  { id: 2, name: '더블 초코칩', category: 'classic', description: '벨기에 초콜릿 칩 듬뿍', price: 3800, imageUrl: '/cookies/choco.jpg', isActive: true },
  { id: 3, name: '말차 화이트초코', category: 'classic', description: '제주 말차의 달콤 쌉싸름', price: 4000, imageUrl: '/cookies/matcha.jpg', isActive: true },
  { id: 4, name: '솔티드 카라멜', category: 'classic', description: '게랑드 소금 + 수제 카라멜', price: 4000, imageUrl: '/cookies/caramel.jpg', isActive: true },
  { id: 5, name: '딸기 치즈케이크', category: 'seasonal', description: '🍓 봄 한정', price: 4500, imageUrl: '/cookies/strawberry.jpg', isActive: true },
  { id: 6, name: '흑임자 인절미', category: 'seasonal', description: '🌾 고소한 흑임자', price: 4500, imageUrl: '/cookies/sesame.jpg', isActive: true },
];

// 재고 생성 헬퍼
function createInventory(quantity: number): CookieWithInventory['inventory'] {
  const status = getStockStatus(quantity);
  return {
    quantity,
    status,
    statusLabel: STOCK_STATUS_LABEL[status],
    lastUpdatedAt: new Date().toISOString(),
  };
}

// 쿠키 + 재고 생성
function createCookiesWithInventory(quantities: number[]): CookieWithInventory[] {
  return cookies.map((cookie, index) => ({
    ...cookie,
    inventory: createInventory(quantities[index] ?? 0),
  }));
}

// 샘플 매장 데이터
export const mockStores: StoreWithInventory[] = [
  {
    id: 1,
    name: '두쫀쿠 강남역점',
    address: '서울특별시 강남구 강남대로 396',
    addressDetail: '강남역 11번 출구 앞',
    coordinates: { lat: 37.4979, lng: 127.0276 },
    phone: '02-1234-5678',
    operatingHours: {
      mon: { open: '10:00', close: '22:00', isClosed: false },
      tue: { open: '10:00', close: '22:00', isClosed: false },
      wed: { open: '10:00', close: '22:00', isClosed: false },
      thu: { open: '10:00', close: '22:00', isClosed: false },
      fri: { open: '10:00', close: '23:00', isClosed: false },
      sat: { open: '11:00', close: '23:00', isClosed: false },
      sun: { open: '11:00', close: '21:00', isClosed: false },
    },
    isOpen: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-06-15T14:30:00Z',
    cookies: createCookiesWithInventory([15, 3, 0, 8, 2, 12]),
    summary: { totalItems: 6, availableItems: 4, soldOutItems: 1 },
  },
  {
    id: 2,
    name: '두쫀쿠 홍대입구점',
    address: '서울특별시 마포구 양화로 160',
    addressDetail: '홍대입구역 9번 출구',
    coordinates: { lat: 37.5563, lng: 126.9236 },
    phone: '02-2345-6789',
    operatingHours: {
      mon: { open: '11:00', close: '23:00', isClosed: false },
      tue: { open: '11:00', close: '23:00', isClosed: false },
      wed: { open: '11:00', close: '23:00', isClosed: false },
      thu: { open: '11:00', close: '23:00', isClosed: false },
      fri: { open: '11:00', close: '24:00', isClosed: false },
      sat: { open: '11:00', close: '24:00', isClosed: false },
      sun: { open: '12:00', close: '22:00', isClosed: false },
    },
    isOpen: true,
    createdAt: '2024-02-15T00:00:00Z',
    updatedAt: '2024-06-15T15:00:00Z',
    cookies: createCookiesWithInventory([20, 18, 10, 0, 4, 1]),
    summary: { totalItems: 6, availableItems: 4, soldOutItems: 1 },
  },
  {
    id: 3,
    name: '두쫀쿠 판교테크노점',
    address: '경기도 성남시 분당구 판교역로 235',
    addressDetail: '판교역 1번 출구',
    coordinates: { lat: 37.3947, lng: 127.1112 },
    phone: '031-345-6789',
    operatingHours: {
      mon: { open: '08:00', close: '21:00', isClosed: false },
      tue: { open: '08:00', close: '21:00', isClosed: false },
      wed: { open: '08:00', close: '21:00', isClosed: false },
      thu: { open: '08:00', close: '21:00', isClosed: false },
      fri: { open: '08:00', close: '21:00', isClosed: false },
      sat: { open: '10:00', close: '18:00', isClosed: false },
      sun: { open: '00:00', close: '00:00', isClosed: true },
    },
    isOpen: true,
    createdAt: '2024-03-01T00:00:00Z',
    updatedAt: '2024-06-15T11:30:00Z',
    cookies: createCookiesWithInventory([5, 0, 7, 12, 0, 9]),
    summary: { totalItems: 6, availableItems: 3, soldOutItems: 2 },
  },
  {
    id: 4,
    name: '두쫀쿠 성수점',
    address: '서울특별시 성동구 연무장길 45',
    addressDetail: '성수역 2번 출구 도보 5분',
    coordinates: { lat: 37.5447, lng: 127.0560 },
    phone: '02-3456-7890',
    operatingHours: {
      mon: { open: '09:00', close: '21:00', isClosed: false },
      tue: { open: '09:00', close: '21:00', isClosed: false },
      wed: { open: '09:00', close: '21:00', isClosed: false },
      thu: { open: '09:00', close: '21:00', isClosed: false },
      fri: { open: '09:00', close: '22:00', isClosed: false },
      sat: { open: '10:00', close: '22:00', isClosed: false },
      sun: { open: '10:00', close: '20:00', isClosed: false },
    },
    isOpen: true,
    createdAt: '2024-04-01T00:00:00Z',
    updatedAt: '2024-06-15T12:00:00Z',
    cookies: createCookiesWithInventory([0, 0, 0, 0, 0, 0]), // 전체 품절
    summary: { totalItems: 6, availableItems: 0, soldOutItems: 6 },
  },
  {
    id: 5,
    name: '두쫀쿠 여의도점',
    address: '서울특별시 영등포구 여의대로 108',
    addressDetail: 'IFC몰 B1층',
    coordinates: { lat: 37.5252, lng: 126.9256 },
    phone: '02-4567-8901',
    operatingHours: {
      mon: { open: '10:30', close: '22:00', isClosed: false },
      tue: { open: '10:30', close: '22:00', isClosed: false },
      wed: { open: '10:30', close: '22:00', isClosed: false },
      thu: { open: '10:30', close: '22:00', isClosed: false },
      fri: { open: '10:30', close: '22:00', isClosed: false },
      sat: { open: '10:30', close: '22:00', isClosed: false },
      sun: { open: '10:30', close: '22:00', isClosed: false },
    },
    isOpen: true,
    createdAt: '2024-05-01T00:00:00Z',
    updatedAt: '2024-06-15T14:00:00Z',
    cookies: createCookiesWithInventory([25, 20, 15, 18, 10, 8]),
    summary: { totalItems: 6, availableItems: 6, soldOutItems: 0 },
  },
];
