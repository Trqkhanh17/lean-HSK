import { playbackPlan } from "./sources.js";
import { fileUrl } from "./catalog.js";

export function xiaoxiaoVoice() {
  return window.speechSynthesis
    ?.getVoices?.()
    .find((v) => /^zh[-_]CN/i.test(v.lang) && /xiaoxiao|晓晓/i.test(v.name));
}
// Bỏ qua sự kiện đến muộn từ lần phát trước khi người học chuyển thẻ.
let token = 0;
let audio;
let timer;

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
  const plan = playbackPlan(text, pin, voice, type);
  if (!plan) return;
  const { sources, list, sequence } = plan;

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
    let utterance;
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
    if (name === "Từng chữ") {
      const a = (audio = new Audio());
      let index = 0;
      a.onerror = fail;
      a.onplaying = start;
      const advance = () => {
        if (ticket !== token || !current) return;
        if (index === sequence.length) return end();
        clearTimeout(timer);
        timer = setTimeout(fail, 4200);
        a.src = fileUrl(sequence[index++]);
        a.defaultPlaybackRate = a.playbackRate = rate;
        a.play().catch(fail);
      };
      a.onended = advance;
      advance();
    } else if (sources[name]) {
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
            : (voice === "browser" && exact) ||
              synth
                .getVoices()
                .find(
                  (v) =>
                    /^(zh[-_]CN|cmn)/i.test(v.lang) &&
                    (voice === "browser" ||
                      (v !== exact && !/google/i.test(v.name))),
                );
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
