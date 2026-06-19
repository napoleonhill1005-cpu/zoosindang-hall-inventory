-- 주신당 홀 재고체크 앱 — 스키마
-- Supabase SQL Editor에서 그대로 실행하세요. (주방앱과 같은 프로젝트, 별도 테이블)

create extension if not exists pgcrypto;

create table if not exists hall_items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null default '기타',   -- 자유 텍스트 (주류/음료/가니쉬/소모품 등)
  unit text not null default '개',          -- 병, 캔, 박스, 개 등
  default_order_qty numeric not null default 1,  -- 부족 체크 시 기본 채워지는 주문 수량
  sort_order int not null default 0,        -- 표시 순서 (홀 동선 순)
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_hall_items_active_sort
  on hall_items(is_active, sort_order);
