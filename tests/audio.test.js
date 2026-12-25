import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { initial, restore } from "../src/study/scheduler.js";
const { rows } = JSON.parse(readFileSync("src/data/course.json"));
test("âm riêng của 你 phát đúng một tệp và không dùng bản Youdao bị dư tiếng", async () => {
  const { speak, stop } = await import("../src/audio/player.js");
  const calls = [];
  globalThis.window = {};
  globalThis.Audio = class {
    play() {
      calls.push(this.src);
      return Promise.resolve();
    }
    pause() {}
    removeAttribute() {}
    load() {}
  };
  try {
    speak("你", null, { voice: "baidu", rate: 1 }, () => {});
    assert.equal(calls.length, 1);
    assert.match(calls[0], /\/ni3\.mp3$/);
    speak("你好", "ni3", { voice: "baidu", rate: 1 }, () => {});
    assert.match(calls[1], /audio\/w-\d+\.mp3$/);
    speak("吧", "", initial, () => {});
    assert.equal(calls[2], "./audio/ba5.mp3?v=tan");
    const sources = JSON.parse(readFileSync("public/audio/sources.json"));
    assert.deepEqual(sources.ba5, ["tan", "ba5_吧.flac"]);
    assert.ok(readFileSync("public/audio/ba5.mp3").length < 20000);
  } finally {
    stop();
    delete globalThis.window;
    delete globalThis.Audio;
  }
});

test("từng chữ có tệp thật, không ghép từ khi thiếu câu", async () => {
  const { recordingFor } = await import("../src/audio/catalog.js");
  const files = JSON.parse(readFileSync("public/audio/sources.json"));
  const chars = new Set(rows.flatMap((w) => w.zh.match(/[一-鿿]/g) || []));
  for (const c of chars) assert.ok(files[recordingFor(c)], c);
  for (const f of Object.keys(files))
    assert.ok(readFileSync("public/audio/" + f + ".mp3").length > 400);
  assert.ok(recordingFor("你叫什么名字？"));
  assert.equal(recordingFor("例句不存在。"), undefined);
});

test("Tự động chọn Xiaoxiao cho câu, bản thu cho từ và chuyển nguồn khi lỗi", async () => {
  const { isSentence } = await import("../src/audio/catalog.js");
  const { speak, stop } = await import("../src/audio/player.js");
  const { default: clips } = await import("../src/data/xiaoxiao.json", {
    with: { type: "json" },
  });
  assert.equal(restore({ ...initial, voice: "baidu" }, rows).voice, "auto");
  assert.ok(
    rows
      .filter((w) => w.type === "Hội thoại")
      .every((w) => isSentence(w.zh, w.type)),
  );
  const calls = [];
  const voice = { name: "Microsoft Xiaoxiao Online (Natural)", lang: "zh-CN" };
  globalThis.SpeechSynthesisUtterance = class {
    constructor(text) {
      this.text = text;
    }
  };
  globalThis.window = {
    speechSynthesis: {
      getVoices: () => [voice],
      cancel() {},
      speak(a) {
        calls.push(a);
      },
    },
  };
  globalThis.Audio = class {
    play() {
      calls.push(this);
      return Promise.resolve();
    }
    pause() {}
    load() {}
    removeAttribute() {}
  };
  try {
    speak("你好", null, initial, () => {}, "Từ mới");
    assert.match(calls.at(-1).src, /audio\/w-/);
    const phrase = "今天学习汉语了吗？！";
    speak(phrase, null, initial, () => {}, "Hội thoại");
    assert.equal(calls.at(-1).voice, voice);
    const old = calls.at(-1);
    speak("你", "ni3", initial, () => {});
    old.onerror();
    assert.match(calls.at(-1).src, /ni3.mp3/);
    clips[phrase] = "sample.mp3";
    speak(phrase, null, initial, () => {});
    assert.match(calls.at(-1).src, /xiaoxiao\/sample.mp3/);
    calls.at(-1).onerror();
    assert.equal(calls.at(-1).voice, voice);
    calls.at(-1).onerror();
    assert.match(calls.at(-1).src, /baidu/);
    calls.at(-1).onerror();
    assert.match(calls.at(-1).src, /youdao/);
    delete clips[phrase];
    window.speechSynthesis = undefined;
    speak(phrase, null, initial, () => {});
    assert.match(calls.at(-1).src, /baidu/);
  } finally {
    stop();
    delete globalThis.window;
    delete globalThis.Audio;
    delete globalThis.SpeechSynthesisUtterance;
  }
});

test("mọi thẻ có đủ âm dự phòng khi không thể đọc liền dòng", async () => {
  const { syllablesFor } = await import("../src/audio/catalog.js");
  const files = JSON.parse(readFileSync("public/audio/sources.json"));
  for (const { zh, pins } of rows) {
    const sequence = syllablesFor(zh, pins);
    assert.ok(sequence.length && sequence.every((id) => files[id]), zh);
  }
  assert.deepEqual(syllablesFor("看下"), ["kan4", "xia4"]);
  assert.deepEqual(syllablesFor("坐下"), ["zuo4", "xia4"]);
  assert.deepEqual(syllablesFor("法国"), ["fa3", "guo2"]);
  assert.deepEqual(syllablesFor("20度"), ["er4", "shi2", "du4"]);
  assert.deepEqual(syllablesFor("睡觉"), ["shui4", "jiao4"]);
});

test("mất cả hai nguồn vẫn nghe hết từng chữ, bấm sang thẻ khác dừng chuỗi cũ", async () => {
  const { speak, stop } = await import("../src/audio/player.js");
  const calls = [];
  globalThis.window = {};
  globalThis.Audio = class {
    play() {
      calls.push(this.src);
      this.onplaying();
      return Promise.resolve();
    }
    pause() {}
    removeAttribute() {}
    load() {}
    constructor() {
      globalThis.currentAudio = this;
    }
  };
  try {
    const status = [];
    speak("看下", ["kan4", "xia4"], initial, (s) => status.push(s));
    currentAudio.onerror();
    currentAudio.onerror();
    assert.match(calls.at(-1), /kan4.mp3/);
    currentAudio.onended();
    assert.match(calls.at(-1), /xia4.mp3/);
    currentAudio.onended();
    assert.equal(status.at(-1), "");
    speak("坐下", null, { ...initial, voice: "local" }, () => {});
    const stale = currentAudio.onended;
    speak("吧", null, initial, () => {});
    stale();
    assert.match(calls.at(-1), /ba5.mp3/);
  } finally {
    stop();
    delete globalThis.window;
    delete globalThis.Audio;
    delete globalThis.currentAudio;
  }
});

test("nguồn phát mặc định và chế độ chỉ bản thu cho mọi thẻ", async () => {
  const { playbackPlan } = await import("../src/audio/sources.js");
  for (const { zh, pins, type } of rows) {
    const offline = playbackPlan(zh, pins, "local", type);
    assert.ok(offline.list.length, zh);
    assert.ok(
      offline.list.every((name) => ["Bản thu sẵn", "Từng chữ"].includes(name)),
      zh,
    );
    const { list, sources } = playbackPlan(zh, pins, "auto", type);
    if (type === "Hội thoại") {
      assert.equal(
        list[0],
        sources["Xiaoxiao MP3"] ? "Xiaoxiao MP3" : "Xiaoxiao Neural",
      );
      assert.ok(list.indexOf("Baidu") < list.indexOf("Youdao"));
    }
    if (type === "Từ mới" && sources["Bản thu sẵn"])
      assert.equal(list[0], "Bản thu sẵn");
  }
});
