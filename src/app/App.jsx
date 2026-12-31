import { useProgress } from "./useProgress.js";
import { useState, useEffect } from "react";
import { day, due, plan, session, unique } from "../study/scheduler.js";
import { speak, stop } from "../audio/player.js";
import { rows, course } from "../data/course.js";
import { recordingFor } from "../audio/catalog.js";
import { Sidebar } from "./Sidebar.jsx";
import { Header } from "./Header.jsx";
import { X } from "lucide-react";
import { useApp, AppContext } from "./context.js";
import { Home } from "../pages/Home.jsx";
import { LibraryPage } from "../pages/LibraryPage.jsx";
import { Topic } from "../pages/Topic.jsx";
import { Preferences } from "../pages/Preferences.jsx";
import { Practice } from "../pages/Practice.jsx";
import { Summary } from "../pages/Summary.jsx";
import { ListPage } from "../pages/ListPage.jsx";

export function App() {
  const { book, setBook, warn } = useProgress();
  const [page, setPage] = useState(
    /^#tv\d+$/.test(location.hash) ? "topic" : "home",
  );
  const [unit, setUnit] = useState(() => /^#tv\d+$/.test(location.hash) ? 99 + Number(location.hash.slice(3)) : 119);
  const [query, search] = useState("");
  const [audio, report] = useState("");
  const [today, setDay] = useState(day);
  const [filter, setFilter] = useState("Bài học");

  useEffect(() => {
    function route() {
      const match = /^#tv(\d+)$/.exec(location.hash);
      if (match && Number(match[1]) >= 1 && Number(match[1]) <= 20) navigate("topic", 99 + Number(match[1]));
    }
    window.addEventListener("hashchange", route);
    let id = setInterval(() => setDay(day()), 30000);
    return () => {
      clearInterval(id);
      window.removeEventListener("hashchange", route);
    };
  }, []);
  const play = (text, readings, type) =>
    speak(text, readings, book, report, type);

  function stopAudio() {
    stop();
    report("");
  }

  function navigate(destination, unitId) {
    stopAudio();
    setDay(day());
    if (unitId != null) setUnit(unitId);
    if (destination !== "search") search("");
    setPage(destination);
    window.scrollTo(0, 0);
  }
  const reviews = due(book, rows, today);
  const saved = book.stars.map((i) => rows[i]);
  const daily = plan(book, course, rows, today);

  function startSession(list, name) {
    if (
      book.round &&
      list &&
      !confirm(
        "Bạn đang học dở một lượt. Bắt đầu lượt khác sẽ bỏ phần chưa hoàn thành. Tiếp tục?",
      )
    )
      return;
    if (list?.length)
      setBook({
        ...book,
        round: session(
          book,
          unique(list).slice(0, book.size),
          name,
          (card) =>
            book.voice !== "local" || !!recordingFor(card.zh, card.pins[0]),
        ),
      });
    if (book.round || list?.length) navigate("session");
  }
  return (
    <AppContext.Provider
      value={{
        book,
        setBook,
        navigate,
        play,
        stopAudio,
        today,
        unit,
        startSession,
        daily,
        reviews,
        saved,
        filter,
        setFilter,
      }}
    >
      <Sidebar page={page} />
      <main>
        <Header query={query} search={search} />
        {warn && <p>{warn}</p>}
        <CurrentPage page={page} query={query} />
      </main>
      {audio && (
        <button className="toast" onClick={stopAudio}>
          <X />
          {audio}
        </button>
      )}
    </AppContext.Provider>
  );
}

function CurrentPage({ page, query }) {
  const { book, unit } = useApp();
  switch (page) {
    case "home":
      return <Home />;
    case "library":
      return <LibraryPage />;
    case "topic":
      return <Topic key={unit} />;
    case "settings":
      return <Preferences />;
    case "session":
      if (book.round) return <Practice key={book.round.done} />;
      break;
    case "summary":
      return <Summary />;
  }
  return <ListPage key={page + query} page={page} query={query} />;
}
