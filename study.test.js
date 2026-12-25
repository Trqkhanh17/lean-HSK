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
  assert.equal(rows.filter((w) => w.unit === 118).length, 37);
  assert.equal(rows.length, 1289);
  rows.forEach((r, i) => assert.ok(r.id === i && r.zh && r.py && r.vi));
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
