import { useApp } from "../app/context.js";
import { Tabs } from "../components/Tabs.jsx";
import { rows, course, units, photoUnits } from "../data/course.js";
import { Lesson } from "../components/Lesson.jsx";
import { Cards } from "../components/Cards.jsx";
import { useState } from "react";

function AllCards() {
  const [source, setSource] = useState("all");
  const groups = {
    all: rows,
    slide: rows.filter((c) => c.unit > 0 && c.unit < 100),
    photo: rows.filter((c) => c.unit >= 100),
    currency: rows.filter((c) => c.unit === 0),
  };
  const names = {
    all: "Tất cả nguồn",
    slide: "Bài học",
    photo: "Ảnh từ vựng",
    currency: "Tiền tệ",
  };
  return (
    <>
      <label className="source-picker">
        Nguồn
        <select value={source} onChange={(e) => setSource(e.target.value)}>
          {Object.entries(names).map(([id, name]) => (
            <option key={id} value={id}>
              {name} ({groups[id].length})
            </option>
          ))}
        </select>
      </label>
      <Cards key={source} items={groups[source]} name={names[source]} />
    </>
  );
}
export function LibraryPage() {
  const { filter, setFilter } = useApp();
  return (
    <>
      <h1>Thư viện</h1>
      <p>
        {rows.length.toLocaleString("vi-VN")} thẻ từ {units.length} bài,{" "}
        {photoUnits.length} ảnh và chuyên đề tiền tệ. Lộ trình có{" "}
        {course.length.toLocaleString("vi-VN")} mục không trùng, chưa tính các
        tab Ví dụ và Hội thoại.
      </p>
      <Tabs
        options={["Bài học", "Ảnh từ vựng", "Tiền tệ", "Toàn bộ thẻ"]}
        value={filter}
        change={setFilter}
      />
      {filter === "Toàn bộ thẻ" ? (
        <AllCards />
      ) : (
        <section className="panel">
          {(filter === "Bài học"
            ? units
            : filter === "Ảnh từ vựng"
              ? photoUnits
              : [0]
          ).map((n) => (
            <Lesson key={n} n={n} />
          ))}
        </section>
      )}
    </>
  );
}
