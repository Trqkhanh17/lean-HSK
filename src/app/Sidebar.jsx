import { Sun, Library, RefreshCcw, Bookmark, Settings } from "lucide-react";
import { useApp } from "./context.js";
import { coreCards } from "../data/course.js";
import { key } from "../study/scheduler.js";
import { Meter } from "../components/Meter.jsx";

const navigation = [
  ["home", "Hôm nay", Sun],
  ["library", "Thư viện", Library],
  ["review", "Ôn tập", RefreshCcw],
  ["saved", "Đã lưu", Bookmark],
  ["settings", "Cài đặt", Settings],
];

export function Sidebar({ page }) {
  const { book, navigate, reviews } = useApp();
  const active = page === "topic" || page === "search" ? "library" : page;
  return (
    <aside>
      <button className="brand" onClick={() => navigate("home")}>
        <b>学</b>Nét Nhớ<span>HSK 1</span>
      </button>
      <nav>
        {navigation.map(([id, t, Icon]) => (
          <button
            key={id}
            className={active === id ? "selected" : ""}
            onClick={() => navigate(id)}
          >
            <Icon />
            {t}
            {id === "review" && reviews.length > 0 && <em>{reviews.length}</em>}
          </button>
        ))}
      </nav>
      <div className="sideFoot">
        <small>HSK 1 · Từ mới chính</small>
        <strong>
          {coreCards.filter((card) => book.cards[key(card)]).length} /{" "}
          {coreCards.length} từ
        </strong>
        <Meter list={coreCards} />
      </div>
    </aside>
  );
}
