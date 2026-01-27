interface FilterPanelProps {
  excludeSoldOut: boolean;
  onExcludeSoldOutChange: (value: boolean) => void;
  totalStores: number;
  visibleStores: number;
}

export function FilterPanel({
  excludeSoldOut,
  onExcludeSoldOutChange,
  totalStores,
  visibleStores,
}: FilterPanelProps) {
  return (
    <div className="bg-white rounded-lg shadow-lg p-4">
      <div className="flex items-center justify-between">
        {/* 필터 체크박스 */}
        <label className="flex items-center gap-3 cursor-pointer group">
          <div className="relative">
            <input
              type="checkbox"
              checked={excludeSoldOut}
              onChange={(e) => onExcludeSoldOutChange(e.target.checked)}
              className="peer sr-only"
            />
            <div className="w-5 h-5 border-2 border-gray-300 rounded transition-colors peer-checked:border-amber-500 peer-checked:bg-amber-500 group-hover:border-amber-400">
              <svg
                className={`w-full h-full text-white transition-opacity ${
                  excludeSoldOut ? 'opacity-100' : 'opacity-0'
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={3}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
          </div>
          <span className="text-gray-700 font-medium select-none">
            품절 매장 제외
          </span>
        </label>

        {/* 매장 수 표시 */}
        <div className="flex items-center gap-2 text-sm">
          <span className="text-gray-500">표시 중:</span>
          <span className="font-bold text-amber-600">
            {visibleStores}
          </span>
          <span className="text-gray-400">/</span>
          <span className="text-gray-500">{totalStores}개 매장</span>
        </div>
      </div>

      {/* 필터 적용 안내 */}
      {excludeSoldOut && visibleStores < totalStores && (
        <p className="mt-2 text-xs text-amber-600 bg-amber-50 px-2 py-1 rounded">
          💡 전체 품절 매장 {totalStores - visibleStores}개가 숨겨졌습니다
        </p>
      )}
    </div>
  );
}
