"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { CheckCycle, HallItem } from "@/types/db";

const CYCLE_LABEL: Record<CheckCycle, string> = {
  daily: "매일",
  weekly: "주간",
};

export default function HallItemsAdmin({
  initialItems,
}: {
  initialItems: HallItem[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  // 신규 입력 폼
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [unit, setUnit] = useState("개");
  const [defaultQty, setDefaultQty] = useState(1);
  const [cycle, setCycle] = useState<CheckCycle>("daily");

  const existingCategories = Array.from(
    new Set(initialItems.map((i) => i.category).filter(Boolean))
  );

  async function add() {
    if (!name.trim() || !category.trim() || !unit.trim()) {
      setMsg("이름·분류·단위를 입력하세요.");
      return;
    }
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/hall-items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          category: category.trim(),
          unit: unit.trim(),
          default_order_qty: Math.max(1, defaultQty),
          check_cycle: cycle,
        }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        setMsg(d.error ?? "추가 실패");
        return;
      }
      setName("");
      setDefaultQty(1);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function patch(id: string, body: Partial<HallItem>) {
    setBusy(true);
    try {
      await fetch(`/api/hall-items/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string, itemName: string) {
    if (!confirm(`'${itemName}' 품목을 삭제할까요?`)) return;
    setBusy(true);
    try {
      await fetch(`/api/hall-items/${id}`, { method: "DELETE" });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-4 px-4 pt-2">
      {/* 신규 추가 */}
      <section className="rounded-2xl border border-gray-200 bg-white p-4">
        <h2 className="mb-2 text-sm font-bold">품목 추가</h2>
        <div className="flex flex-col gap-2">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="품목명 (예: 참이슬)"
            className="rounded-lg border border-gray-300 px-3 py-2 text-base"
          />
          <input
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="분류 (예: 주류, 음료, 가니쉬, 소모품)"
            list="hall-categories"
            className="rounded-lg border border-gray-300 px-3 py-2 text-base"
          />
          <datalist id="hall-categories">
            {existingCategories.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
          <div className="flex gap-2">
            <input
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              placeholder="단위 (병/캔/박스)"
              className="w-1/2 rounded-lg border border-gray-300 px-3 py-2 text-base"
            />
            <div className="flex w-1/2 items-center gap-2">
              <span className="text-sm text-gray-600">기본수량</span>
              <input
                type="text"
                inputMode="numeric"
                value={defaultQty}
                onChange={(e) =>
                  setDefaultQty(
                    Math.max(1, parseInt(e.target.value.replace(/[^0-9]/g, "") || "1", 10))
                  )
                }
                className="w-16 rounded-lg border border-gray-300 px-3 py-2 text-center text-base"
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">체크 주기</span>
            {(["daily", "weekly"] as CheckCycle[]).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCycle(c)}
                className={`flex-1 rounded-lg py-2 text-sm font-medium ${
                  cycle === c
                    ? "bg-gray-900 text-white"
                    : "bg-gray-100 text-gray-600"
                }`}
              >
                {c === "daily" ? "매일 체크" : "주간 체크"}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={add}
            disabled={busy}
            className="rounded-xl bg-blue-600 py-3 font-bold text-white disabled:bg-gray-300"
          >
            추가
          </button>
          {msg && <p className="text-center text-sm text-gray-600">{msg}</p>}
        </div>
      </section>

      {/* 목록 */}
      <section className="flex flex-col divide-y divide-gray-100">
        {initialItems.map((item) => (
          <div key={item.id} className="flex items-center justify-between py-3">
            <div className={item.is_active ? "" : "opacity-40"}>
              <p className="font-medium">
                {item.name}
                <span
                  className={`ml-2 rounded-full px-2 py-0.5 text-xs font-medium ${
                    (item.check_cycle ?? "daily") === "daily"
                      ? "bg-green-100 text-green-700"
                      : "bg-amber-100 text-amber-700"
                  }`}
                >
                  {CYCLE_LABEL[item.check_cycle ?? "daily"]}
                </span>
              </p>
              <p className="text-xs text-gray-600">
                {item.category} · 기본 {item.default_order_qty}
                {item.unit}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  patch(item.id, {
                    check_cycle:
                      (item.check_cycle ?? "daily") === "daily"
                        ? "weekly"
                        : "daily",
                  })
                }
                disabled={busy}
                className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm"
              >
                주기변경
              </button>
              <button
                type="button"
                onClick={() => patch(item.id, { is_active: !item.is_active })}
                disabled={busy}
                className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm"
              >
                {item.is_active ? "숨김" : "표시"}
              </button>
              <button
                type="button"
                onClick={() => remove(item.id, item.name)}
                disabled={busy}
                className="rounded-lg border border-red-200 px-3 py-1.5 text-sm text-red-600"
              >
                삭제
              </button>
            </div>
          </div>
        ))}
        {initialItems.length === 0 && (
          <p className="py-8 text-center text-sm text-gray-600">등록된 품목이 없습니다</p>
        )}
      </section>
    </div>
  );
}
