import { useApp } from "../app/context.js";
import {
  rows,
  coreCards,
  units,
  unitLabel,
  unitTitle,
} from "../data/course.js";
import { key, dateText } from "../study/scheduler.js";
import { useState } from "react";
import {
  Layers,
  RefreshCcw,
  ArrowRight,
  ChevronRight,
  Check,
  Eye,
  ChevronLeft,
} from "lucide-react";
import { Lesson } from "../components/Lesson.jsx";
import { Star } from "../components/Star.jsx";
import { Han, Listen } from "../components/Pronunciation.jsx";
import Landscape from "../components/Landscape.jsx";

export function Home() {
  const { book, navigate, today, startSession, daily, reviews } = useApp();
  const round = book.round;
  const items = round ? round.ids.map((i) => rows[i]) : daily;
  const n = items.find((card) => !book.cards[key(card)])?.unit;
  const done = Object.values(book.cards).filter((x) => x.last === today).length;
  const monday = today - ((new Date(today * 86400000).getUTCDay() + 6) % 7);
  const [index, flip] = useState(0);
  const [show, reveal] = useState(false);
  const preview = items.length ? items : coreCards;
  const card = preview[index % preview.length];
  const newCount = items.filter((card) => !book.cards[key(card)]).length;
  const upcoming = units.findIndex((u) =>
    coreCards.some((card) => card.unit === u && !book.cards[key(card)]),
  );
  const first =
    upcoming < 0 ? units.length - 4 : Math.min(units.length - 4, upcoming);
  return (
    <>
      <h1>Học hôm nay</h1>
      <div className="grid">
        <div className="col">
          <section className="hero">
            <Landscape />
            <div className="heroText">
              <small>
                {round
                  ? "ĐANG HỌC"
                  : n != null
                    ? unitLabel(n).toUpperCase() + "  /  HSK 1"
                    : "HSK 1"}
              </small>
              <h2>
                {round
                  ? round.title
                  : n != null
                    ? unitTitle(n)
                    : items.length
                      ? "Ôn từ đến hạn"
                      : "Đã xong hôm nay!"}
              </h2>
              <p>
                {items.length ? (
                  <>
                    <Layers />
                    {newCount} thẻ mới <i /> <RefreshCcw />
                    {items.length - newCount} thẻ ôn
                  </>
                ) : (
                  "Hẹn bạn ở lượt ôn tiếp theo."
                )}
              </p>
              <button
                className="primary"
                onClick={() =>
                  items.length
                    ? startSession(
                        round ? null : daily,
                        n != null ? unitTitle(n) : "Ôn tập",
                      )
                    : navigate("library")
                }
              >
                {round
                  ? "Học tiếp"
                  : items.length
                    ? "Bắt đầu học"
                    : "Xem thư viện"}{" "}
                <ArrowRight />
              </button>
            </div>
          </section>
          <div className="heading">
            <h2>Lộ trình HSK 1</h2>
            <button onClick={() => navigate("library")}>
              Xem tất cả <ChevronRight />
            </button>
          </div>
          <section className="panel">
            {units.slice(first, first + 4).map((u) => (
              <Lesson key={u} n={u} />
            ))}
          </section>
        </div>
        <div className="col right">
          <section className="panel padded">
            <div className="heading">
              <h3>Tuần này</h3>
              <small>
                {dateText(monday)} – {dateText(monday + 6)}
              </small>
            </div>
            <div className="week">
              {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((l, i) => (
                <small key={l}>
                  {l}
                  <b
                    className={
                      book.activity[monday + i]
                        ? "finished"
                        : monday + i === today
                          ? "today"
                          : ""
                    }
                  >
                    {book.activity[monday + i] ? (
                      <Check />
                    ) : (
                      new Date((monday + i) * 86400000).getUTCDate()
                    )}
                  </b>
                </small>
              ))}
            </div>
            <div className="numbers">
              <div>
                <strong>{done}</strong>Đã học hôm nay
              </div>
              <button onClick={() => navigate("review")}>
                <strong>{reviews.length}</strong>Đến hạn ôn
              </button>
            </div>
          </section>
          <section className="panel padded preview">
            <div className="heading">
              <h3>Thẻ luyện nhanh</h3>
              <Star card={card} />
            </div>
            <div className="paper">
              <Han card={card} />
            </div>
            <Listen card={card} />
            {show ? (
              <div>
                <b>{card.py}</b>
                <p>{card.vi}</p>
              </div>
            ) : (
              <button className="ghost" onClick={() => reveal(true)}>
                <Eye /> Xem nghĩa
              </button>
            )}
            <div className="heading">
              <button
                className="icon"
                aria-label="Thẻ trước"
                onClick={() => {
                  flip((index + preview.length - 1) % preview.length);
                  reveal(false);
                }}
              >
                <ChevronLeft />
              </button>
              <small>
                {(index % preview.length) + 1} / {preview.length}
              </small>
              <button
                className="icon"
                aria-label="Thẻ sau"
                onClick={() => {
                  flip((index + 1) % preview.length);
                  reveal(false);
                }}
              >
                <ChevronRight />
              </button>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
