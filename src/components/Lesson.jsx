import { useApp } from "../app/context.js";
import {
  notes,
  cardsForUnit,
  units,
  unitLabel,
  unitTitle,
} from "../data/course.js";
import { key } from "../study/scheduler.js";
import { Image, ChevronRight } from "lucide-react";
import { Meter } from "./Meter.jsx";

export function Lesson({ n }) {
  const { navigate, book } = useApp();
  const list = cardsForUnit(n);
  const count = list.filter((card) => book.cards[key(card)]).length;
  return (
    <button className="lesson" onClick={() => navigate("topic", n)}>
      <b lang="zh-CN">
        {notes[n] ? (
          [
            "好",
            "谢",
            "名",
            "友",
            "家",
            "说",
            "日",
            "茶",
            "猫",
            "坐",
            "时",
            "学",
          ][units.indexOf(n)]
        ) : n ? (
          <Image />
        ) : (
          "元"
        )}
      </b>
      <div>
        <small>
          {unitLabel(n)}
          {notes[n]
            ? " · " +
              list.filter((c) => c.type === "Từ mới").length +
              " từ chính"
            : n
              ? " · tv" + (n - 99) + ".jpg"
              : ""}
        </small>
        <strong>{unitTitle(n)}</strong>
      </div>
      <div className="measure">
        <small>
          {count}/{list.length} thẻ
        </small>
        <Meter list={list} />
      </div>
      <ChevronRight />
    </button>
  );
}
