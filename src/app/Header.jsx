import { useApp } from "./context.js";
import { Search, CalendarDays } from "lucide-react";

export function Header({ query, search }) {
  const { navigate, today } = useApp();
  return (
    <header>
      <label className="search">
        <Search />
        <input
          value={query}
          type="search"
          placeholder="Tìm chữ Hán, pinyin hoặc nghĩa…"
          onChange={(e) => {
            search(e.target.value);
            navigate(e.target.value ? "search" : "home");
          }}
        />
      </label>
      <button className="date" onClick={() => navigate("settings")}>
        <CalendarDays />
        {new Date(today * 86400000).toLocaleDateString("vi-VN", {
          weekday: "long",
          day: "numeric",
          month: "long",
          timeZone: "UTC",
        })}
      </button>
    </header>
  );
}
