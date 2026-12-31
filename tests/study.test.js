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
} from "../src/study/scheduler.js";
import { readFileSync } from "node:fs";
const { rows } = JSON.parse(readFileSync("src/data/course.json"));
const core = rows.filter((w) => w.type === "Từ mới");
test("đủ bộ thẻ và mã giữ nguyên thứ tự", () => {
  assert.equal(core.length, 130);
  assert.equal(rows.filter((w) => w.unit === 118).length, 54);
  assert.equal(rows.length, 1821);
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

test("đủ thẻ gốc của từng ảnh và toàn bộ thẻ bổ sung trong lộ trình", async () => {
  const { course, cardsForUnit, photoUnits } =
    await import("../src/data/course.js");
  const originalCounts = [
    6, 24, 5, 3, 26, 9, 9, 9, 30, 14, 12, 16, 16, 28, 42, 21, 24, 12, 33, 16,
  ];
  assert.deepEqual(
    photoUnits.map(
      (n) =>
        cardsForUnit(n).filter((w) => ["Ảnh", "Ví dụ ẩn danh"].includes(w.type))
          .length,
    ),
    originalCounts,
  );
  const keys = new Set(course.map(key));
  assert.equal(keys.size, course.length);
  for (const w of rows.filter((w) => !["Hội thoại", "Ví dụ"].includes(w.type)))
    assert.ok(keys.has(key(w)), w.zh);
  for (const [n, words] of [
    [1, "烤鸭 火锅 毛笔 耳机"],
    [2, "打开书 请大声读 再读一遍 一起读 有问题吗？"],
    [7, "一月 二月 三月 四月 五月 六月 七月 八月 九月 十月 十一月 十二月"],
    [112, "天天锻炼有精神 锻炼 精神"],
    [118, "因为 让 维他命 因为让我很有维他命"],
  ]) {
    const terms = new Set(cardsForUnit(n).map((w) => w.zh));
    for (const term of words.split(" ")) assert.ok(terms.has(term), term);
  }
});
