import React, {
  useState,
  useEffect,
  useMemo,
  createContext,
  useContext,
} from "react";
import { createRoot } from "react-dom/client";
import {
  Sun,
  Library,
  RefreshCcw,
  Bookmark,
  Settings,
  Search,
  ChevronRight,
  Volume2,
  ArrowRight,
  CalendarDays,
  Check,
  X,
  Pause,
  RotateCcw,
  Play,
  Layers,
  ChevronLeft,
  Download,
  Upload,
  Eye,
  Image,
  ArrowLeft,
} from "lucide-react";
import "@fontsource-variable/manrope";
import "./style.css";
import data from "./course.json";
import {
  day,
  dateText,
  initial,
  key,
  unique,
  plan,
  due,
  session,
  step,
  shuffle,
  norm,
  restore,
} from "./study";
import { speak, stop, recordingFor, isSentence, xiaoxiaoVoice } from "./sound";
import Landscape from "./Landscape";

const { rows, notes, images, sounds } = data;
let originals;
if (import.meta.env.DEV) {
  try {
    const res = await fetch("/originals/list");
    if (res.ok) {
      originals = await res.json();
      originals.originals.forEach((r, i) => {
        if (r) {
          const [unit, type, zh, py, vi, source, pins] = r;
          rows[i] = { id: i, unit, type, zh, py, vi, source, pins };
        }
      });
    }
  } catch {}
}
const recorded = rows.filter((w) => recordingFor(w.zh, w.pins[0])).length;
const units = Object.keys(notes).map(Number),
  pics = images.map((_, i) => 100 + i);
const title = (n) => notes[n]?.[0] ?? images[n - 100] ?? "Quốc gia và tiền tệ";
const label = (n) =>
  notes[n]
    ? "Bài " + String(n).padStart(2, "0")
    : n
      ? "Ảnh " + (n - 99)
      : "Chuyên đề";
const core = rows.filter((w) => w.type === "Từ mới"),
  course = unique([
    ...core,
    ...rows.filter((w) => w.type === "Ảnh"),
    ...rows.filter((w) => w.type === "Mở rộng"),
  ]);
const words = (n) =>
  rows
    .filter((w) => w.unit === n)
    .sort((a, b) => Number(b.type === "Ảnh") - Number(a.type === "Ảnh"));
const nav = [
  ["home", "Hôm nay", Sun],
  ["library", "Thư viện", Library],
  ["review", "Ôn tập", RefreshCcw],
  ["saved", "Đã lưu", Bookmark],
  ["settings", "Cài đặt", Settings],
];
const ctx = createContext(null),
  useApp = () => useContext(ctx);
