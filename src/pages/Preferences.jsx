import { rows } from "../data/course.js";
import { recordingFor } from "../audio/catalog.js";
import { useState, useEffect } from "react";
import { xiaoxiaoVoice } from "../audio/player.js";
import { useApp } from "../app/context.js";
import { restore } from "../study/scheduler.js";
import { Volume2, Download, Upload } from "lucide-react";

const recorded = rows.filter((card) =>
  recordingFor(card.zh, card.pins[0]),
).length;

export function Preferences() {
  const [hasVoice, updateVoice] = useState(() => !!xiaoxiaoVoice());

  useEffect(() => {
    const synth = window.speechSynthesis;
    const refresh = () => updateVoice(!!xiaoxiaoVoice());
    synth?.addEventListener("voiceschanged", refresh);
    refresh();
    return () => synth?.removeEventListener("voiceschanged", refresh);
  }, []);
  const { book, setBook, play, stopAudio } = useApp();
  const [msg, say] = useState("");

  function save() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify(book)], { type: "application/json" }),
    );
    a.download = "on-luyen-hsk-tien-do.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  }
  async function read(e) {
    const f = e.target.files[0];
    if (!f) return;
    e.target.value = "";
    try {
      const b = restore(JSON.parse(await f.text()), rows);
      if (
        !confirm(
          "Nhập " +
            Object.keys(b.cards).length +
            " thẻ đã học và " +
            b.stars.length +
            " thẻ đã lưu? Tiến độ hiện tại sẽ được thay thế.",
        )
      )
        return;
      setBook(b);
      say("Đã nhập tiến độ. Chọn Hôm nay để học tiếp.");
    } catch {
      say("Không đọc được tệp. Hãy chọn tệp JSON đã xuất từ trang học.");
    }
  }
  return (
    <>
      <h1>Cài đặt</h1>
      <section className="panel padded settings">
        <h2>Buổi học</h2>
        {Object.entries({
          size: [
            "Thẻ mỗi lượt",
            [
              [3, "3 thẻ"],
              [5, "5 thẻ"],
              [10, "10 thẻ"],
            ],
          ],
          voice: [
            "Nguồn phát âm",
            [
              ["auto", "Tự động · Bản thu và Xiaoxiao"],
              ["recorded", "Bản thu → Baidu → Youdao"],
              ["youdao", "Bản thu → Youdao → Baidu"],
              ["local", "Chỉ bản thu sẵn"],
              ["browser", "Giọng trình duyệt"],
            ],
          ],
          rate: [
            "Tốc độ",
            [
              [0.7, "Chậm"],
              [0.85, "Vừa phải"],
              [1, "Tự nhiên"],
            ],
          ],
        }).map(([f, [l, o]]) => (
          <label key={f}>
            {l}
            <select
              value={book[f]}
              onChange={(e) => {
                stopAudio();
                setBook({
                  ...book,
                  [f]: f === "voice" ? e.target.value : +e.target.value,
                });
              }}
            >
              {o.map(([v, t]) => (
                <option key={v} value={v}>
                  {t}
                </option>
              ))}
            </select>
          </label>
        ))}
        <button className="ghost" onClick={() => play("你叫什么名字？")}>
          {" "}
          <Volume2 /> Nghe thử 你叫什么名字？
        </button>
        <p>
          Chế độ tự động ưu tiên bản thu cho chữ và từ, Xiaoxiao cho câu. Khi
          thiếu âm, ứng dụng gửi nội dung tới Baidu, sau đó thử Youdao nếu cần.
          Nếu vẫn lỗi, ứng dụng thử giọng tiếng Trung của máy rồi đọc từng chữ.
          Chọn “Chỉ bản thu sẵn” để tắt dịch vụ trực tuyến. Khi nghe từng chữ,
          thanh điệu có thể khác lúc đọc liền câu.
        </p>
        <p>
          Có bản thu cho {recorded} / {rows.length} thẻ.{" "}
          {hasVoice
            ? "Trình duyệt có giọng Xiaoxiao."
            : "Trình duyệt chưa có Xiaoxiao. Câu thiếu MP3 Xiaoxiao sẽ dùng Baidu → Youdao."}
        </p>
        <details>
          <summary>Nguồn bản thu và giấy phép</summary>
          <p>
            Shtooka · Yue Tan (CC BY-SA 3.0 US), Association Shtooka (CC BY 3.0
            US), bộ sưu tập của Trevor L. Davis.
          </p>
          <p>
            <a href="https://github.com/hugolpz/audio-cmn/">Audio-CMN</a> (CC
            BY-SA 4.0, 2015), Chen Wang, Hugo Pierre Lopez. Các âm tiết khác từ
            kho pinyin của Davin Fifield.
          </p>
          <a href="./audio/CREDITS.txt" target="_blank" rel="noreferrer">
            Chi tiết nguồn và thay đổi
          </a>
        </details>
        <h2>Tiến độ cá nhân</h2>
        <p>
          Dữ liệu lưu trên trình duyệt hiện tại. Để chuyển từ HTML, mở tệp cũ
          trên trình duyệt đã học, chọn “Xuất tiến độ sang React” rồi nhập tệp
          JSON tại đây.
        </p>
        <div className="actions">
          <button className="ghost" onClick={save}>
            <Download />
            Xuất tiến độ
          </button>
          <label className="primary">
            <Upload /> Nhập tiến độ
            <input hidden type="file" accept=".json" onChange={read} />
          </label>
        </div>
        <p role="status">{msg}</p>
      </section>
    </>
  );
}
