import recordings from "../data/recordings.json" with { type: "json" };
const pins = new Set(recordings.syllables);

export function recordingFor(text, pin) {
  const word = text.replace(/[^一-鿿0-9]/g, "");
  if (word.length === 1) {
    if (word === "你") return "ni3";
    return pins.has(pin) ? pin : recordings.chars[word];
  }
  return recordings.words[word];
}

export function isSentence(text, type) {
  if (type === "Hội thoại") return true;
  if (type === "Từ mới" || text.replace(/[^一-鿿0-9]/g, "").length < 2)
    return false;
  return type === "Ví dụ" || /[。！？?!]/.test(text);
}
export const fileUrl = (id) =>
  "./audio/" + id + ".mp3" + (id === "ba5" ? "?v=tan" : "");
const digits = "零一二三四五六七八九";

function readNumber(n) {
  if (n.length >= 4 || n.startsWith("0"))
    return [...n]
      .map((x) => (n.length >= 7 && x === "1" ? "幺" : digits[x]))
      .join("");
  if (n.length === 3)
    return (
      digits[n[0]] +
      "百" +
      (n.endsWith("00")
        ? ""
        : n[1] === "0"
          ? "零" + digits[n[2]]
          : readNumber(n.slice(1)))
    );
  if (n.length === 2)
    return (
      (n[0] === "1" ? "" : digits[n[0]]) +
      "十" +
      (n[1] === "0" ? "" : digits[n[1]])
    );
  return digits[n];
}

export function syllablesFor(text, readings = []) {
  let index = 0;
  const seq = [];
  for (const part of text.match(/[一-鿿]|[0-9]+|=/g) || []) {
    if (part === "=" || /[0-9]/.test(part)) {
      for (const c of part === "=" ? "等于" : readNumber(part))
        seq.push(recordingFor(c));
      continue;
    }
    const before = seq.at(-1);
    const hint =
      part === "觉" && ["shui4", "lan3"].includes(before)
        ? "jiao4"
        : part === "行" && ["yin2", "er4"].includes(before)
          ? "hang2"
          : undefined;
    seq.push(recordingFor(part, readings[index++] || hint));
  }
  return seq;
}
