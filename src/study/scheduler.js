export const intervals = [1, 3, 7, 14, 30, 60];

export function day(date = new Date()) {
  return (
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000
  );
}
export const dateText = (d) =>
  new Date(d * 86400000).toLocaleDateString("vi-VN", {
    day: "numeric",
    month: "numeric",
    timeZone: "UTC",
  });
export const key = (card) => card.zh.replace(/[，。！？!?\s]/g, "");
export const norm = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f\s]/g, "")
    .replaceAll("đ", "d");

export function unique(words) {
  let seen = new Set();
  return words.filter((card) => !seen.has(key(card)) && seen.add(key(card)));
}
export const initial = {
  cards: {},
  stars: [],
  activity: {},
  size: 5,
  rate: 1,
  voice: "auto",
  round: null,
};
export const due = (book, rows, today) =>
  Object.values(book.cards)
    .filter((x) => x.next <= today)
    .sort((a, c) => a.next - c.next || Number(!!c.miss) - Number(!!a.miss))
    .map((x) => rows[x.id]);

export function plan(book, course, rows, today) {
  const review = due(book, rows, today).slice(0, book.size);
  const count = Object.values(book.cards).filter(
    (x) => x.first === today,
  ).length;
  const fresh = course.filter((card) => !book.cards[key(card)]);
  return review.concat(
    fresh
      .filter((card) => card.unit === fresh[0].unit)
      .slice(
        0,
        Math.max(0, Math.min(book.size - count, book.size - review.length)),
      ),
  );
}

export function shuffle(a) {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function session(book, words, title, canListen = () => true) {
  const ids = unique(words).map((card) => card.id);
  const fresh = words
    .filter((card) => !book.cards[key(card)])
    .map((card) => card.id);
  const queue = [
    ...ids.filter((i) => !fresh.includes(i)).map((i) => [i, "review"]),
    ...fresh.map((i) => [i, "learn"]),
    ...shuffle(unique(words).filter(canListen)).map((card) => [
      card.id,
      "listen",
    ]),
    ...shuffle(fresh).map((i) => [i, "recall"]),
  ];
  return { ids, title, queue, done: 0, miss: [] };
}
// Chỉ cập nhật lịch ôn khi đã làm xong cả các thẻ cần thử lại.

export function step(book, rows, ok, today) {
  const round = book.round;
  const [[id, stage], ...queue] = round.queue;
  const miss = Array.from(
    new Set(ok === false ? [...round.miss, id] : round.miss),
  );
  if (!queue.length && stage !== "retry")
    queue.push(...miss.map((i) => [i, "retry"]));
  if (queue.length)
    return { ...book, round: { ...round, miss, queue, done: round.done + 1 } };
  const cards = { ...book.cards };
  for (const i of round.ids) {
    const name = key(rows[i]);
    const old = cards[name];
    const wrong = miss.includes(i);
    const level =
      wrong || !old ? 0 : Math.min(intervals.length - 1, old.level + 1);
    cards[name] =
      old && !wrong && old.next > today
        ? { ...old, last: today }
        : {
            id: i,
            first: old?.first ?? today,
            level,
            last: today,
            next: today + intervals[level],
            miss: wrong,
          };
  }
  return {
    ...book,
    cards,
    round: null,
    summary: { ids: round.ids, miss },
    activity: {
      ...book.activity,
      [today]: (book.activity[today] || 0) + round.ids.length,
    },
  };
}

export function restore(data, rows) {
  if (
    !data ||
    !data.cards ||
    !Array.isArray(data.stars) ||
    ![3, 5, 10].includes(data.size)
  )
    throw Error("Dữ liệu không đúng định dạng");
  const valid = (i) => Number.isInteger(i) && !!rows[i];
  const cards = {};
  for (const v of Object.values(data.cards)) {
    if (
      !valid(v.id) ||
      ![v.next, v.level, v.first, v.last].every(Number.isInteger)
    )
      throw Error();
    cards[key(rows[v.id])] = v;
  }
  const round = data.round;
  if (
    round &&
    (!round.ids.every(valid) ||
      !round.queue.length ||
      !round.queue.every(
        ([i, stage]) =>
          valid(i) &&
          ["learn", "listen", "review", "retry", "recall"].includes(stage),
      ) ||
      !round.miss.every(valid) ||
      typeof round.title !== "string" ||
      !Number.isInteger(round.done))
  )
    throw Error();
  return {
    ...initial,
    cards,
    stars: data.stars.filter(valid),
    size: data.size,
    round: round || null,
    activity: data.activity || {},
    rate: [0.7, 0.85, 1].includes(data.rate) ? data.rate : 1,
    voice: ["auto", "recorded", "youdao", "browser", "local"].includes(
      data.voice,
    )
      ? data.voice
      : "auto",
  };
}
