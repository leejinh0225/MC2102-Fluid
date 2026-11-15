import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  parseHtml,
  byId,
  elements,
  descendants,
  hasClass,
  textOf,
  validateLectureLayout,
} from "./lecture_layout.mjs";
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const json = (p) => JSON.parse(read("transcripts/lecture11/" + p));
const html = read("site/lecture11.html"),
  root = parseHtml(html).root;
const norm = (n) =>
  textOf(n)
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replace(/\s+/g, " ")
    .trim();

test("Lecture 11 preserves 29 slides, one recording clock and the PDF-only summary", () => {
  assert.deepEqual(validateLectureLayout(html, 29), []);
  const map = json("slide-map.json");
  assert.equal(map.chapter, 7);
  assert.equal(map.part, 1);
  assert.equal(map.slides.length, 29);
  for (const [i, row] of map.slides.entries()) {
    assert.equal(row.slide, i + 1);
    const figure = elements(
      byId(root, "slide-" + String(i + 1).padStart(2, "0")),
    ).find((n) => n.tag === "figure");
    if (i < 28) {
      assert.equal(row.recording, "part01");
      assert.ok(
        row.start_seconds < row.end_seconds &&
          row.end_seconds <= map.duration_seconds,
      );
      assert.ok(norm(figure).includes("Part 1 · " + row.range));
    } else {
      assert.equal(row.evidence, "slide_only");
      assert.equal(row.start_seconds, null);
      assert.ok(norm(figure).includes("PDF 종합 정리"));
    }
  }
  assert.equal(
    descendants(byId(root, "exam-english")).filter((n) =>
      hasClass(n, "exam-card"),
    ).length,
    10,
  );
  assert.ok(norm(byId(root, "sources")).includes("연습용 질문·답안"));
});

test("204 transcript segments preserve raw times, with 95 tracked edits and consistent formats", () => {
  const { segments, review } = json("lecture.json");
  const edits = new Map(
    json("corrections.json").corrections.map((c) => [c.index, c.text]),
  );
  assert.equal(segments.length, 204);
  assert.equal(edits.size, 95);
  assert.equal(review.changed_segment_count, 95);
  assert.equal(review.omitted_segment_count, 0);
  const hash = createHash("sha256")
    .update(
      JSON.stringify(segments.map((s) => [s.source_index, s.start, s.end])),
    )
    .digest("hex");
  assert.equal(
    hash,
    "cbadca294d2b5fdda1776108e420c4e6be7d2d06b31343c647a34d85c487cf9e",
  );
  const txt = read("transcripts/lecture11/lecture.txt"),
    srt = read("transcripts/lecture11/lecture.srt");
  for (const s of segments) {
    assert.equal(s.index, s.source_index);
    assert.ok(txt.includes(s.text.trim()) && srt.includes(s.text.trim()));
    if (edits.has(s.index)) {
      assert.equal(s.text, edits.get(s.index));
      assert.equal(s.words, null);
    }
  }
  for (const file of [
    "lecture.txt",
    "lecture.srt",
    "lecture.json",
    "corrections.json",
    "slide-map.json",
  ]) {
    assert.doesNotMatch(
      read("transcripts/lecture11/" + file),
      /C:[\\/]|private-materials|\.mp4|\.wav|API_KEY/i,
    );
  }
});

test("adopted equations precede separate editorial cards, with no loose explanations", () => {
  for (const [id, term] of [
    ["15", "δ* ="],
    ["24", "0.000011"],
    ["26", "dU/dx < 0"],
  ]) {
    const list = elements(
      elements(byId(root, "slide-" + id)).find((n) =>
        hasClass(n, "note-stack"),
      ),
    );
    const equation = list.findIndex(
      (n) => hasClass(n, "card") && norm(n).includes(term),
    );
    const review = list.findIndex((n) => n.attrs.id === "source-check-" + id);
    assert.ok(equation >= 0 && review > equation, id);
  }
  for (const n of descendants(root).filter((n) => hasClass(n, "callout"))) {
    assert.match(norm(elements(n).at(-1)), /^편집자 보강 · /);
  }
  const profile = norm(byId(root, "slide-28"));
  assert.ok(
    profile.includes("약한 역압력구배") && profile.includes("여전히 붙어"),
  );
  assert.ok(profile.includes("1차") && profile.includes("2차"));
});

