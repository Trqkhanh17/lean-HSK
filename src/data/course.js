import { unique } from "../study/scheduler.js";

import data from "./course.json" with { type: "json" };
// Bản phát triển có thể khôi phục nội dung từ .local theo đúng chỉ số thẻ.
export const { notes, images, sounds } = data;
export const rows = [...data.rows];
export let originals;
if (import.meta.env?.DEV) {
  try {
    const res = await fetch("/originals/list");
    if (res.ok) {
      originals = await res.json();
      originals.originals.forEach((r, i) => {
        if (r) {
          const [unit, type, zh, py, vi, source, pins] = r;
          rows[i] = { id: i, unit, type, zh, py, vi, source, pins };
        }
      });
    }
  } catch (error) {
    console.warn("Không đọc được tài liệu cục bộ", error);
  }
}
export const units = Object.keys(notes).map(Number);
export const photoUnits = images.map((_, i) => 100 + i);
export const unitTitle = (n) =>
  notes[n]?.[0] ?? images[n - 100] ?? "Quốc gia và tiền tệ";
export const unitLabel = (n) =>
  notes[n]
    ? "Bài " + String(n).padStart(2, "0")
    : n
      ? "Ảnh " + (n - 99)
      : "Chuyên đề";
export const coreCards = rows.filter((card) => card.type === "Từ mới");
export const course = unique([
  ...coreCards,
  ...rows.filter((card) => card.type === "Ảnh"),
  ...rows.filter((card) => card.type === "Mở rộng"),
  ...rows.filter((card) =>
    ["Bổ sung", "Tách từ", "Luyện âm", "Ví dụ ẩn danh"].includes(card.type),
  ),
]);
export const cardsForUnit = (n) =>
  rows
    .filter((card) => card.unit === n)
    .sort((a, b) => Number(b.type === "Ảnh") - Number(a.type === "Ảnh"));
