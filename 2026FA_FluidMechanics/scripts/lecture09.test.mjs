import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  parseHtml,
  byId,
  elements,
  hasClass,
  textOf,
  validateLectureLayout,
} from "./lecture_layout.mjs";
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const html = read("site/lecture09.html"),
  root = parseHtml(html).root;
const json = (p) => JSON.parse(read("transcripts/lecture09/" + p));
const norm = (n) => textOf(n).replace(/\s+/g, " ").trim();
const cards = (id) =>
  elements(
    elements(byId(root, "slide-" + id)).find((n) => hasClass(n, "note-stack")),
  );

test("Lecture 9 preserves the template and all 16 Part 1 source pages", () => {
  assert.deepEqual(validateLectureLayout(html, 16), []);
  const map = json("slide-map.json");
  assert.equal(map.part, 1);
  assert.equal(map.slides.length, 16);
  for (const [i, row] of map.slides.entries()) {
    const figure = elements(
      byId(root, "slide-" + String(i + 1).padStart(2, "0")),
    ).find((n) => n.tag === "figure");
    assert.equal(row.slide, i + 1);
    assert.equal(row.evidence, "slide_and_lecture");
    assert.ok(
      row.end_seconds > row.start_seconds &&
        row.end_seconds <= map.duration_seconds,
    );
    assert.ok(norm(figure).includes("Part 1 · " + row.range));
  }
});

test("111 transcript segments retain raw boundaries and all three formats agree", () => {
  const { segments, review } = json("lecture.json");
  const changes = new Map(
    json("corrections.json").corrections.map((c) => [c.index, c.text]),
  );
  assert.equal(segments.length, 111);
  assert.equal(changes.size, review.changed_segment_count);
  assert.equal(review.omitted_segment_count, 0);
  assert.equal(
    createHash("sha256")
      .update(
        JSON.stringify(segments.map((s) => [s.source_index, s.start, s.end])),
      )
      .digest("hex"),
    "94db93a916d30c4dfd6026465ba6af8d8f1b9ea8e9bec78f4d89edb1dafdb3a4",
  );
  const txt = read("transcripts/lecture09/lecture.txt"),
    srt = read("transcripts/lecture09/lecture.srt");
  for (const s of segments) {
    assert.equal(s.index, s.source_index);
    if (changes.has(s.index)) {
      assert.equal(s.text, changes.get(s.index));
      assert.equal(s.words, null);
    }
    assert.ok(txt.includes(s.text.trim()) && srt.includes(s.text.trim()));
  }
});

test("corrected working equations precede separate source-review cards", () => {
  for (const [id, term] of [
    ["07", "1.6 Red1/4"],
    ["13", "πR⁴G/(8μ)"],
    ["14", "−(dp/dx)πR² dx"],
    ["16", "A₂ = (π/4)(0.004 ft)²"],
  ]) {
    const list = cards(id);
    const eq = list.findIndex(
      (n) => hasClass(n, "card") && norm(n).includes(term),
    );
    const check = list.findIndex((n) => n.attrs.id === "source-check-" + id);
    assert.ok(eq >= 0 && check > eq, id);
    assert.equal(list.filter((n) => hasClass(n, "source-review")).length, 1);
    assert.match(norm(elements(list[check]).at(-1)), /^편집자 보강 · /);
  }
  const extras = cards("16").filter((n) => hasClass(n, "callout"));
  for (const n of extras)
    assert.match(norm(elements(n).at(-1)), /^편집자 보강 · /);
});

test("capillary example obeys continuity, head balance, units and Darcy relation", () => {
  const Q = 0.15 / 3600,
    d = 0.004,
    L = 1,
    g = 32.2,
    gamma = 58;
  const V = Q / ((Math.PI * d * d) / 4),
    h = 2 - (2 * V * V) / (2 * g),
    mu = (h * gamma * d * d) / (32 * L * V),
    rho = gamma / g,
    Re = (rho * V * d) / mu;
  assert.ok(Math.abs(V - 3.315727981) < 1e-8);
  assert.ok(Math.abs(h - 1.658569812) < 1e-8);
  assert.ok(Math.abs(mu - 1.450617325e-5) < 1e-14);
  assert.ok(Re < 2300 && Math.abs(Re - 1646.86556) < 0.001);
  assert.ok(Math.abs(((64 / Re) * (L / d) * V * V) / (2 * g) - h) < 1e-12);
  const body = norm(byId(root, "slide-16"));
  for (const s of [
    "1.6586 ft",
    "1.4506 × 10⁻⁵ slug/(ft·s)",
    "1,647",
    "α = [∫A u³ dA]/(AV³)",
  ])
    assert.ok(body.includes(s), s);
  assert.ok(norm(byId(root, "slide-15")).includes("z₁ − z₂ = 2 ft"));
});

test("parabolic profile integrates to Poiseuille flow and alpha = 2", () => {
  const R = 0.013,
    mu = 0.0017,
    G = 35,
    steps = 20000,
    dr = R / steps,
    A = Math.PI * R * R;
  let q = 0,
    ke = 0;
  for (let i = 0; i < steps; i++) {
    const r = (i + 0.5) * dr,
      u = (G * (R * R - r * r)) / (4 * mu),
      da = 2 * Math.PI * r * dr;
    q += u * da;
    ke += u * u * u * da;
  }
  const exact = (Math.PI * R ** 4 * G) / (8 * mu),
    V = q / A;
  assert.ok(Math.abs(q / exact - 1) < 1e-8);
  assert.ok(Math.abs(ke / (A * V ** 3) - 2) < 1e-7);
});
