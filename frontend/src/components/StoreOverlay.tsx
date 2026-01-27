import type { StoreWithInventory } from '../types/store';
import { formatPrice, STOCK_STATUS_COLOR } from '../types/store';

interface StoreOverlayProps {
  store: StoreWithInventory;
  onClose: () => void;
}

export function StoreOverlay({ store, onClose }: StoreOverlayProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      {/* 배경 오버레이 */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* 팝업 카드 */}
      <div className="relative bg-white w-full sm:w-[420px] sm:max-h-[80vh] max-h-[70vh] rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-hidden animate-slide-up">
        {/* 헤더 */}
        <div className="sticky top-0 bg-gradient-to-r from-amber-500 to-orange-500 text-white p-4">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-xl font-bold">{store.name}</h2>
              <p className="text-amber-100 text-sm mt-1">{store.address}</p>
              {store.addressDetail && (
                <p className="text-amber-100 text-xs">{store.addressDetail}</p>
              )}
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-full bg-white/20 hover:bg-white/30 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* 재고 요약 */}
          <div className="flex gap-3 mt-3">
            <span className="px-2 py-1 bg-white/20 rounded text-sm">
              🍪 {store.summary.totalItems}종
            </span>
            <span className="px-2 py-1 bg-green-400/30 rounded text-sm">
              ✓ {store.summary.availableItems}종 구매가능
            </span>
            {store.summary.soldOutItems > 0 && (
              <span className="px-2 py-1 bg-red-400/30 rounded text-sm">
                ✕ {store.summary.soldOutItems}종 품절
              </span>
            )}
          </div>
        </div>

        {/* 쿠키 재고 리스트 */}
        <div className="overflow-y-auto max-h-[50vh] p-4">
          <h3 className="text-sm font-semibold text-gray-500 mb-3">실시간 재고 현황</h3>

          <div className="space-y-3">
            {store.cookies.map((cookie) => (
              <div
                key={cookie.id}
                className={`flex items-center justify-between p-3 rounded-lg border ${
                  cookie.inventory.status === 'sold_out'
                    ? 'bg-gray-50 border-gray-200'
                    : 'bg-white border-gray-100 shadow-sm'
                }`}
              >
                {/* 쿠키 정보 */}
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-base font-medium ${
                        cookie.inventory.status === 'sold_out'
                          ? 'text-gray-400 line-through'
                          : 'text-gray-800'
                      }`}
                    >
                      {cookie.name}
                    </span>
                    {cookie.category === 'seasonal' && (
                      <span className="text-xs px-1.5 py-0.5 bg-pink-100 text-pink-600 rounded">
                        시즌
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-500 mt-0.5">
                    {formatPrice(cookie.price)}
                  </p>
                </div>

                {/* 재고 상태 배지 */}
                <div className="flex items-center gap-2">
                  {cookie.inventory.status !== 'sold_out' && (
                    <span className="text-sm text-gray-600">
                      {cookie.inventory.quantity}개
                    </span>
                  )}
                  <span
                    className="px-2.5 py-1 rounded-full text-xs font-medium text-white"
                    style={{ backgroundColor: STOCK_STATUS_COLOR[cookie.inventory.status] }}
                  >
                    {cookie.inventory.statusLabel}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 푸터 */}
        <div className="sticky bottom-0 bg-gray-50 border-t p-4">
          <div className="flex items-center justify-between text-sm text-gray-500">
            <span>📞 {store.phone}</span>
            <span>
              마지막 업데이트: {new Date(store.updatedAt).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
