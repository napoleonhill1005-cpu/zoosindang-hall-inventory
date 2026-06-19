// 홀 재고 품목. 카테고리는 자유 텍스트(가니쉬/소모품 등 매장이 자유롭게 정의).
export interface HallItem {
  id: string;
  name: string;
  category: string;
  unit: string; // 병, 캔, 박스, 개 등
  default_order_qty: number; // 부족 체크 시 기본으로 채워지는 주문 수량
  sort_order: number; // 동선 순 표시 순서
  is_active: boolean;
  created_at: string;
}

// 부족 체크 결과 한 줄
export interface ShortageLine {
  item: HallItem;
  qty: number;
}
