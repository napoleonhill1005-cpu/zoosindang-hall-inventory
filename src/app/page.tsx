import Link from "next/link";
import { getSupabaseAdmin } from "@/lib/supabase";
import HallChecklist from "@/components/HallChecklist";
import type { HallItem } from "@/types/db";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const supabase = getSupabaseAdmin();
  const { data } = await supabase
    .from("hall_items")
    .select("*")
    .eq("is_active", true)
    .order("sort_order");

  const items = (data ?? []) as HallItem[];

  return (
    <div className="flex flex-col">
      <header className="flex items-center justify-between px-4 pt-4 pb-1">
        <h1 className="text-lg font-bold">🍸 홀 재고체크</h1>
        <Link href="/admin" className="text-sm text-gray-600 underline">
          품목 관리
        </Link>
      </header>
      <p className="px-4 text-xs text-gray-600">
        부족한 품목을 탭해서 수량을 정한 뒤 카톡으로 보내세요.
      </p>
      {items.length === 0 ? (
        <p className="px-4 py-16 text-center text-sm text-gray-600">
          등록된 품목이 없습니다.{" "}
          <Link href="/admin" className="underline">
            품목 관리
          </Link>
          에서 추가하세요.
        </p>
      ) : (
        <HallChecklist items={items} />
      )}
    </div>
  );
}
