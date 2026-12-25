import {
  readFileSync,
  existsSync,
  writeFileSync,
  mkdirSync,
  renameSync,
} from "node:fs";
import { createHash } from "node:crypto";
import { isSentence } from "../src/audio/catalog.js";
const { rows } = JSON.parse(readFileSync("src/data/course.json"));
const lines = [
  ...new Set([
    ...rows.filter((w) => isSentence(w.zh, w.type)).map((w) => w.zh),
    "你叫什么名字？",
  ]),
];
const dir = "public/audio/xiaoxiao/";
const manifest = "src/data/xiaoxiao.json";
const name = (text) =>
  createHash("sha256").update(text).digest("hex").slice(0, 24) + ".mp3";
const missing = lines.filter((t) => !existsSync(dir + name(t)));
console.log(
  lines.length,
  "câu riêng biệt, còn thiếu",
  missing.length,
  "tệp,",
  missing.join("").length,
  "ký tự văn bản.",
);
if (!process.argv.includes("--generate")) process.exit(0);
const { AZURE_SPEECH_KEY: key, AZURE_SPEECH_REGION: region } = process.env;
if (missing.length && (!key || !/^[a-z]+[0-9]*$/.test(region || "")))
  throw Error("Cần AZURE_SPEECH_KEY và AZURE_SPEECH_REGION");
mkdirSync(dir, { recursive: true });
const index = {};
for (const text of lines) {
  const file = dir + name(text);
  if (!existsSync(file)) {
    const escaped = text
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");
    const res = await fetch(
      "https://" + region + ".tts.speech.microsoft.com/cognitiveservices/v1",
      {
        method: "POST",
        redirect: "error",
        signal: AbortSignal.timeout(30000),
        headers: {
          "Ocp-Apim-Subscription-Key": key,
          "Content-Type": "application/ssml+xml",
          "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3",
          "User-Agent": "lean-hsk",
        },
        body:
          '<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="zh-CN"><voice name="zh-CN-XiaoxiaoNeural">' +
          escaped +
          "</voice></speak>",
      },
    );
    if (!res.ok) throw Error("Azure Speech HTTP " + res.status);
    const buf = Buffer.from(await res.arrayBuffer());
    if (
      buf.length < 300 ||
      !(
        buf.toString("ascii", 0, 3) === "ID3" ||
        (buf[0] === 255 && (buf[1] & 224) === 224)
      )
    )
      throw Error("MP3 không hợp lệ");
    writeFileSync(file + ".part", buf);
    renameSync(file + ".part", file);
    await new Promise((resolve) => setTimeout(resolve, 3100));
  }
  index[text] = name(text);
}
writeFileSync(manifest, JSON.stringify(index, null, 2) + "\n");
