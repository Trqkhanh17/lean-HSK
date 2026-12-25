import { useApp } from "../app/context.js";
import { rows, notes, cardsForUnit, coreCards } from "../data/course.js";
import { useState, useMemo, useEffect } from "react";
import { unique, shuffle, key, norm, step } from "../study/scheduler.js";
import { recordingFor } from "../audio/catalog.js";
import { Pause, RotateCcw, ArrowRight, Eye } from "lucide-react";
import { Star } from "../components/Star.jsx";
import { Listen, Han } from "../components/Pronunciation.jsx";

export function Practice() {
  const { book, setBook, play, navigate, today, stopAudio } = useApp();
  const round = book.round;
  const [[id, stage]] = round.queue;
  const card = rows[id];
  const listen = stage === "listen";
  const learn = stage === "learn";
  const info = notes[card.unit];
  const [reveal, show] = useState(learn);
  const [picked, pick] = useState(null);
  const choices = useMemo(() => {
    const alternatives = unique([
      ...shuffle(round.ids.map((i) => rows[i])),
      ...shuffle(cardsForUnit(card.unit).filter((x) => x.type === card.type)),
      ...shuffle(coreCards),
    ]).filter((x) => key(x) !== key(card) && norm(x.py) !== norm(card.py));
    return shuffle([card, ...alternatives.slice(0, 3)]);
  }, [id]);
  const example =
    ["Ảnh", "Từ mới", "Mở rộng"].includes(card.type) &&
    rows
      .filter(
        (x) =>
          ["Ví dụ", "Hội thoại"].includes(x.type) &&
          x.zh.includes(card.zh) &&
          key(x) !== key(card),
      )
      .sort(
        (a, b) => Number(b.unit === card.unit) - Number(a.unit === card.unit),
      )[0];

  useEffect(() => {
    if (
      (learn || listen) &&
      (book.voice !== "local" || recordingFor(card.zh, card.pins[0]))
    )
      play(card.zh, card.pins, card.type);
    return stopAudio;
  }, []);

  function next(ok) {
    const updated = step(book, rows, ok, today);
    setBook(updated);
    if (!updated.round) navigate("summary");
    window.scrollTo(0, 0);
  }
  return (
    <div className="practice">
      <div className="heading">
        <button className="back" onClick={() => navigate("home")}>
          <Pause /> Tạm dừng
        </button>
        <small>
          {round.title} · {round.done + 1}/{round.done + round.queue.length}
        </small>
      </div>
      <progress value={round.done + 1} max={round.done + round.queue.length} />
      <section className="panel padded">
        <div className="heading">
          <strong>
            {
              {
                review: "Ôn lại từ đến hạn",
                learn: "Nhìn chữ và đọc theo",
                listen: "Bạn nghe thấy chữ nào?",
                retry: "Thử nhớ lại",
                recall: "Đọc chữ và nói nghĩa",
              }[stage]
            }
          </strong>
          <Star card={card} />
        </div>
        {listen ? (
          <>
            <Listen card={card} text="Nghe lại" />
            <div className="options">
              {choices.map((x) => (
                <button
                  key={x.id}
                  lang="zh-CN"
                  className={
                    picked == null
                      ? ""
                      : x.id === id
                        ? "correct"
                        : picked === x.id
                          ? "wrong"
                          : ""
                  }
                  disabled={picked != null}
                  onClick={() => {
                    pick(x.id);
                    show(true);
                  }}
                >
                  {x.zh}
                </button>
              ))}
            </div>
            {picked == null ? (
              <button
                className="back"
                onClick={() => {
                  pick(-1);
                  show(true);
                }}
              >
                Chưa nghe rõ · Xem đáp án
              </button>
            ) : (
              <p>
                {picked === id
                  ? "Chính xác!"
                  : picked === -1
                    ? "Cùng nghe lại nhé."
                    : "Bạn chọn " + rows[picked].zh + " · " + rows[picked].vi}
              </p>
            )}
          </>
        ) : null}
        {(!listen || reveal) && (
          <>
            <div className={"big " + (card.zh.length > 5 ? "long" : "")}>
              <Han card={card} />
            </div>
            <Listen card={card} />
          </>
        )}
        {reveal ? (
          <>
            <h3>{card.py}</h3>
            <h2>{card.vi}</h2>
            {example && !listen && (
              <div className="tip">
                <div className="word">
                  <Han card={example} />
                  <Listen card={example} />
                </div>
                <b>{example.py}</b>
                <p>{example.vi}</p>
              </div>
            )}
            {learn &&
              info &&
              id === round.ids.find((i) => !book.cards[key(rows[i])]) && (
                <p>
                  <Han text={info[3]} />
                </p>
              )}
            <div className="actions">
              {!listen && !learn && (
                <button className="ghost" onClick={() => next(false)}>
                  <RotateCcw /> Chưa nhớ
                </button>
              )}
              <button
                className="primary"
                onClick={() => next(listen ? picked === id : true)}
              >
                {learn || listen ? "Tiếp tục" : "Đã nhớ"}
                <ArrowRight />
              </button>
            </div>
          </>
        ) : (
          !listen && (
            <div className="actions">
              <button className="primary" onClick={() => show(true)}>
                Xem đáp án <Eye />
              </button>
            </div>
          )
        )}
      </section>
    </div>
  );
}
