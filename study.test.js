import { test } from "node:test";
import assert from "node:assert/strict";
import {
  initial,
  restore,
  session,
  step,
  plan,
  key,
  unique,
} from "./src/study.js";
import { readFileSync } from "node:fs";
const { rows } = JSON.parse(readFileSync("src/course.json"));
const core = rows.filter((w) => w.type === "Từ mới");
test("đủ bộ thẻ và mã giữ nguyên thứ tự", () => {
  assert.equal(core.length, 130);
  assert.equal(rows.filter((w) => w.unit === 118).length, 38);
  assert.equal(rows.length, 1296);
  rows.forEach((r, i) =>
    assert.ok(r.id === i && r.zh && (r.py || r.type === "Ảnh") && r.vi),
  );
});
test("ưu tiên ôn thẻ sai và không tăng bậc khi ôn sớm", () => {
  let b = { ...initial, round: session(initial, core.slice(0, 2), "Bài 1") };
  const wrong = core[1];
  while (b.round) {
    let [i, k] = b.round.queue[0];
    b = step(b, rows, k !== "listen" || i !== wrong.id, 100);
  }
  assert.equal(b.cards[key(wrong)].next, 101);
  assert.equal(plan(b, core, rows, 101)[0].id, wrong.id);
  const practice = (t) => {
    b.round = session(b, [wrong], "Ôn");
    while (b.round) b = step(b, rows, true, t);
  };
  practice(100);
  assert.equal(b.cards[key(wrong)].level, 0);
  practice(101);
  assert.equal(b.cards[key(wrong)].next, 104);
});
test("chuyển lượt học dở, dấu sao và thẻ trùng", () => {
  const b = {
    ...initial,
    stars: [1, 2],
    round: session(initial, core.slice(0, 5), "Bài 1"),
  };
  const next = step(b, rows, true, 101);
  assert.deepEqual(restore(JSON.parse(JSON.stringify(next)), rows), next);
  assert.equal(unique([core[0], core[0]]).length, 1);
  assert.throws(() => restore({}, rows));
});

test("giữ cách ghi của laoshi trên thẻ học", () => {
  for (const [n, zh, py] of [
    [11, "钉贴", "dīng tiē"],
    [19, "一件牛仔裤", "Yī jiàn niúzǎikù"],
    [19, "豆浆奶", "Dòujiāng nǎi"],
    [19, "因为让我很有维他命", "Yīnwèi ràng wǒ hěn yǒu wéitāmìng"],
    [16, "点号", "dian3 hao4"],
  ]) {
    assert.equal(
      rows.find((w) => w.unit === 99 + n && w.type === "Ảnh" && w.zh === zh)
        ?.py,
      py,
    );
  }
  assert.ok(
    rows.some(
      (w) => w.type === "Hội thoại" && w.zh === "桌子上有一个电脑和一本书。",
    ),
  );
});
test("âm riêng của 你 phát đúng một tệp và không dùng bản Youdao bị dư tiếng", async () => {
  const { speak, stop } = await import("./src/sound.js");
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
  const { recordingFor } = await import("./src/sound.js");
  const files = JSON.parse(readFileSync("public/audio/sources.json"));
  const chars = new Set(rows.flatMap((w) => w.zh.match(/[一-鿿]/g) || []));
  for (const c of chars) assert.ok(files[recordingFor(c)], c);
  for (const f of Object.keys(files))
    assert.ok(readFileSync("public/audio/" + f + ".mp3").length > 400);
  assert.ok(recordingFor("你叫什么名字？"));
  assert.equal(recordingFor("例句不存在。"), undefined);
});

test("Tự động chọn Xiaoxiao cho câu, bản thu cho từ và chuyển nguồn khi lỗi", async () => {
  const { speak, stop, isSentence } = await import("./src/sound.js");
  const { default: clips } = await import("./src/xiaoxiao.json", {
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
  const { syllablesFor } = await import("./src/sound.js");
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
  const { speak, stop } = await import("./src/sound.js");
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
