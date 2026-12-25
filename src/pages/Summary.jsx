import { useApp } from "../app/context.js";
import { Check } from "lucide-react";
import { Han } from "../components/Pronunciation.jsx";
import { rows } from "../data/course.js";
import { dateText, key } from "../study/scheduler.js";

export function Summary() {
  const { book, navigate } = useApp();
  const summary = book.summary;
  return (
    <section className="panel padded practice">
      <Check />
      <h1>Đã học {summary.ids.length} thẻ</h1>
      <p>
        {summary.miss.length
          ? summary.miss.length + " thẻ cần ôn kỹ hơn vào ngày mai."
          : "Bạn đã nhớ đúng ngay lần đầu."}
      </p>
      {summary.ids.map((i) => (
        <div className="upcoming" key={i}>
          <Han card={rows[i]} />
          {rows[i].vi}
          <small>Ôn {dateText(book.cards[key(rows[i])].next)}</small>
        </div>
      ))}
      <div className="actions">
        <button
          className="ghost"
          onClick={() => navigate("topic", rows[summary.ids[0]].unit)}
        >
          Xem cả bài
        </button>
        <button className="primary" onClick={() => navigate("home")}>
          Về hôm nay
        </button>
      </div>
    </section>
  );
}
