import fs from "node:fs";
import path from "node:path";

// Attach local originals only. The legacy HTML contains paraphrases and
// generated pinyin; never overwrite the reviewed course with those values.
const root = process.argv[2];
const html = fs.readFileSync(path.join(root, "Hoc-HSK.html"), "utf8");
const [, legacy, raw, files, ids] = JSON.parse(
  html.split("I]=")[1].split(",$=x")[0],
);
const { rows } = JSON.parse(fs.readFileSync("src/data/course.json", "utf8"));
fs.mkdirSync(".local", { recursive: true });
files.forEach((file, i) => {
  if (path.basename(file) !== file || !/[.](jpg|pptx|docx)$/i.test(file))
    throw Error("Tên tệp không hợp lệ");
  fs.copyFileSync(path.join(root, file), ".local/" + i);
});
const namePy = [
  "Ruǎnhuāyīng qióng",
  "Méi huáng rú",
  "Chénguóqìng",
  "Fàn ruǎnguóshèng",
];
const originals = rows.map((w) => {
  if (w.type !== "Ví dụ ẩn danh") return null;
  const r = legacy[w.id];
  if (!r || r[0] !== w.unit) throw Error("Không khớp tệp nguồn");
  if (w.unit === 113) r[3] = namePy.shift();
  if (w.unit === 115 && r[2].includes("是不是")) {
    r[2] = r[2].replace(/^你/, "这儿");
    r[3] = "Zhè'er shì bùshì yīng qióng?";
    r[4] = "Đây có phải Anh Quỳnh không?";
  } else if (w.unit === 115) r[3] = "";
  r[6] = [];
  return r;
});
const localRows = rows.map((w) => {
  const r = originals[w.id];
  return r ? { ...w, zh: r[2], py: r[3], type: r[1] } : w;
});
const sourceText = path.join(root, "hoc/raw.json");
const pages = fs.existsSync(sourceText)
  ? JSON.parse(fs.readFileSync(sourceText, "utf8"))
  : {};
const lines = files.flatMap((file, i) => {
  const n = ids[i];
  if (n >= 100) {
    const text = localRows
      .filter((w) => w.unit === n && w.type === "Ảnh")
      .map((w) => [i, 0, [w.zh, w.py].filter(Boolean).join(" ")]);
    if (n === 102) text.push([i, 0, "LAO3 SHI1"], [i, 0, "CHI4 SHI4"]);
    return text;
  }
  if (!pages[file]) return raw.filter((r) => r[0] === i);
  return pages[file]
    .flatMap((items, j) =>
      items.filter((s) => s.trim()).map((s) => [i, j + 1, s]),
    )
    .concat(raw.filter((r) => r[0] === i && !r[1]));
});
fs.writeFileSync(
  ".local/sources.json",
  JSON.stringify({ raw: lines, files, ids, originals }),
);
