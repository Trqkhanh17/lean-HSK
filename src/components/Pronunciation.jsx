import { useApp } from "../app/context.js";
import { isSentence, recordingFor } from "../audio/catalog.js";
import { Volume2 } from "lucide-react";
import { sounds } from "../data/course.js";

export function Listen({ card, text }) {
  const { play, book } = useApp();
  return (
    <button
      aria-label="Nghe phát âm"
      title={
        book.voice === "auto" && isSentence(card.zh, card.type)
          ? "Xiaoxiao → Baidu → Youdao"
          : recordingFor(card.zh, card.pins?.[0])
            ? "Có bản thu sẵn"
            : "Chưa có bản thu nguyên câu"
      }
      className={text ? "listen" : "icon listen"}
      onClick={() => play(card.zh, card.pins, card.type)}
    >
      <Volume2 />
      {text}
    </button>
  );
}

export function Han({ card, text }) {
  const { play } = useApp();
  let j = 0;
  return (
    <span lang="zh-CN">
      {Array.from(card?.zh || text).map((c, i) => {
        if (!/[一-鿿]/.test(c)) return c;
        const p = card?.pins?.[j++] || sounds[c];
        return (
          <button key={i} onClick={() => play(c, p)}>
            {c}
          </button>
        );
      })}
    </span>
  );
}
