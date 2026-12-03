// Every piece of user text must reach the page escaped. Two layers:
//   1. known attack strings in every text field of every sheet type, in every theme and paper;
//   2. a seeded property test with random hostile text (replay with the seed).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderSheet, renderPreview } from '../skills/scoresheet-md/scripts/lib/render.mjs';
import { THEME_IDS } from '../skills/scoresheet-md/scripts/themes/index.mjs';
import { PAPER_IDS } from '../skills/scoresheet-md/scripts/lib/papers.mjs';

const ATTACKS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '"><svg onload=alert(1)>',
  "'><iframe src=javascript:alert(1)>",
  '</title><script>alert(1)</script>',
  '</style><script>alert(1)</script>',
  '<b onmouseover=alert(1)>bold</b>',
  '&lt;script&gt; already escaped &amp; stays text',
];

/** A document of each type, with a hook that puts hostile text into every text field. */
const BUILDERS = {
  grid: (t) => ({ type: 'grid', title: t, kicker: t, footer: t, players: [t, 'B'], rounds: [{ name: t, max: 10 }, t], scores: [[1, 2]], labels: { total: t, round: t } }),
  golf: (t) => ({ type: 'golf', title: t, kicker: t, footer: t, players: [t, 'B'], holes: 18, scores: [[3]], labels: { hole: t, par: t, out: t, in: t, total: t, tot: t, toPar: t } }),
  bracket: (t) => ({ type: 'bracket', title: t, kicker: t, footer: t, entrants: [t, 'b', t, 'd'], results: [[[3, 1]]], labels: { champion: t, final: t, semifinals: t, roundN: t } }),
  league: (t) => ({ type: 'league', title: t, kicker: t, footer: t, teams: [t, 'B'], results: [{ home: t, away: 'B', score: [2, 1] }], labels: { team: t, points: t, pos: t, played: t, won: t, drawn: t, lost: t, for: t, against: t, diff: t } }),
  frames: (t) => ({ type: 'frames', title: t, kicker: t, footer: t, players: [t], rolls: [[10, 5, 5]], labels: { player: t, total: t } }),
  tally: (t) => ({ type: 'tally', title: t, kicker: t, footer: t, players: [t], categories: [t, 'x'], tallies: [[3, 2]], labels: { player: t, total: t, tally: t } }),
};

/** The only <script> in a page is the fit script; no tag carries an on* handler. */
function assertSafe(html, label) {
  assert.equal((html.match(/<script\b/gi) || []).length, 1, `${label}: one script only`);
  // Look at attribute names only: drop quoted values, which hold escaped text.
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    assert.doesNotMatch(tag.replace(/"[^"]*"/g, '""'), /\son[a-z]+\s*=/i, `${label}: event handler attribute in ${tag.slice(0, 80)}`);
  }
  assert.doesNotMatch(html, /<(img|iframe|b)\b/i, `${label}: injected tag`);
  assert.equal((html.match(/<svg\b/gi) || []).length, (html.match(/<svg class="tg"/g) || []).length, `${label}: only the tally strokes are SVG`);
  assert.doesNotMatch(html, /<[^>]*javascript:/i, `${label}: javascript: URL in a tag`);
}

test('attack strings in every text field of every sheet type, theme and paper are escaped', () => {
  for (const [type, build] of Object.entries(BUILDERS)) {
    for (const attack of ATTACKS) {
      const doc = build(attack);
      for (const theme of THEME_IDS) {
        for (const paper of PAPER_IDS) assertSafe(renderSheet(doc, { theme, paper, copies: paper === 'pocket' ? 1 : 2 }), `${type}/${theme}/${paper}: ${attack}`);
      }
    }
  }
});

test('the lang attribute cannot break out of its quotes', () => {
  const html = renderSheet({ type: 'grid', title: 'T', players: 1, rounds: 1, lang: 'en" onload="alert(1)' });
  assert.match(html, /lang="en&quot; onload=&quot;alert\(1\)"/);
  assertSafe(html, 'lang');
});

test('preview escapes too', () => {
  for (const build of Object.values(BUILDERS)) assertSafe(renderPreview(build(ATTACKS[0])), 'preview');
});

// mulberry32: small, fast, deterministic.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PIECES = ['<', '>', '"', "'", '&', '/', '=', 'script', 'onerror', ' ', '\n', 'مرحبا', 'שלום', '種', '🌱', 'é', 'x', String.fromCharCode(0x202e), String.fromCharCode(0)];

test('property: random hostile text never injects markup', () => {
  const SEED = 20261203;
  const CASES = 300;
  const r = rng(SEED);
  const text = (max) => Array.from({ length: 1 + Math.floor(r() * max) }, () => PIECES[Math.floor(r() * PIECES.length)]).join('');
  const kinds = Object.keys(BUILDERS);
  for (let i = 0; i < CASES; i++) {
    const doc = BUILDERS[kinds[i % kinds.length]](text(10));
    doc.footer = text(8);
    const theme = THEME_IDS[i % THEME_IDS.length];
    try {
      assertSafe(renderSheet(doc, { theme }), `case ${i}`);
    } catch (e) {
      e.message += `\n(seed ${SEED}, case ${i}, doc ${JSON.stringify(doc)})`;
      throw e;
    }
  }
});
