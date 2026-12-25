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
export const key = (w) => w.zh.replace(/[，。！？!?\s]/g, "");
export const norm = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f\s]/g, "")
    .replaceAll("đ", "d");
export function unique(words) {
  let seen = new Set();
  return words.filter((w) => !seen.has(key(w)) && seen.add(key(w)));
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
export const due = (b, rows, t) =>
  Object.values(b.cards)
    .filter((x) => x.next <= t)
    .sort((a, c) => a.next - c.next || Number(!!c.miss) - Number(!!a.miss))
    .map((x) => rows[x.id]);
export function plan(b, course, rows, t) {
  const review = due(b, rows, t).slice(0, b.size);
  const count = Object.values(b.cards).filter((x) => x.first === t).length;
  const fresh = course.filter((w) => !b.cards[key(w)]);
  return review.concat(
    fresh
      .filter((w) => w.unit === fresh[0].unit)
      .slice(0, Math.max(0, Math.min(b.size - count, b.size - review.length))),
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
export function session(b, words, title, canListen = () => true) {
  const ids = unique(words).map((w) => w.id),
    fresh = words.filter((w) => !b.cards[key(w)]).map((w) => w.id);
  const queue = [
    ...ids.filter((i) => !fresh.includes(i)).map((i) => [i, "review"]),
    ...fresh.map((i) => [i, "learn"]),
    ...shuffle(unique(words).filter(canListen)).map((w) => [w.id, "listen"]),
    ...shuffle(fresh).map((i) => [i, "recall"]),
  ];
  return { ids, title, queue, done: 0, miss: [] };
}
export function step(b, rows, ok, t) {
  const r = b.round,
    [[id, k], ...queue] = r.queue;
  const miss = Array.from(new Set(ok === false ? [...r.miss, id] : r.miss));
  if (!queue.length && k !== "retry")
    queue.push(...miss.map((i) => [i, "retry"]));
  if (queue.length)
    return { ...b, round: { ...r, miss, queue, done: r.done + 1 } };
  const cards = { ...b.cards };
  for (const i of r.ids) {
    const name = key(rows[i]),
      old = cards[name],
      wrong = miss.includes(i);
    const level =
      wrong || !old ? 0 : Math.min(intervals.length - 1, old.level + 1);
    cards[name] =
      old && !wrong && old.next > t
        ? { ...old, last: t }
        : {
            id: i,
            first: old?.first ?? t,
            level,
            last: t,
            next: t + intervals[level],
            miss: wrong,
          };
  }
  return {
    ...b,
    cards,
    round: null,
    summary: { ids: r.ids, miss },
    activity: { ...b.activity, [t]: (b.activity[t] || 0) + r.ids.length },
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
  const r = data.round;
  if (
    r &&
    (!r.ids.every(valid) ||
      !r.queue.length ||
      !r.queue.every(
        ([i, k]) =>
          valid(i) &&
          ["learn", "listen", "review", "retry", "recall"].includes(k),
      ) ||
      !r.miss.every(valid) ||
      typeof r.title !== "string" ||
      !Number.isInteger(r.done))
  )
    throw Error();
  return {
    ...initial,
    cards,
    stars: data.stars.filter(valid),
    size: data.size,
    round: r || null,
    activity: data.activity || {},
    rate: [0.7, 0.85, 1].includes(data.rate) ? data.rate : 1,
    voice: ["auto", "recorded", "youdao", "browser", "local"].includes(
      data.voice,
    )
      ? data.voice
      : "auto",
  };
}
