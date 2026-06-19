"use client";

import { useMemo, useState } from "react";
import type { CheckCycle, HallItem, ShortageLine } from "@/types/db";
import { buildShortageText } from "@/lib/kakao";

export default function HallChecklist({ items }: { items: HallItem[] }) {
  const [cycle, setCycle] = useState<CheckCycle>("daily");
  const [activeCategory, setActiveCategory] = useState<string>("전체");
  const [search, setSearch] = useState("");

  // 현재 주기(매일/주간)에 속한 품목만
  const cycleItems = useMemo(
    () => items.filter((it) => (it.check_cycle ?? "daily") === cycle),
    [items, cycle]
  );

  const categories = useMemo(() => {
    const seen: string[] = [];
    for (const it of cycleItems) {
      const c = it.category || "기타";
      if (!seen.includes(c)) seen.push(c);
    }
    return seen;
  }, [cycleItems]);

  function switchCycle(next: CheckCycle) {
    setCycle(next);
    setActiveCategory("전체");
    setSearch("");
  }

  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [qty, setQty] = useState<Record<string, number>>(() =>
    Object.fromEntries(items.map((i) => [i.id, Math.max(1, i.default_order_qty)]))
  );
  const [sheetOpen, setSheetOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const matchesFilter = (item: HallItem) => {
    if (activeCategory !== "전체" && (item.category || "기타") !== activeCategory)
      return false;
    if (search.trim() && !item.name.includes(search.trim())) return false;
    return true;
  };

  const visible = cycleItems.filter(matchesFilter);

  // 표시용: 카테고리별 그룹 (현재 필터 적용)
  const grouped = useMemo(() => {
    const order: string[] = [];
    const map = new Map<string, HallItem[]>();
    for (const it of visible) {
      const c = it.category || "기타";
      if (!map.has(c)) {
        map.set(c, []);
        order.push(c);
      }
      map.get(c)!.push(it);
    }
    return order.map((c) => ({ category: c, items: map.get(c)! }));
  }, [visible]);

  const shortageLines: ShortageLine[] = items
    .filter((i) => checked[i.id])
    .map((i) => ({ item: i, qty: Math.max(1, qty[i.id] ?? 1) }));

  const shortageCount = shortageLines.length;

  function toggle(id: string) {
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function setQuantity(id: string, value: number) {
    setQty((prev) => ({ ...prev, [id]: Math.max(1, Math.floor(value)) }));
  }

  function openSheet() {
    if (shortageCount === 0) return;
    setDraft(buildShortageText(shortageLines));
    setSheetOpen(true);
  }

  async function copyText() {
    try {
      await navigator.clipboard.writeText(draft);
      showToast("복사됐어요. 카톡에 붙여넣기 하세요.");
    } catch {
      showToast("복사 실패 — 텍스트를 길게 눌러 직접 복사하세요.");
    }
  }

  async function shareText() {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ text: draft });
      } catch {
        /* 사용자가 취소 — 무시 */
      }
    } else {
      copyText();
    }
  }

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  }

  function reset() {
    setChecked({});
    setSheetOpen(false);
    showToast("초기화했어요.");
  }

  return (
    <div className="flex flex-col pb-28">
      {/* 체크 주기 토글 */}
      <div className="flex gap-2 px-4 pt-3">
        {([
          ["daily", "매일 체크"],
          ["weekly", "주간 체크"],
        ] as [CheckCycle, string][]).map(([c, label]) => (
          <button
            key={c}
            type="button"
            onClick={() => switchCycle(c)}
            className={`flex-1 rounded-xl py-2.5 text-sm font-bold ${
              cycle === c
                ? "bg-gray-900 text-white"
                : "bg-gray-100 text-gray-600"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="px-4 pt-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="품목 검색"
          className="w-full rounded-xl border border-gray-300 px-4 py-2 text-base"
        />
      </div>

      <div className="mt-3 flex gap-2 overflow-x-auto px-4 pb-1">
        {["전체", ...categories].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setActiveCategory(cat)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium ${
              activeCategory === cat
                ? "bg-blue-600 text-white"
                : "bg-gray-100 text-gray-700"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="mt-2 flex flex-col gap-4 px-4">
        {grouped.map(({ category, items: catItems }) => (
          <section key={category}>
            <h2 className="mb-1 mt-2 text-sm font-bold text-gray-600">{category}</h2>
            <div className="flex flex-col divide-y divide-gray-100">
              {catItems.map((item) => {
                const on = !!checked[item.id];
                return (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between py-3 ${
                      on ? "bg-blue-50" : ""
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggle(item.id)}
                      className="flex flex-1 items-center gap-3 text-left"
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-sm ${
                          on
                            ? "border-blue-600 bg-blue-600 text-white"
                            : "border-gray-300 text-transparent"
                        }`}
                      >
                        ✓
                      </span>
                      <span className={`font-medium ${on ? "text-blue-900" : ""}`}>
                        {item.name}
                      </span>
                    </button>

                    {on && (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setQuantity(item.id, (qty[item.id] ?? 1) - 1)}
                          className="h-9 w-9 rounded-lg border border-gray-300 text-lg font-bold active:bg-gray-100"
                        >
                          −
                        </button>
                        <input
                          type="text"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          value={qty[item.id] ?? 1}
                          onChange={(e) => {
                            const v = e.target.value.replace(/[^0-9]/g, "");
                            setQuantity(item.id, v === "" ? 1 : parseInt(v, 10));
                          }}
                          className="w-12 rounded-lg border border-gray-300 py-1.5 text-center text-base"
                        />
                        <button
                          type="button"
                          onClick={() => setQuantity(item.id, (qty[item.id] ?? 1) + 1)}
                          className="h-9 w-9 rounded-lg border border-gray-300 text-lg font-bold active:bg-gray-100"
                        >
                          +
                        </button>
                        <span className="ml-1 w-8 text-sm text-gray-600">{item.unit}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        ))}
        {visible.length === 0 && (
          <p className="py-8 text-center text-sm text-gray-600">표시할 품목이 없습니다</p>
        )}
      </div>

      {/* 하단 고정 바 */}
      <div className="fixed inset-x-0 bottom-0 border-t border-gray-200 bg-white px-4 py-3 shadow-[0_-2px_8px_rgba(0,0,0,0.04)]">
        <button
          type="button"
          onClick={openSheet}
          disabled={shortageCount === 0}
          className="w-full rounded-2xl bg-blue-600 py-4 text-lg font-bold text-white disabled:bg-gray-300"
        >
          {shortageCount > 0
            ? `부족 ${shortageCount}건 → 카톡으로 보내기`
            : "부족 품목을 선택하세요"}
        </button>
      </div>

      {/* 전송 시트 */}
      {sheetOpen && (
        <div
          className="fixed inset-0 z-10 flex items-end bg-black/40"
          onClick={() => setSheetOpen(false)}
        >
          <div
            className="w-full rounded-t-3xl bg-white p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-base font-bold">부족 품목 ({shortageCount}건)</h3>
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                className="text-sm text-gray-600"
              >
                닫기
              </button>
            </div>
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={Math.min(14, draft.split("\n").length + 1)}
              className="w-full rounded-xl border border-gray-300 p-3 text-sm leading-relaxed"
            />
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={copyText}
                className="flex-1 rounded-xl border border-gray-300 py-3 font-bold"
              >
                복사
              </button>
              <button
                type="button"
                onClick={shareText}
                className="flex-1 rounded-xl bg-[#FEE500] py-3 font-bold text-[#3C1E1E]"
              >
                카톡으로 공유
              </button>
            </div>
            <button
              type="button"
              onClick={reset}
              className="mt-2 w-full py-2 text-sm text-gray-500"
            >
              체크 초기화
            </button>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed inset-x-0 bottom-24 z-20 flex justify-center px-4">
          <div className="rounded-full bg-gray-900 px-4 py-2 text-sm text-white">
            {toast}
          </div>
        </div>
      )}
    </div>
  );
}
