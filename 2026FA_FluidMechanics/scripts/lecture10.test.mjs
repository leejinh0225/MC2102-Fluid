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
const json = (p) => JSON.parse(read("transcripts/lecture10/" + p));
const html = read("site/lecture10.html"),
  root = parseHtml(html).root;
const norm = (n) => textOf(n).replace(/\s+/g, " ").trim();
const cards = (id) =>
  elements(
    elements(byId(root, "slide-" + id)).find((n) => hasClass(n, "note-stack")),
  );

test("Lecture 10 preserves 24 source pages and separates main/review/PDF evidence", () => {
  assert.deepEqual(validateLectureLayout(html, 24), []);
  const map = json("slide-map.json");
  assert.equal(map.part, 2);
  assert.equal(map.slides.length, 24);
  for (const [i, row] of map.slides.entries()) {
    assert.equal(row.slide, i + 1);
    const section = byId(root, "slide-" + String(i + 1).padStart(2, "0"));
    const caption = norm(elements(section).find((n) => n.tag === "figure"));
    if (i < 23) {
      assert.equal(row.recording, "part02");
      assert.ok(
        row.end_seconds > row.start_seconds &&
          row.end_seconds <= map.recordings.part02.duration_seconds,
      );
      assert.ok(caption.includes("Part 2 · " + row.range));
    } else {
      assert.equal(row.evidence, "slide_only");
      assert.equal(row.start_seconds, null);
      assert.ok(caption.includes("PDF 종합 정리"));
    }
  }
  assert.equal(map.quiz.length, 9);
  const exam = norm(byId(root, "exam-english"));
  for (const q of map.quiz) {
    assert.equal(q.recording, "review");
    assert.ok(
      q.end_seconds > q.start_seconds &&
        q.end_seconds <= map.recordings.review.duration_seconds,
    );
    assert.ok(exam.includes("Q" + q.question + "."));
    assert.ok(exam.includes(q.range));
  }
});

test("253 transcript segments retain raw boundaries and matching TXT/SRT/JSON", () => {
  for (const [part, count, hash] of [
    [
      "part02",
      179,
      "e92c63a6b192cfd906234689b9e7e6aaf6c22a99187f458c35900479a7ee6db0",
    ],
    [
      "review",
      74,
      "320c2170308409c8b762e0bb7d5539cb973a1ca919d3b212776b43640f968d3a",
    ],
  ]) {
    const { segments, review } = json(part + "/lecture.json");
    const changes = new Map(
      json(part + "/corrections.json").corrections.map((c) => [
        c.index,
        c.text,
      ]),
    );
    assert.equal(segments.length, count);
    assert.equal(review.changed_segment_count, changes.size);
    assert.equal(review.omitted_segment_count, 0);
    assert.equal(
      createHash("sha256")
        .update(
          JSON.stringify(segments.map((s) => [s.source_index, s.start, s.end])),
        )
        .digest("hex"),
      hash,
    );
    const txt = read("transcripts/lecture10/" + part + "/lecture.txt"),
      srt = read("transcripts/lecture10/" + part + "/lecture.srt");
    for (const seg of segments) {
      assert.equal(seg.index, seg.source_index);
      assert.ok(txt.includes(seg.text.trim()) && srt.includes(seg.text.trim()));
      if (changes.has(seg.index)) {
        assert.equal(seg.text, changes.get(seg.index));
        assert.equal(seg.words, null);
      }
    }
  }
  const q7 = json("review/lecture.json").segments.find(
    (s) => s.index === 49,
  ).text;
  assert.ok(q7.includes("True/False question Q7") && q7.includes("False"));
});

test("working equations remain in their topic cards before marked editorial review", () => {
  for (const [id, term] of [
    ["06", "μ dū/dy − ρ⟨u′v′⟩"],
    ["15", "(6.4)(0.2)"],
    ["16", "Δp = ρg(hf − L sin 10°)"],
    ["19", "Δploss ≡ ρg hm"],
    ["23", "q = p₀ − p"],
  ]) {
    const list = cards(id);
    const equation = list.findIndex(
      (n) => hasClass(n, "card") && norm(n).includes(term),
    );
    const review = list.findIndex((n) => n.attrs.id === "source-check-" + id);
    assert.ok(
      equation >= 0 && review > equation,
      id + " formula in topic card",
    );
  }
  for (const n of elements(root).filter((n) => hasClass(n, "callout"))) {
    assert.match(norm(elements(n).at(-1)), /^편집자 보강 · /);
  }
  assert.ok(
    norm(byId(root, "slide-20")).includes("입구와 출구의 유량이 같습니다"),
  );
  assert.ok(norm(byId(root, "slide-22")).includes("이중 계산하지 않습니다"));
});

test("inclined pipe example satisfies continuity, Colebrook and energy balance", () => {
  const Q = 0.2,
    d = 0.2,
    L = 500,
    rho = 900,
    nu = 1e-5,
    g = 9.81,
    eps = 0.00026;
  const V = Q / ((Math.PI * d * d) / 4),
    Re = (V * d) / nu,
    drop = L * Math.sin((10 * Math.PI) / 180);
  assert.ok(Math.abs(V - 6.3661977237) < 1e-9);
  assert.ok(Math.abs(Re - 127323.95447) < 1e-5);
  assert.ok(Math.abs(drop - 86.8240888335) < 1e-9);
  const chartDeltaP = rho * g * (117 - drop);
  assert.ok(Math.abs(chartDeltaP - 266423.1197) < 0.001);
  // Independently solve the implicit Colebrook equation by bisection in f.
  const residual = (f) =>
    1 / Math.sqrt(f) +
    2 * Math.log10(eps / d / 3.7 + 2.51 / (Re * Math.sqrt(f)));
  let lo = 0.005,
    hi = 0.1;
  for (let i = 0; i < 80; i++) {
    let mid = (lo + hi) / 2;
    if (residual(mid) > 0) lo = mid;
    else hi = mid;
  }
  const f = (lo + hi) / 2,
    h = (f * (L / d) * V * V) / (2 * g),
    dp = rho * g * (h - drop);
  assert.ok(Math.abs(residual(f)) < 1e-12);
  assert.ok(Math.abs(f - 0.0227243113366) < 1e-12);
  assert.ok(Math.abs(h - 117.352401737) < 1e-8);
  assert.ok(Math.abs(dp - 269534.474626) < 1e-5);
  assert.ok(Math.abs(dp / (rho * g) + drop - h) < 1e-12);
  const body = norm(byId(root, "slide-16"));
  for (const s of [
    "0.0013",
    "0.0227243",
    "117.352 m",
    "269,534 Pa",
    "2.66 × 10⁵ Pa",
  ])
    assert.ok(body.includes(s), s);
});

test("averaging zero fluctuations still leaves covariance and wall variables are consistent", () => {
  const u = [-2, 2, -1, 1],
    v = [1, -1, 0.5, -0.5],
    mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  assert.equal(mean(u), 0);
  assert.equal(mean(v), 0);
  assert.equal(mean(u.map((x, i) => x * v[i])), -1.25);
  const rho = 998,
    mu = 0.001,
    tau = 2,
    y = 0.0001,
    ustar = Math.sqrt(tau / rho),
    nu = mu / rho;
  const U = (tau * y) / mu;
  assert.ok(Math.abs(U / ustar - (y * ustar) / nu) < 1e-12);
  assert.ok(
    norm(byId(root, "slide-05")).includes(
      "⟨uv⟩ = ⟨(ū + u′)(v̄ + v′)⟩ = ūv̄ + ⟨u′v′⟩",
    ),
  );
});
