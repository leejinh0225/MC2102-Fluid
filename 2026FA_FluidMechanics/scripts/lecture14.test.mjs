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
const transcript = (name) => read("transcripts/lecture14/" + name);
const { root } = parseHtml(read("site/lecture14.html"));
const text = (node) => textOf(node).replace(/\s+/g, " ").trim();

test("Week 14 keeps the short contents divider and distinguishes the displayed closing slide", () => {
  const map = JSON.parse(transcript("slide-map.json"));
  assert.equal(map.chapter, 8);
  assert.equal(map.slides.length, 33);
  let end = 0;
  for (const [i, row] of map.slides.entries()) {
    assert.equal(row.slide, i + 1);
    assert.equal(row.recording, "week14");
    assert.equal(row.start_seconds, end);
    assert.ok(row.end_seconds > end);
    const section = byId(root, "slide-" + String(i + 1).padStart(2, "0"));
    assert.ok(
      text(section).includes(
        (i === 32 ? "종료 화면 · " : "강의 · ") + row.range,
      ),
    );
    end = row.end_seconds;
  }
  assert.deepEqual(
    [map.slides[10].start_seconds, map.slides[10].end_seconds],
    [1418, 1423],
  );
  assert.equal(map.slides.at(-1).evidence, "closing_screen");
  assert.ok(Math.abs(map.duration_seconds - end) < 1);
});

test("Week 14 transcript preserves source timing and all reviewed text", () => {
  const { segments, review } = JSON.parse(transcript("lecture.json"));
  const edits = new Map(
    JSON.parse(transcript("corrections.json")).corrections.map((v) => [
      v.index,
      v.text,
    ]),
  );
  assert.equal(segments.length, 160);
  assert.equal(review.changed_segment_count, edits.size);
  assert.equal(review.omitted_segment_count, 0);
  const times = segments.map((s) => [s.source_index, s.start, s.end]);
  assert.equal(
    createHash("sha256").update(JSON.stringify(times)).digest("hex"),
    "ff59031f1111222281f6a32b35a8253be0f3a8a0bf1a078afb31d725f244d4f2",
  );
  const txt = transcript("lecture.txt"),
    srt = transcript("lecture.srt");
  for (const segment of segments) {
    assert.equal(segment.index, segment.source_index);
    assert.ok(
      txt.includes(segment.text.trim()) && srt.includes(segment.text.trim()),
    );
    if (edits.has(segment.index)) {
      assert.equal(segment.text, edits.get(segment.index));
      assert.equal(segment.words, null);
    }
  }
});

test("the stream-function sign and circulation examples match the stated conventions", () => {
  const stack = elements(byId(root, "slide-06")).find((n) =>
    hasClass(n, "note-stack"),
  );
  const cards = elements(stack);
  assert.ok(
    hasClass(cards[0], "card") && text(cards[0]).includes("v = −∂ψ/∂x"),
  );
  assert.equal(cards[1].attrs.id, "source-check-06");
  assert.ok(text(cards[1]).includes("필기") || text(cards[1]).includes("화면"));
  const beta = 1;
  let low = 0,
    high = Math.PI;
  for (let i = 0; i < 60; i++) {
    const h = (low + high) / 2;
    if (h * Math.tan(h / (2 * beta)) < 1) low = h;
    else high = h;
  }
  const shoulderSpeed = 1 + (2 * beta) / (1 + high ** 2);
  assert.ok(text(byId(root, "slide-25")).includes(shoulderSpeed.toFixed(2)));
  const outerStagnation = (3 + Math.sqrt(5)) / 2;
  assert.ok(text(byId(root, "slide-28")).includes(outerStagnation.toFixed(2)));
  // Integrate -p n_y ds on a unit cylinder with U = rho = K = 1.
  const steps = 720,
    dTheta = (2 * Math.PI) / steps;
  let force = 0;
  for (let i = 0; i < steps; i++) {
    const theta = (i + 0.5) * dTheta;
    const speed = 1 - 2 * Math.sin(theta),
      pressure = (1 - speed ** 2) / 2;
    force -= pressure * Math.sin(theta) * dTheta;
  }
  assert.ok(Math.abs(force + 2 * Math.PI) < 1e-10);
  assert.ok(text(byId(root, "slide-30")).includes("L′ = −ρU∞Γ"));
});
