-- 주신당 홀 재고체크 앱 — 스키마
-- Supabase SQL Editor에서 그대로 실행하세요. (주방앱과 같은 프로젝트, 별도 테이블)

create extension if not exists pgcrypto;

create table if not exists hall_items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null default '기타',   -- 자유 텍스트 (전통주/음료/화장실/청소용품 등)
  unit text not null default '개',          -- 병, 캔, 박스, 개 등
  default_order_qty numeric not null default 1,  -- 부족 체크 시 기본으로 채워지는 주문(=평소 유지) 수량
  check_cycle text not null default 'daily',     -- 'daily'(매일 체크) | 'weekly'(주간 체크)
  sort_order int not null default 0,        -- 표시 순서 (홀 동선 순)
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint hall_items_check_cycle_chk check (check_cycle in ('daily', 'weekly'))
);

-- 기존에 테이블을 이미 만든 경우를 위한 안전장치 (없으면 추가)
alter table hall_items
  add column if not exists check_cycle text not null default 'daily';

create index if not exists idx_hall_items_active_sort
  on hall_items(is_active, check_cycle, sort_order);
