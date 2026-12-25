import recordings from "./recordings.json" with { type: "json" };
const pins = new Set(recordings.syllables);
export function recordingFor(text, pin) {
  const word = text.replace(/[^一-鿿0-9]/g, "");
  if (word.length === 1) {
    if (word === "你") return "ni3";
    return pins.has(pin) ? pin : recordings.chars[word];
  }
  return recordings.words[word];
}
let token = 0,
  audio,
  timer;
export function stop() {
  token++;
  clearTimeout(timer);
  if (audio) {
    audio.onended = audio.onerror = audio.onplaying = null;
    audio.pause();
    audio.removeAttribute("src");
    audio = null;
  }
  window.speechSynthesis?.cancel();
}
export function speak(text, pin, { rate, voice }, report) {
  stop();
  const ticket = token;
  const word = text.replace(/[^一-鿿0-9]/g, ""),
    e = encodeURIComponent(word);
  if (!word) return;
  if (word === "你") pin = "ni3";
  const local = recordingFor(text, pin);
  const sources = {
    "Bản thu sẵn": local ? "./audio/" + local + ".mp3" : null,
    Baidu:
      "https://fanyi.baidu.com/gettts?lan=zh&text=" + e + "&spd=5&source=web",
    Youdao: "https://dict.youdao.com/dictvoice?audio=" + e + "&le=zh",
    Pinyin:
      "https://cdn.jsdelivr.net/gh/davinfifield/mp3-chinese-pinyin-sound@master/mp3/" +
      pin +
      ".mp3",
  };
  const list =
    voice === "browser"
      ? []
      : voice === "youdao"
        ? ["Youdao", "Baidu"]
        : ["Baidu", "Youdao"];
  // The Youdao clip for standalone 你 contains extra speech.
  if (word === "你" && voice !== "browser")
    list.splice(0, list.length, "Pinyin", "Baidu");
  else if (word.length === 1 && pin && voice !== "browser") list.push("Pinyin");
  list.push("Trình duyệt");
  if (local && voice !== "browser") list.unshift("Bản thu sẵn");
  if (voice === "local")
    list.splice(0, list.length, ...(local ? ["Bản thu sẵn"] : []));

  function next() {
    if (ticket !== token) return;
    clearTimeout(timer);
    const name = list.shift();
    if (!name)
      return report(
        voice === "local"
          ? "Chưa có bản thu riêng. Bấm từng chữ để nghe."
          : "Không phát được. Hãy kiểm tra mạng hoặc giọng zh-CN.",
      );
    let current = true;
    const fail = () => {
      if (!current || ticket !== token) return;
      current = false;
      if (audio) {
        audio.pause();
        audio.removeAttribute("src");
        audio.load();
        audio = null;
      }
      next();
    };
    const start = () => {
      if (ticket === token && current) {
        clearTimeout(timer);
        report("Đang nghe · " + name);
      }
    };
    const end = () => {
      if (ticket === token && current) {
        current = false;
        clearTimeout(timer);
        report("");
      }
    };
    report("Đang tải · " + name);
    timer = setTimeout(fail, 4200);
    if (sources[name]) {
      const a = (audio = new Audio());
      a.onplaying = start;
      a.onended = end;
      a.onerror = fail;
      a.src = sources[name];
      a.defaultPlaybackRate = rate;
      a.playbackRate = rate;
      a.play().catch(fail);
    } else {
      const synth = window.speechSynthesis;
      if (!synth) return fail();
      const a = new SpeechSynthesisUtterance(text);
      a.lang = "zh-CN";
      a.rate = rate;
      const vs = synth
        .getVoices()
        .filter(
          (v) =>
            /^zh[-_](CN|Hans)|^cmn/i.test(v.lang) && !/google/i.test(v.name),
        );
      if (vs.length)
        a.voice = vs.find((v) => /Xiaoxiao|Natural/i.test(v.name)) || vs[0];
      a.onstart = start;
      a.onend = end;
      a.onerror = fail;
      synth.speak(a);
    }
  }
  next();
}
