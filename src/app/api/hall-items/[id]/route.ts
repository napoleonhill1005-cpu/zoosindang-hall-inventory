import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "잘못된 입력입니다" }, { status: 400 });
  }

  const update: Record<string, unknown> = {};

  if ("name" in body) {
    if (typeof body.name !== "string" || !body.name.trim())
      return NextResponse.json({ error: "이름 오류" }, { status: 400 });
    update.name = body.name.trim();
  }
  if ("category" in body) {
    if (typeof body.category !== "string" || !body.category.trim())
      return NextResponse.json({ error: "분류 오류" }, { status: 400 });
    update.category = body.category.trim();
  }
  if ("unit" in body) {
    if (typeof body.unit !== "string" || !body.unit.trim())
      return NextResponse.json({ error: "단위 오류" }, { status: 400 });
    update.unit = body.unit.trim();
  }
  if ("default_order_qty" in body) {
    if (
      typeof body.default_order_qty !== "number" ||
      !Number.isFinite(body.default_order_qty) ||
      body.default_order_qty < 1
    )
      return NextResponse.json({ error: "수량 오류" }, { status: 400 });
    update.default_order_qty = body.default_order_qty;
  }
  if ("check_cycle" in body) {
    if (body.check_cycle !== "daily" && body.check_cycle !== "weekly")
      return NextResponse.json({ error: "주기 오류" }, { status: 400 });
    update.check_cycle = body.check_cycle;
  }
  if ("sort_order" in body) {
    if (typeof body.sort_order !== "number" || !Number.isFinite(body.sort_order))
      return NextResponse.json({ error: "순서 오류" }, { status: 400 });
    update.sort_order = body.sort_order;
  }
  if ("is_active" in body) {
    if (typeof body.is_active !== "boolean")
      return NextResponse.json({ error: "상태 오류" }, { status: 400 });
    update.is_active = body.is_active;
  }

  if (Object.keys(update).length === 0) {
    return NextResponse.json({ error: "변경할 내용이 없습니다" }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from("hall_items").update(update).eq("id", id);
  if (error) {
    return NextResponse.json({ error: "저장 중 오류가 발생했습니다" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from("hall_items").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: "삭제 중 오류가 발생했습니다" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