const store = "hanzi-study-v1";
function load() {
  try {
    return restore(JSON.parse(localStorage.getItem(store)), rows);
  } catch {
    return initial;
  }
}
function App() {
  const [book, set] = useState(load),
    [page, setPage] = useState(location.hash === "#tv19" ? "topic" : "home"),
    [unit, setUnit] = useState(118),
    [query, search] = useState(""),
    [audio, report] = useState(""),
    [warn, warning] = useState(""),
    [today, setDay] = useState(day),
    [filter, filterBy] = useState("Bài học");
  useEffect(() => {
    try {
      localStorage.setItem(store, JSON.stringify(book));
    } catch {
      warning(
        "Không lưu được tiến độ trên trình duyệt này. Hãy xuất bản sao ở Cài đặt.",
      );
    }
  }, [book]);
  useEffect(() => {
    function route() {
      if (location.hash === "#tv19") go("topic", 118);
    }
    window.addEventListener("hashchange", route);
    let id = setInterval(() => setDay(day()), 30000);
    return () => {
      clearInterval(id);
      window.removeEventListener("hashchange", route);
    };
  }, []);
  const play = (t, p, type) => speak(t, p, book, report, type);
  function silence() {
    stop();
    report("");
  }
  function go(p, n) {
    silence();
    setDay(day());
    if (n != null) setUnit(n);
    if (p !== "search") search("");
    setPage(p);
    window.scrollTo(0, 0);
  }
  const reviews = due(book, rows, today),
    saved = book.stars.map((i) => rows[i]),
    daily = plan(book, course, rows, today);
  function start(list, name) {
    if (
      book.round &&
      list &&
      !confirm(
        "Bạn đang học dở một lượt. Bắt đầu lượt khác sẽ bỏ phần chưa hoàn thành. Tiếp tục?",
      )
    )
      return;
    if (list?.length)
      set({
        ...book,
        round: session(
          book,
          unique(list).slice(0, book.size),
          name,
          (w) => book.voice !== "local" || !!recordingFor(w.zh, w.pins[0]),
        ),
      });
    if (book.round || list?.length) go("session");
  }
  const active = page === "topic" || page === "search" ? "library" : page;
  return (
    <ctx.Provider
      value={{
        book,
        set,
        go,
        play,
        silence,
        today,
        unit,
        start,
        daily,
        reviews,
        saved,
        filter,
        filterBy,
      }}
    >
      <aside>
        <button className="brand" onClick={() => go("home")}>
          <b>学</b>Hanzi<span>HSK 1</span>
        </button>
        <nav>
          {nav.map(([id, t, I]) => (
            <button
              key={id}
              className={active === id ? "selected" : ""}
              onClick={() => go(id)}
            >
              <I />
              {t}
              {id === "review" && reviews.length > 0 && (
                <em>{reviews.length}</em>
              )}
            </button>
          ))}
        </nav>
        <div className="sideFoot">
          <small>HSK 1 · Cơ bản</small>
          <strong>
            {core.filter((w) => book.cards[key(w)]).length} / {core.length} từ
          </strong>
          <Meter list={core} />
        </div>
      </aside>
      <main>
        <header>
          <label className="search">
            <Search />
            <input
              value={query}
              type="search"
              placeholder="Tìm chữ Hán, pinyin hoặc nghĩa…"
              onChange={(e) => {
                search(e.target.value);
                go(e.target.value ? "search" : "home");
              }}
            />
          </label>
          <button className="date" onClick={() => go("settings")}>
            <CalendarDays />
            {new Date(today * 86400000).toLocaleDateString("vi-VN", {
              weekday: "long",
              day: "numeric",
              month: "long",
              timeZone: "UTC",
            })}
          </button>
        </header>
        {warn && <p>{warn}</p>}
        {page === "home" ? (
          <Home />
        ) : page === "library" ? (
          <LibraryPage />
        ) : page === "topic" ? (
          <Topic key={unit} />
        ) : page === "settings" ? (
          <Preferences />
        ) : page === "session" && book.round ? (
          <Practice key={book.round.done} />
        ) : page === "summary" ? (
          <Summary />
        ) : (
          <ListPage key={page + query} page={page} query={query} />
        )}
      </main>
      {audio && (
        <button className="toast" onClick={silence}>
          <X />
          {audio}
        </button>
      )}
    </ctx.Provider>
  );
}
function Meter({ list }) {
  const { book } = useApp();
  return (
    <progress
      value={list.filter((w) => book.cards[key(w)]).length}
      max={list.length || 1}
    />
  );
}
function Star({ w }) {
  const { book, set } = useApp(),
    yes = book.stars.includes(w.id);
  return (
    <button
      className={"icon " + (yes ? "gold" : "")}
      aria-label={yes ? "Bỏ lưu" : "Lưu thẻ"}
      onClick={() =>
        set({
          ...book,
          stars: yes
            ? book.stars.filter((i) => i !== w.id)
            : [...book.stars, w.id],
        })
      }
    >
      <Bookmark fill={yes ? "currentColor" : "none"} />
    </button>
  );
}
function Listen({ w, text }) {
  const { play, book } = useApp();
  return (
    <button
      aria-label="Nghe phát âm"
      title={
        book.voice === "auto" && isSentence(w.zh, w.type)
          ? "Xiaoxiao → Baidu → Youdao"
          : recordingFor(w.zh, w.pins?.[0])
            ? "Có bản thu sẵn"
            : "Chưa có bản thu nguyên câu"
      }
      className={text ? "listen" : "icon listen"}
      onClick={() => play(w.zh, w.pins, w.type)}
    >
      <Volume2 />
      {text}
    </button>
  );
}
function Han({ w, text }) {
  const { play } = useApp();
  let j = 0;
  return (
    <span lang="zh-CN">
      {Array.from(w?.zh || text).map((c, i) => {
        if (!/[一-鿿]/.test(c)) return c;
        const p = w?.pins?.[j++] || sounds[c];
        return (
          <button key={i} onClick={() => play(c, p)}>
            {c}
          </button>
        );
      })}
    </span>
  );
}
function Lesson({ n }) {
  const { go, book } = useApp(),
    list = notes[n]
      ? core.filter((w) => w.unit === n)
      : words(n).filter((w) => w.type !== "Bổ sung"),
    count = list.filter((w) => book.cards[key(w)]).length;
  return (
    <button className="lesson" onClick={() => go("topic", n)}>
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
        <small>{label(n)}</small>
        <strong>{title(n)}</strong>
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
function Home() {
  const { book, go, today, start, daily, reviews } = useApp(),
    r = book.round,
    items = r ? r.ids.map((i) => rows[i]) : daily,
    n = items.find((w) => !book.cards[key(w)])?.unit,
    done = Object.values(book.cards).filter((x) => x.last === today).length;
  const monday = today - ((new Date(today * 86400000).getUTCDay() + 6) % 7);
  const [index, flip] = useState(0),
    [show, reveal] = useState(false);
  const preview = items.length ? items : core,
    w = preview[index % preview.length],
    newCount = items.filter((w) => !book.cards[key(w)]).length;
  const upcoming = units.findIndex((u) =>
    core.some((w) => w.unit === u && !book.cards[key(w)]),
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
                {r
                  ? "ĐANG HỌC"
                  : n != null
                    ? label(n).toUpperCase() + "  /  HSK 1"
                    : "HSK 1"}
              </small>
              <h2>
                {r
                  ? r.title
                  : n != null
                    ? title(n)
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
                    ? start(r ? null : daily, n != null ? title(n) : "Ôn tập")
                    : go("library")
                }
              >
                {r ? "Học tiếp" : items.length ? "Bắt đầu học" : "Xem thư viện"}{" "}
                <ArrowRight />
              </button>
            </div>
          </section>
          <div className="heading">
            <h2>Lộ trình HSK 1</h2>
            <button onClick={() => go("library")}>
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
              <button onClick={() => go("review")}>
                <strong>{reviews.length}</strong>Đến hạn ôn
              </button>
            </div>
          </section>
          <section className="panel padded preview">
            <div className="heading">
              <h3>Thẻ luyện nhanh</h3>
              <Star w={w} />
            </div>
            <div className="paper">
              <Han w={w} />
            </div>
            <Listen w={w} />
            {show ? (
              <div>
                <b>{w.py}</b>
                <p>{w.vi}</p>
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
function LibraryPage() {
  const { filter, filterBy } = useApp();
  return (
    <>
      <h1>Thư viện</h1>
      <Tabs
        options={["Bài học", "Ảnh từ vựng", "Tiền tệ"]}
        value={filter}
        change={filterBy}
      />
      <section className="panel">
        {(filter === "Bài học"
          ? units
          : filter === "Ảnh từ vựng"
            ? pics
            : [0]
        ).map((n) => (
          <Lesson key={n} n={n} />
        ))}
      </section>
    </>
  );
}
function Tabs({ options, value, change }) {
  return (
    <div className="tabs">
      {options.map((t) => (
        <button
          key={t}
          className={value === t ? "selected" : ""}
          onClick={() => change(t)}
        >
          {t}
        </button>
      ))}
    </div>
  );
}
function Topic() {
  const { unit: n, go, book } = useApp(),
    list = words(n),
    types = Array.from(new Set(list.map((w) => w.type))),
    [type, choose] = useState(types[0]),
    info = notes[n];

  return (
    <>
      <button className="back" onClick={() => go("library")}>
        <ArrowLeft /> Thư viện
      </button>
      <h1>
        {label(n)} · {title(n)}
      </h1>
      {info && (
        <section className="tip">
          <b>Mẹo nhớ mặt chữ · Bổ sung</b>
          <p>
            <Han text={info[3]} />
          </p>
          <details>
            <summary>Ngữ pháp và phát âm · Bổ sung</summary>
            <p>
              <Han text={info[1]} />
            </p>
            <p>
              <Han text={info[2]} />
            </p>
          </details>
        </section>
      )}
      {n >= 100 && (
        <div className="tip">
          Chữ Hán và pinyin theo ảnh của laoshi. Nghĩa tiếng Việt dùng để tham
          khảo. {n === 102 && <p>LAO3 SHI1 · CHI4 SHI4</p>}
        </div>
      )}
      {originals && (
        <details className="source">
          <summary>Tài liệu gốc</summary>
          {originals.files.map(
            (file, i) =>
              originals.ids[i] === n && (
                <div key={i}>
                  <a href={"/originals/" + i} target="_blank" rel="noreferrer">
                    {file}
                  </a>
                  {n >= 100 && <img src={"/originals/" + i} alt={file} />}
                  <details>
                    <summary>
                      {n >= 100
                        ? "Chữ và pinyin từ ảnh"
                        : "Nội dung trích từ tài liệu"}
                    </summary>
                    {originals.raw
                      .filter((x) => x[0] === i)
                      .map((x, j) => (
                        <p key={j}>
                          {/[一-鿿]/.test(x[2]) && <Listen w={{ zh: x[2] }} />}
                          <Han text={x[2]} />
                        </p>
                      ))}
                  </details>
                </div>
              ),
          )}
        </details>
      )}
      <Tabs options={types} value={type} change={choose} />
      <Cards
        key={type}
        items={list.filter((w) => w.type === type)}
        name={title(n)}
      />
    </>
  );
}
function ListPage({ page, query }) {
  const { reviews, saved, book, today } = useApp(),
    review = page === "review",
    list = review
      ? reviews
      : page === "saved"
        ? saved
        : rows.filter((w) =>
            [w.zh, w.py, w.vi].some((t) => norm(t).includes(norm(query))),
          );
  const future = Object.values(book.cards)
    .filter((x) => x.next > today)
    .sort((a, b) => a.next - b.next);
  return (
    <>
      <h1>
        {review ? "Ôn tập" : page === "saved" ? "Đã lưu" : "Kết quả tìm kiếm"}
      </h1>
      {list.length ? (
        <Cards items={list} name={review ? "Ôn tập" : "Luyện thẻ"} />
      ) : (
        <p className="tip">
          {review
            ? "Không còn thẻ đến hạn hôm nay. Mỗi lượt học hoàn tất sẽ tạo lịch ôn."
            : page === "saved"
              ? "Bấm hình dấu trang trên thẻ để lưu từ hoặc câu bạn muốn ôn."
              : "Thử tìm bằng chữ Hán, pinyin không dấu hoặc tiếng Việt."}
        </p>
      )}
      {review && (
        <>
          <h2>Lịch sắp tới</h2>
          <p>
            Ôn sau 1, 3, 7, 14, 30 và 60 ngày. Thẻ trả lời sai sẽ quay lại cuối
            lượt và ngày mai.
          </p>
          {future.map((v) => (
            <div key={v.id} className="upcoming">
              <small>{dateText(v.next)}</small>
              <Han w={rows[v.id]} />
              {rows[v.id].vi}
            </div>
          ))}
        </>
      )}
    </>
  );
}
function Cards({ items, name }) {
  const { start, book, today } = useApp(),
    [limit, more] = useState(50),
    [py, setPy] = useState(true),
    [vi, setVi] = useState(true);
  const rank = (w) => {
    const c = book.cards[key(w)];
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
        <button className="primary" onClick={() => start(list, name)}>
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
        <small>{items.length} mục</small>
      </div>
      <div className="cards">
        {items.slice(0, limit).map((w) => (
          <section key={w.id} className="panel padded">
            <div className="heading">
              <small>
                {label(w.unit)} · {w.type}
                {recordingFor(w.zh, w.pins[0]) ? " · Thu sẵn" : ""}{" "}
                {w.source.includes("slide") &&
                  " · " + w.source.split(" · ").slice(1).join(" · ")}
              </small>
              <Star w={w} />
            </div>
            <div className="word">
              <Han w={w} />
              <Listen w={w} />
            </div>
            {py && <b>{w.py}</b>}
            {vi && <p>{w.vi}</p>}
          </section>
        ))}
      </div>
      {limit < items.length && (
        <button className="ghost" onClick={() => more(limit + 30)}>
          Xem thêm
        </button>
      )}
    </>
  );
}
function Practice() {
  const { book, set, play, go, today, silence } = useApp(),
    r = book.round,
    [[id, k]] = r.queue,
    w = rows[id],
    listen = k === "listen",
    learn = k === "learn",
    info = notes[w.unit];
  const [reveal, show] = useState(learn),
    [picked, pick] = useState(null);
  const choices = useMemo(() => {
    const p = unique([
      ...shuffle(r.ids.map((i) => rows[i])),
      ...shuffle(words(w.unit).filter((x) => x.type === w.type)),
      ...shuffle(core),
    ]).filter((x) => key(x) !== key(w) && norm(x.py) !== norm(w.py));
    return shuffle([w, ...p.slice(0, 3)]);
  }, [id]);
  const example =
    ["Ảnh", "Từ mới", "Mở rộng"].includes(w.type) &&
    rows
      .filter(
        (x) =>
          ["Ví dụ", "Hội thoại"].includes(x.type) &&
          x.zh.includes(w.zh) &&
          key(x) !== key(w),
      )
      .sort((a, b) => Number(b.unit === w.unit) - Number(a.unit === w.unit))[0];
  useEffect(() => {
    if (
      (learn || listen) &&
      (book.voice !== "local" || recordingFor(w.zh, w.pins[0]))
    )
      play(w.zh, w.pins, w.type);
    return silence;
  }, []);
  function next(ok) {
    const b = step(book, rows, ok, today);
    set(b);
    if (!b.round) go("summary");
    window.scrollTo(0, 0);
  }
  return (
    <div className="practice">
      <div className="heading">
        <button className="back" onClick={() => go("home")}>
          <Pause /> Tạm dừng
        </button>
        <small>
          {r.title} · {r.done + 1}/{r.done + r.queue.length}
        </small>
      </div>
      <progress value={r.done + 1} max={r.done + r.queue.length} />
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
              }[k]
            }
          </strong>
          <Star w={w} />
        </div>
        {listen ? (
          <>
            <Listen w={w} text="Nghe lại" />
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
            <div className={"big " + (w.zh.length > 5 ? "long" : "")}>
              <Han w={w} />
            </div>
            <Listen w={w} />
          </>
        )}
        {reveal ? (
          <>
            <h3>{w.py}</h3>
            <h2>{w.vi}</h2>
            {example && !listen && (
              <div className="tip">
                <div className="word">
                  <Han w={example} />
                  <Listen w={example} />
                </div>
                <b>{example.py}</b>
                <p>{example.vi}</p>
              </div>
            )}
            {learn &&
              info &&
              id === r.ids.find((i) => !book.cards[key(rows[i])]) && (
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
function Summary() {
  const { book, go } = useApp(),
    r = book.summary;
  return (
    <section className="panel padded practice">
      <Check />
      <h1>Đã học {r.ids.length} thẻ</h1>
      <p>
        {r.miss.length
          ? r.miss.length + " thẻ cần ôn kỹ hơn vào ngày mai."
          : "Bạn đã nhớ đúng ngay lần đầu."}
      </p>
      {r.ids.map((i) => (
        <div className="upcoming" key={i}>
          <Han w={rows[i]} />
          {rows[i].vi}
          <small>Ôn {dateText(book.cards[key(rows[i])].next)}</small>
        </div>
      ))}
      <div className="actions">
        <button
          className="ghost"
          onClick={() => go("topic", rows[r.ids[0]].unit)}
        >
          Xem cả bài
        </button>
        <button className="primary" onClick={() => go("home")}>
          Về hôm nay
        </button>
      </div>
    </section>
  );
}
function Preferences() {
  const [hasVoice, updateVoice] = useState(() => !!xiaoxiaoVoice());
  useEffect(() => {
    const synth = window.speechSynthesis;
    const refresh = () => updateVoice(!!xiaoxiaoVoice());
    synth?.addEventListener("voiceschanged", refresh);
    refresh();
    return () => synth?.removeEventListener("voiceschanged", refresh);
  }, []);
  const { book, set, play, silence } = useApp(),
    [msg, say] = useState("");
  function save() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify(book)], { type: "application/json" }),
    );
    a.download = "hanzi-tien-do.json";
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
      set(b);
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
                silence();
                set({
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
createRoot(document.getElementById("root")).render(<App />);
