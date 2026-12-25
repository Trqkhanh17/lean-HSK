import { useApp } from "../app/context.js";
import {
  notes,
  coreCards,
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
  const list = notes[n]
    ? coreCards.filter((card) => card.unit === n)
    : cardsForUnit(n).filter((card) => card.type !== "Bổ sung");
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
        <small>{unitLabel(n)}</small>
        <strong>{unitTitle(n)}</strong>
      </div>
      <div className="measure">
        <small>
          {count}/{list.length} {notes[n] ? "từ" : "thẻ"}
        </small>
        <Meter list={list} />
      </div>
      <ChevronRight />
    </button>
  );
}
