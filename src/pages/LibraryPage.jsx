import { useApp } from "../app/context.js";
import { Tabs } from "../components/Tabs.jsx";
import { units, photoUnits } from "../data/course.js";
import { Lesson } from "../components/Lesson.jsx";

export function LibraryPage() {
  const { filter, setFilter } = useApp();
  return (
    <>
      <h1>Thư viện</h1>
      <Tabs
        options={["Bài học", "Ảnh từ vựng", "Tiền tệ"]}
        value={filter}
        change={setFilter}
      />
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
    </>
  );
}
