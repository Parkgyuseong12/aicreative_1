import type { StockStatus } from '../types/store';
import { STOCK_STATUS_COLOR } from '../types/store';

/**
 * 쿠키 모양 커스텀 마커 SVG 생성
 * 재고 상태에 따라 색상이 변경됨
 */
export function createCookieMarkerSvg(status: StockStatus): string {
  const color = STOCK_STATUS_COLOR[status];
  const isGray = status === 'sold_out';

  // 쿠키 모양 SVG (초코칩 포함)
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="48" height="56" viewBox="0 0 48 56">
      <!-- 그림자 -->
      <ellipse cx="24" cy="52" rx="10" ry="3" fill="rgba(0,0,0,0.2)"/>

      <!-- 핀 꼬리 -->
      <path d="M24 40 L24 50" stroke="${color}" stroke-width="3" stroke-linecap="round"/>

      <!-- 쿠키 본체 (원형) -->
      <circle cx="24" cy="22" r="20" fill="${color}" stroke="${isGray ? '#6B7280' : '#92400E'}" stroke-width="2"/>

      <!-- 쿠키 테두리 질감 -->
      <circle cx="24" cy="22" r="17" fill="none" stroke="${isGray ? '#9CA3AF' : '#D97706'}" stroke-width="1" stroke-dasharray="3,2"/>

      <!-- 초코칩들 -->
      <circle cx="16" cy="16" r="3" fill="${isGray ? '#6B7280' : '#78350F'}"/>
      <circle cx="28" cy="14" r="2.5" fill="${isGray ? '#6B7280' : '#78350F'}"/>
      <circle cx="20" cy="26" r="2.8" fill="${isGray ? '#6B7280' : '#78350F'}"/>
      <circle cx="32" cy="24" r="2.2" fill="${isGray ? '#6B7280' : '#78350F'}"/>
      <circle cx="24" cy="20" r="2" fill="${isGray ? '#6B7280' : '#78350F'}"/>

      ${status === 'sold_out' ? `
        <!-- 품절 X 표시 -->
        <line x1="14" y1="12" x2="34" y2="32" stroke="#EF4444" stroke-width="3" stroke-linecap="round"/>
        <line x1="34" y1="12" x2="14" y2="32" stroke="#EF4444" stroke-width="3" stroke-linecap="round"/>
      ` : ''}

      ${status === 'low' ? `
        <!-- 임박 느낌표 -->
        <circle cx="38" cy="8" r="7" fill="#EF4444"/>
        <text x="38" y="12" text-anchor="middle" fill="white" font-size="10" font-weight="bold">!</text>
      ` : ''}

      ${status === 'available' ? `
        <!-- 여유 체크 표시 -->
        <circle cx="38" cy="8" r="7" fill="#10B981"/>
        <path d="M34 8 L37 11 L42 5" stroke="white" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      ` : ''}
    </svg>
  `;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

/**
 * 카카오맵 마커 이미지 객체 생성
 */
export function createMarkerImage(status: StockStatus): kakao.maps.MarkerImage {
  const imageSrc = createCookieMarkerSvg(status);
  const imageSize = new kakao.maps.Size(48, 56);
  const imageOption = { offset: new kakao.maps.Point(24, 56) };

  return new kakao.maps.MarkerImage(imageSrc, imageSize, imageOption);
}

/**
 * 매장의 전체 재고 상태 결정
 */
export function getStoreStockStatus(
  cookies: { inventory: { status: StockStatus } }[]
): StockStatus {
  const hasAvailable = cookies.some(c => c.inventory.status === 'available');
  if (hasAvailable) return 'available';

  const hasLow = cookies.some(c => c.inventory.status === 'low');
  if (hasLow) return 'low';

  return 'sold_out';
}
