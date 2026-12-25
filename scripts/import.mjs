import fs from "node:fs";
import path from "node:path";
const root = process.argv[2],
  html = fs.readFileSync(path.join(root, "Hoc-HSK.html"), "utf8");
const [notes, rows, raw, files, ids] = JSON.parse(
  html.split("I]=")[1].split(",$=x")[0],
);
const images = html.split("const names='")[1].split("'.split")[0].split("|");
const sounds = JSON.parse(
  html.split("const syllables=")[1].split(",provider=")[0],
);
const replace = {
  "tên riêng": [
    ["李明", "lǐ míng", "Lý Minh"],
    ["王月", "wáng yuè", "Vương Nguyệt"],
    ["张华", "zhāng huá", "Trương Hoa"],
    ["李南", "lǐ nán", "Lý Nam"],
  ],
};
const clean = rows.map((r, id) => {
  let [unit, type, zh, py, vi, source, pins] = r;
  if (vi === "tên riêng") {
    [zh, py, vi] = replace["tên riêng"].shift();
    pins = [];
  }
  if (unit === 115 && zh.includes("是不是")) {
    zh = "你是不是李明？";
    py = "nǐ shì bu shì lǐ míng";
    vi = "Bạn có phải Lý Minh không?";
    pins = [];
  }
  if (unit === 115 && zh.includes("在不在家")) {
    zh = "王月在不在家？";
    py = "wáng yuè zài bu zài jiā";
    vi = "Vương Nguyệt có nhà không?";
    pins = [];
  }
  return {
    id,
    unit,
    type,
    zh,
    py: py.replace(/\s+([。？！？，!?,])/g, "$1"),
    vi,
    source,
    pins,
  };
});
fs.writeFileSync(
  "src/course.json",
  JSON.stringify({ notes, images, sounds, rows: clean }),
);
fs.mkdirSync(".local", { recursive: true });
files.forEach((file, i) => {
  if (path.basename(file) !== file) throw Error("Bad path");
  fs.copyFileSync(path.join(root, file), ".local/" + i);
});
fs.writeFileSync(
  ".local/sources.json",
  JSON.stringify({
    raw,
    files,
    ids,
    originals: rows.map((r, i) => (clean[i].zh === r[2] ? null : r)),
  }),
);
