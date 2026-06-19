import type { ShortageLine } from "@/types/db";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

function formatDateTime(d: Date): string {
  const mm = d.getMonth() + 1;
  const dd = d.getDate();
  const wd = WEEKDAYS[d.getDay()];
  const hh = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  return `${mm}/${dd}(${wd}) ${hh}:${min}`;
}

// 부족 품목을 카테고리별로 묶어 카톡에 붙여넣기 좋은 텍스트로 변환.
export function buildShortageText(lines: ShortageLine[], now: Date = new Date()): string {
  if (lines.length === 0) return "";

  // 카테고리 순서는 첫 등장 순서를 유지
  const order: string[] = [];
  const groups = new Map<string, ShortageLine[]>();
  for (const line of lines) {
    const cat = line.item.category || "기타";
    if (!groups.has(cat)) {
      groups.set(cat, []);
      order.push(cat);
    }
    groups.get(cat)!.push(line);
  }

  const parts: string[] = [];
  parts.push("🍸 주신당 홀 부족 품목");
  parts.push(formatDateTime(now));
  parts.push("");

  for (const cat of order) {
    parts.push(`[${cat}]`);
    for (const { item, qty } of groups.get(cat)!) {
      parts.push(`· ${item.name} ${qty}${item.unit}`);
    }
    parts.push("");
  }

  parts.push(`총 ${lines.length}건`);
  return parts.join("\n");
}
