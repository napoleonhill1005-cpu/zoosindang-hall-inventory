import Link from "next/link";
import { getSupabaseAdmin } from "@/lib/supabase";
import HallItemsAdmin from "@/components/HallItemsAdmin";
import type { HallItem } from "@/types/db";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const supabase = getSupabaseAdmin();
  const { data } = await supabase.from("hall_items").select("*").order("sort_order");
  const items = (data ?? []) as HallItem[];

  return (
    <div className="flex flex-col pb-12">
      <header className="flex items-center justify-between px-4 pt-4 pb-1">
        <h1 className="text-lg font-bold">품목 관리</h1>
        <Link href="/" className="text-sm text-gray-600 underline">
          ← 재고체크
        </Link>
      </header>
      <HallItemsAdmin initialItems={items} />
    </div>
  );
}
