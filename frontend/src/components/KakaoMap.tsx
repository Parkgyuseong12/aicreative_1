import { useEffect, useRef, useCallback } from 'react';
import type { StoreWithInventory } from '../types/store';
import { createMarkerImage, getStoreStockStatus } from '../utils/markerUtils';

interface KakaoMapProps {
  stores: StoreWithInventory[];
  onStoreClick: (store: StoreWithInventory) => void;
  selectedStoreId: number | null;
}

// 서울 중심 좌표 (강남)
const DEFAULT_CENTER = { lat: 37.5, lng: 127.0 };
const DEFAULT_LEVEL = 8;

export function KakaoMap({ stores, onStoreClick, selectedStoreId }: KakaoMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<kakao.maps.Map | null>(null);
  const markersRef = useRef<kakao.maps.Marker[]>([]);
  const overlayRef = useRef<kakao.maps.CustomOverlay | null>(null);

  // 지도 초기화
  useEffect(() => {
    if (!mapRef.current || !window.kakao?.maps) return;

    // 카카오맵 로드 후 초기화
    kakao.maps.load(() => {
      if (!mapRef.current) return;

      const options = {
        center: new kakao.maps.LatLng(DEFAULT_CENTER.lat, DEFAULT_CENTER.lng),
        level: DEFAULT_LEVEL,
      };

      mapInstanceRef.current = new kakao.maps.Map(mapRef.current, options);
    });

    return () => {
      // 클린업: 마커 제거
      markersRef.current.forEach(marker => marker.setMap(null));
      markersRef.current = [];
    };
  }, []);

  // 마커 생성 함수
  const createMarkers = useCallback(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // 기존 마커 제거
    markersRef.current.forEach(marker => marker.setMap(null));
    markersRef.current = [];

    // 기존 오버레이 제거
    if (overlayRef.current) {
      overlayRef.current.setMap(null);
    }

    // 새 마커 생성
    stores.forEach((store) => {
      const position = new kakao.maps.LatLng(
        store.coordinates.lat,
        store.coordinates.lng
      );

      // 매장 전체 재고 상태에 따른 마커 이미지
      const storeStatus = getStoreStockStatus(store.cookies);
      const markerImage = createMarkerImage(storeStatus);

      const marker = new kakao.maps.Marker({
        position,
        map,
        image: markerImage,
        clickable: true,
      });

      // 마커 클릭 이벤트
      kakao.maps.event.addListener(marker, 'click', () => {
        onStoreClick(store);

        // 클릭한 마커 위치로 지도 이동
        map.panTo(position);
      });

      markersRef.current.push(marker);
    });
  }, [stores, onStoreClick]);

  // stores 변경 시 마커 갱신
  useEffect(() => {
    if (!mapInstanceRef.current) {
      // 지도가 아직 초기화되지 않았으면 잠시 대기 후 재시도
      const timer = setTimeout(createMarkers, 500);
      return () => clearTimeout(timer);
    }
    createMarkers();
  }, [createMarkers]);

  // 선택된 매장이 변경되면 해당 위치로 이동
  useEffect(() => {
    if (!mapInstanceRef.current || !selectedStoreId) return;

    const selectedStore = stores.find(s => s.id === selectedStoreId);
    if (selectedStore) {
      const position = new kakao.maps.LatLng(
        selectedStore.coordinates.lat,
        selectedStore.coordinates.lng
      );
      mapInstanceRef.current.panTo(position);
      mapInstanceRef.current.setLevel(5); // 줌인
    }
  }, [selectedStoreId, stores]);

  return (
    <div
      ref={mapRef}
      className="w-full h-full min-h-[400px] rounded-lg shadow-lg"
    />
  );
}
