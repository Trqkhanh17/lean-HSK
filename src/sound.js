import clips from "./xiaoxiao.json" with { type: "json" };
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
export function isSentence(text, type) {
  if (type === "Hội thoại") return true;
  if (type === "Từ mới" || text.replace(/[^一-鿿0-9]/g, "").length < 2)
    return false;
  return type === "Ví dụ" || /[。！？?!]/.test(text);
}
export function xiaoxiaoVoice() {
  return window.speechSynthesis
    ?.getVoices?.()
    .find((v) => /^zh[-_]CN/i.test(v.lang) && /xiaoxiao|晓晓/i.test(v.name));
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
export function speak(text, pin, { rate, voice }, report, type) {
  stop();
  const ticket = token;
  const word = text.replace(/[^一-鿿0-9]/g, ""),
    e = encodeURIComponent(isSentence(text, type) ? text : word);
  if (!word) return;
  if (word === "你") pin = "ni3";
  const sentence = isSentence(text, type);
  const local = recordingFor(text, pin);
  const sources = {
    "Xiaoxiao MP3": clips[text] ? "./audio/xiaoxiao/" + clips[text] : null,
    "Bản thu sẵn": local
      ? "./audio/" + local + ".mp3" + (local === "ba5" ? "?v=tan" : "")
      : null,
    Baidu:
      "https://fanyi.baidu.com/gettts?lan=zh&text=" + e + "&spd=5&source=web",
    Youdao: "https://dict.youdao.com/dictvoice?audio=" + e + "&le=zh",
    Pinyin:
      "https://cdn.jsdelivr.net/gh/davinfifield/mp3-chinese-pinyin-sound@master/mp3/" +
      pin +
      ".mp3",
  };
  const list = voice === "youdao" ? ["Youdao", "Baidu"] : ["Baidu", "Youdao"];
  if (word === "你") list.splice(0, list.length, "Pinyin", "Baidu");
  if (local) list.unshift("Bản thu sẵn");
  if (voice === "local")
    list.splice(0, list.length, ...(local ? ["Bản thu sẵn"] : []));
  else if (voice === "browser") list.splice(0, list.length, "Trình duyệt");
  else if (voice === "auto" && sentence) {
    list.splice(
      0,
      list.length,
      ...(clips[text] ? ["Xiaoxiao MP3"] : []),
      "Xiaoxiao Neural",
      "Baidu",
      "Youdao",
    );
  }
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
    let current = true,
      utterance;
    const fail = () => {
      if (!current || ticket !== token) return;
      current = false;
      if (utterance) window.speechSynthesis.cancel();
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
      const attempt = () => {
        if (!current || ticket !== token || utterance) return;
        const exact = xiaoxiaoVoice();
        const selected =
          name === "Xiaoxiao Neural"
            ? exact
            : exact ||
              synth.getVoices().find((v) => /^zh[-_]CN|^cmn/i.test(v.lang));
        if (!selected) {
          if (!synth.getVoices().length && Date.now() - began < 900)
            return setTimeout(attempt, 100);
          return fail();
        }
        try {
          const a = (utterance = new SpeechSynthesisUtterance(text));
          a.lang = "zh-CN";
          a.voice = selected;
          a.rate = rate;
          a.onstart = start;
          a.onend = end;
          a.onerror = fail;
          synth.speak(a);
        } catch {
          fail();
        }
      };
      const began = Date.now();
      attempt();
    }
  }
  next();
}
