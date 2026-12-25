import { isSentence, recordingFor, fileUrl, syllablesFor } from "./catalog.js";

import clips from "../data/xiaoxiao.json" with { type: "json" };
// Thứ tự phát được quyết định riêng, không phụ thuộc vào API âm thanh của trình duyệt.

export function playbackPlan(text, pin, voice, type) {
  const sentence = isSentence(text, type);
  const word = text.replace(/[^一-鿿0-9]/g, "");
  const encodedText = encodeURIComponent(sentence ? text : word);
  if (!word) return null;
  if (word === "你") pin = "ni3";

  const readings = Array.isArray(pin) ? pin : [pin];
  const local = recordingFor(text, readings[0]);
  const sources = {
    "Xiaoxiao MP3": clips[text] ? "./audio/xiaoxiao/" + clips[text] : null,
    "Bản thu sẵn": local ? fileUrl(local) : null,
    Baidu:
      "https://fanyi.baidu.com/gettts?lan=zh&text=" +
      encodedText +
      "&spd=5&source=web",
    Youdao: "https://dict.youdao.com/dictvoice?audio=" + encodedText + "&le=zh",
    Pinyin:
      "https://cdn.jsdelivr.net/gh/davinfifield/mp3-chinese-pinyin-sound@master/mp3/" +
      pin +
      ".mp3",
  };
  const list = [];
  if (voice === "local") {
    if (local) list.push("Bản thu sẵn");
  } else if (voice === "browser") {
    list.push("Trình duyệt");
    if (local) list.push("Bản thu sẵn");
  } else if (voice === "auto" && sentence) {
    if (clips[text]) list.push("Xiaoxiao MP3");
    list.push("Xiaoxiao Neural", "Baidu", "Youdao");
    if (local) list.push("Bản thu sẵn");
    list.push("Trình duyệt");
  } else {
    if (local) list.push("Bản thu sẵn");
    // Bản Youdao của riêng 你 bị dư tiếng.
    if (word === "你") list.push("Pinyin", "Baidu");
    else if (voice === "youdao") list.push("Youdao", "Baidu");
    else list.push("Baidu", "Youdao");
    list.push("Trình duyệt");
  }
  const sequence = syllablesFor(text, readings);
  if (sequence.length > 1 && sequence.every(Boolean)) list.push("Từng chữ");

  return { sources, list, sequence };
}
