import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function GET() {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("hall_items")
    .select("*")
    .order("sort_order");

  if (error) {
    return NextResponse.json({ error: "불러오기 실패" }, { status: 500 });
  }
  return NextResponse.json({ items: data ?? [] });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const { name, category, unit, default_order_qty, check_cycle } = body ?? {};

  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof category !== "string" ||
    !category.trim() ||
    typeof unit !== "string" ||
    !unit.trim() ||
    typeof default_order_qty !== "number" ||
    !Number.isFinite(default_order_qty) ||
    default_order_qty < 1
  ) {
    return NextResponse.json({ error: "잘못된 입력입니다" }, { status: 400 });
  }

  // check_cycle은 선택 입력 — 없으면 'daily' 기본값
  const cycle =
    check_cycle === "weekly" || check_cycle === "daily" ? check_cycle : "daily";

  const supabase = getSupabaseAdmin();

  // 새 품목은 맨 뒤에 배치
  const { data: last } = await supabase
    .from("hall_items")
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();
  const nextSort = (last?.sort_order ?? 0) + 1;

  const { error } = await supabase.from("hall_items").insert({
    name: name.trim(),
    category: category.trim(),
    unit: unit.trim(),
    default_order_qty,
    check_cycle: cycle,
    sort_order: nextSort,
  });

  if (error) {
    return NextResponse.json({ error: "저장 중 오류가 발생했습니다" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
