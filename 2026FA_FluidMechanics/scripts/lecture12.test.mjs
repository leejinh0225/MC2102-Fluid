import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  byId,
  elements,
  hasClass,
  parseHtml,
  textOf,
} from "./lecture_layout.mjs";

const read = (path) =>
  readFileSync(new URL("../" + path, import.meta.url), "utf8");
const transcript = (name) => read("transcripts/lecture12/" + name);
const { root } = parseHtml(read("site/lecture12.html"));
const text = (node) => textOf(node).replace(/\s+/g, " ").trim();

test("Week 12 uses a single recording through the final summary", () => {
  const map = JSON.parse(transcript("slide-map.json"));
  assert.equal(map.part, 2);
  assert.equal(map.slides.length, 19);
  let end = 0;
  for (const [index, row] of map.slides.entries()) {
    assert.equal(row.slide, index + 1);
    assert.equal(row.recording, "part02");
    assert.equal(row.start_seconds, end);
    assert.ok(row.end_seconds > row.start_seconds);
    const section = byId(root, "slide-" + String(index + 1).padStart(2, "0"));
    assert.ok(text(section).includes("Part 2 · " + row.range));
    end = row.end_seconds;
  }
  assert.ok(Math.abs(map.duration_seconds - end) < 1);
});

test("reviewed English segments retain the original clock and agree across formats", () => {
  const { segments, review } = JSON.parse(transcript("lecture.json"));
  const edits = new Map(
    JSON.parse(transcript("corrections.json")).corrections.map((v) => [
      v.index,
      v.text,
    ]),
  );
  assert.equal(segments.length, 128);
  assert.equal(edits.size, review.changed_segment_count);
  assert.equal(review.omitted_segment_count, 0);
  const times = segments.map((v) => [v.source_index, v.start, v.end]);
  assert.equal(
    createHash("sha256").update(JSON.stringify(times)).digest("hex"),
    "2c024e746b20a59e3054ceb6f67b60f88f7269de8a0a0a5e7795151ae199a4ab",
  );
  const srt = transcript("lecture.srt"),
    txt = transcript("lecture.txt");
  for (const v of segments) {
    assert.equal(v.index, v.source_index);
    assert.ok(srt.includes(v.text.trim()) && txt.includes(v.text.trim()));
    if (edits.has(v.index)) {
      assert.equal(v.text, edits.get(v.index));
      assert.equal(v.words, null);
    }
  }
});

test("cylinder discrepancy and square-piling arithmetic stay in their appropriate cards", () => {
  const comparison = text(byId(root, "source-check-10"));
  for (const term of ["0.5", "구(그림 7.14)", "편집자 보강"])
    assert.ok(comparison.includes(term));
  const cylinderStack = elements(byId(root, "slide-10")).find((n) =>
    hasClass(n, "note-stack"),
  );
  const cylinder = text(elements(cylinderStack)[0]);
  assert.match(cylinder, /82°.*CD = 1\.2/);
  assert.match(cylinder, /120°.*CD = 0\.3/);
  const section = byId(root, "slide-15");
  const stack = elements(section).find((n) => hasClass(n, "note-stack"));
  const cards = elements(stack);
  const load = 2.1 * 0.5 * 1.99 * 5 ** 2 * (20 * 0.5);
  const force = cards.findIndex(
    (n) => hasClass(n, "card") && text(n).includes(String(load)),
  );
  const moment = cards.findIndex(
    (n) =>
      hasClass(n, "card") &&
      text(n).includes((load * 10).toLocaleString("en-US")),
  );
  const review = cards.findIndex((n) => n.attrs.id === "source-check-15");
  assert.ok(force >= 0 && moment > force && review > moment);
});