// Solve the defining BVP independently rather than merely restating tabulated coefficients.
function integrateBlasius(a, h = 0.01) {
  const rhs = ([f, g, k]) => [g, k, (-f * k) / 2];
  const add = (a, b, s) => a.map((v, i) => v + s * b[i]);
  let z = [0, 0, a];
  const out = [[0, ...z]];
  for (let i = 0; i < 1000; i++) {
    const k1 = rhs(z),
      k2 = rhs(add(z, k1, h / 2)),
      k3 = rhs(add(z, k2, h / 2)),
      k4 = rhs(add(z, k3, h));
    z = z.map((v, j) => v + (h * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j])) / 6);
    out.push([(i + 1) * h, ...z]);
  }
  return out;
}
test("Blasius shooting recovers velocity, thickness and friction coefficients", () => {
  let lo = 0.3,
    hi = 0.4;
  for (let i = 0; i < 40; i++) {
    const a = (lo + hi) / 2;
    if (integrateBlasius(a).at(-1)[2] < 1) lo = a;
    else hi = a;
  }
  const a = (lo + hi) / 2,
    rows = integrateBlasius(a);
  assert.ok(Math.abs(a - 0.33205734) < 1e-7);
  assert.ok(Math.abs(rows[500][2] - 0.99155) < 1e-5);
  let displacement = 0,
    momentum = 0;
  for (let i = 1; i < rows.length; i++) {
    const u = rows[i - 1][2],
      v = rows[i][2];
    displacement += 0.005 * (2 - u - v);
    momentum += 0.005 * (u * (1 - u) + v * (1 - v));
  }
  assert.ok(Math.abs(displacement - 1.72079) < 2e-5);
  assert.ok(Math.abs(momentum - 0.664115) < 1e-5);
  assert.ok(Math.abs(displacement / momentum - 2.59) < 0.002);
  const n = rows.findIndex((r) => r[2] >= 0.99),
    p = rows[n - 1],
    q = rows[n];
  const eta = p[0] + ((q[0] - p[0]) * (0.99 - p[2])) / (q[2] - p[2]);
  assert.ok(Math.abs(eta - 4.91) < 0.003);
  assert.ok(Math.abs(2 * a - 0.664) < 0.001 && Math.abs(4 * a - 1.328) < 0.001);
  assert.ok(norm(byId(root, "slide-20")).includes("4.91"));
});

test("turbulent thickness integrals and hydrofoil dimensions reproduce the worked result", () => {
  const displacement = 1 - 7 / 8,
    momentum = 7 / 8 - 7 / 9;
  assert.ok(Math.abs(displacement - 1 / 8) < 1e-14);
  assert.ok(Math.abs(momentum - 7 / 72) < 1e-14);
  assert.ok(Math.abs(displacement / momentum - 9 / 7) < 1e-14);
  const L = 1.2,
    b = 6,
    U = 40,
    nu = 0.000011,
    rho = 1.99;
  const Re = (U * L) / nu,
    delta = (0.16 * L) / Re ** (1 / 7),
    Cd = 0.031 / Re ** (1 / 7),
    q = (rho * U * U) / 2;
  const D = 2 * Cd * q * b * L;
  assert.ok(Math.abs(Re - 4.363636e6) < 1);
  assert.ok(Math.abs(delta - 0.0216) < 0.00002);
  assert.ok(Math.abs(Cd - 0.00349) < 0.000002);
  assert.ok(Math.abs(D - 80) < 0.1);
  assert.equal(q, 1592);
  const body = norm(byId(root, "slide-24"));
  for (const term of [
    "0.000011",
    "4.36 × 10⁶",
    "0.0216 ft",
    "0.00349",
    "80.0 lbf",
  ])
    assert.ok(body.includes(term), term);
});
