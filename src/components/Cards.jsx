import { useApp } from "../app/context.js";
import { useState } from "react";
import { key, unique } from "../study/scheduler.js";
import { Play } from "lucide-react";
import { unitLabel } from "../data/course.js";
import { recordingFor } from "../audio/catalog.js";
import { Star } from "./Star.jsx";
import { Han, Listen } from "./Pronunciation.jsx";

export function Cards({ items, name }) {
  const { startSession, book, today } = useApp();
  const [limit, more] = useState(60);
  const [py, setPy] = useState(true);
  const [vi, setVi] = useState(true);
  const rank = (card) => {
    const c = book.cards[key(card)];
    return !c ? 1 : c.next <= today ? 0 : 2;
  };
  const list = unique(items).sort(
    (a, b) =>
      rank(a) - rank(b) ||
      (book.cards[key(a)]?.next || 0) - (book.cards[key(b)]?.next || 0),
  );
  return (
    <>
      <div className="tools">
        <button className="primary" onClick={() => startSession(list, name)}>
          <Play />
          Học {Math.min(book.size, list.length)} thẻ
        </button>
        <label>
          <input type="checkbox" checked={py} onChange={() => setPy(!py)} />{" "}
          Pinyin
        </label>
        <label>
          <input type="checkbox" checked={vi} onChange={() => setVi(!vi)} />{" "}
          Nghĩa
        </label>
        <small>
          {Math.min(limit, items.length)} / {items.length} mục
        </small>
      </div>
      <div className="cards">
        {items.slice(0, limit).map((card) => (
          <section key={card.id} className="panel padded">
            <div className="heading">
              <small>
                {unitLabel(card.unit)} · {card.type}
                {recordingFor(card.zh, card.pins[0]) ? " · Thu sẵn" : ""}{" "}
                {card.source.includes("slide") &&
                  " · " + card.source.split(" · ").slice(1).join(" · ")}
              </small>
              <Star card={card} />
            </div>
            <div className="word">
              <Han card={card} />
              <Listen card={card} />
            </div>
            {py && <b>{card.py}</b>}
            {vi && <p>{card.vi}</p>}
          </section>
        ))}
      </div>
      {limit < items.length && (
        <button className="ghost" onClick={() => more(limit + 30)}>
          Xem thêm · còn {items.length - limit} mục
        </button>
      )}
    </>
  );
}
