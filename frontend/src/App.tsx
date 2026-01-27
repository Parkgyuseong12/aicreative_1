import { useState, useMemo, useCallback } from 'react';
import { KakaoMap } from './components/KakaoMap';
import { StoreOverlay } from './components/StoreOverlay';
import { FilterPanel } from './components/FilterPanel';
import type { StoreWithInventory } from './types/store';
import { hasAvailableStock } from './types/store';
import { mockStores } from './data/mockData';

function App() {
  // 선택된 매장
  const [selectedStore, setSelectedStore] = useState<StoreWithInventory | null>(null);

  // 필터 상태: 품절 매장 제외
  const [excludeSoldOut, setExcludeSoldOut] = useState(false);

  // 필터링된 매장 목록
  const filteredStores = useMemo(() => {
    if (!excludeSoldOut) return mockStores;
    return mockStores.filter(store => hasAvailableStock(store));
  }, [excludeSoldOut]);

  // 매장 클릭 핸들러
  const handleStoreClick = useCallback((store: StoreWithInventory) => {
    setSelectedStore(store);
  }, []);

  // 오버레이 닫기
  const handleCloseOverlay = useCallback(() => {
    setSelectedStore(null);
  }, []);

  return (
    <div className="min-h-screen bg-gray-100">
      {/* 헤더 */}
      <header className="bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🍪</span>
            <div>
              <h1 className="text-2xl font-bold">두쫀쿠 매장찾기</h1>
              <p className="text-amber-100 text-sm">전국 두쫀쿠 매장 위치와 실시간 재고</p>
            </div>
          </div>
        </div>
      </header>

      {/* 메인 컨텐츠 */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* 필터 패널 */}
        <div className="mb-4">
          <FilterPanel
            excludeSoldOut={excludeSoldOut}
            onExcludeSoldOutChange={setExcludeSoldOut}
            totalStores={mockStores.length}
            visibleStores={filteredStores.length}
          />
        </div>

        {/* 지도 영역 */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="h-[600px]">
            <KakaoMap
              stores={filteredStores}
              onStoreClick={handleStoreClick}
              selectedStoreId={selectedStore?.id ?? null}
            />
          </div>
        </div>

        {/* 범례 */}
        <div className="mt-4 bg-white rounded-lg shadow p-4">
          <h3 className="text-sm font-semibold text-gray-600 mb-3">마커 범례</h3>
          <div className="flex flex-wrap gap-6">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-green-500" />
              <span className="text-sm text-gray-600">재고 여유</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-amber-500" />
              <span className="text-sm text-gray-600">재고 임박 (5개 이하)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-gray-400" />
              <span className="text-sm text-gray-600">전체 품절</span>
            </div>
          </div>
        </div>

        {/* 매장 리스트 (간단 버전) */}
        <div className="mt-6">
          <h2 className="text-lg font-bold text-gray-800 mb-3">
            매장 목록 ({filteredStores.length}개)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredStores.map((store) => (
              <button
                key={store.id}
                onClick={() => handleStoreClick(store)}
                className="bg-white rounded-lg shadow p-4 text-left hover:shadow-lg transition-shadow border border-transparent hover:border-amber-300"
              >
                <div className="flex justify-between items-start">
                  <h3 className="font-bold text-gray-800">{store.name}</h3>
                  <span
                    className={`text-xs px-2 py-1 rounded-full font-medium ${
                      hasAvailableStock(store)
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-100 text-gray-500'
                    }`}
                  >
                    {hasAvailableStock(store) ? '구매가능' : '품절'}
                  </span>
                </div>
                <p className="text-sm text-gray-500 mt-1">{store.address}</p>
                <div className="mt-2 text-sm">
                  <span className="text-amber-600 font-medium">
                    {store.summary.availableItems}/{store.summary.totalItems}종 재고
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </main>

      {/* 푸터 */}
      <footer className="bg-gray-800 text-gray-400 mt-12 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm">
          <p>두쫀쿠 매장찾기 - 실시간 재고 확인 서비스</p>
          <p className="mt-1">본 서비스는 데모 버전입니다.</p>
        </div>
      </footer>

      {/* 매장 상세 오버레이 */}
      {selectedStore && (
        <StoreOverlay
          store={selectedStore}
          onClose={handleCloseOverlay}
        />
      )}
    </div>
  );
}

export default App;
