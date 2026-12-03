// Engine tests: validation, scoring maths, rendering, direction, schema agreement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate, LIMITS, REQUIRED, TYPES } from '../skills/scoresheet-md/scripts/lib/validate.mjs';
import { renderSheet, renderPreview } from '../skills/scoresheet-md/scripts/lib/render.mjs';
import { gridCompute, golfCompute, bracketCompute, leagueCompute, bowlingCompute, tallyCompute } from '../skills/scoresheet-md/scripts/lib/compute.mjs';
import { standings } from '../skills/scoresheet-md/scripts/lib/standings.mjs';
import { textDir, langDir, esc, fmtSigned } from '../skills/scoresheet-md/scripts/lib/text.mjs';
import { PAPERS, PAPER_IDS, layout } from '../skills/scoresheet-md/scripts/lib/papers.mjs';
import { THEMES, THEME_IDS } from '../skills/scoresheet-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const examples = fs.readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json'));
const load = (f) => JSON.parse(fs.readFileSync(path.join(root, 'examples', f), 'utf8'));
const grid = { type: 'grid', title: 'Rummy', players: ['Ana', 'Bo'], rounds: 3, scores: [[10, 20, 5], [8, 30, 1]] };
const errs = (doc) => validate(doc).errors.join('\n');

test('there are at least five examples, every sheet type is covered, and every example is valid', () => {
  assert.ok(examples.length >= 5);
  const types = new Set(examples.map((f) => load(f).type));
  for (const t of TYPES) assert.ok(types.has(t), `an example for ${t}`);
  for (const f of examples) assert.deepEqual(validate(load(f)).errors, [], f);
});

test('there are five themes', () => {
  assert.equal(THEME_IDS.length, 5);
});

test('validate: type, title, unknown fields, limits, enums', () => {
  assert.deepEqual(validate(grid), { errors: [], warnings: [] });
  assert.match(errs({ title: 'x' }), /"type" is undefined; use one of: grid, golf/);
  assert.match(errs({ ...grid, type: 'chess' }), /"type" is "chess"/);
  assert.match(errs({ ...grid, title: '  ' }), /"title" is required/);
  assert.match(errs({ ...grid, colour: 'red' }), /unknown field "colour" for a grid sheet/);
  assert.match(errs({ ...grid, holes: 9 }), /unknown field "holes" for a grid sheet/);
  assert.match(errs({ ...grid, title: 'x'.repeat(121) }), /121 characters; the limit is 120/);
  assert.match(errs({ ...grid, theme: 'neon' }), /"theme" is "neon"/);
  assert.match(errs({ ...grid, paper: 'a3' }), /"paper" is "a3"/);
  assert.match(errs({ ...grid, orientation: 'tilted' }), /"orientation"/);
  assert.match(errs({ ...grid, copies: 3 }), /"copies" is 3; use 1, 2 or 4/);
  assert.match(errs({ ...grid, paper: 'pocket', copies: 2 }), /"copies" must be 1 on a pocket card/);
  assert.match(errs({ ...grid, lang: 'english!' }), /"lang"/);
  assert.match(errs({ ...grid, labels: { total: 'Summe', nope: 'x' } }), /unknown label "nope"/);
  assert.match(errs([]), /one JSON object/);
  assert.match(errs(null), /one JSON object/);
});

test('limits count characters, not UTF-16 units', () => {
  assert.deepEqual(validate({ ...grid, kicker: '🏆'.repeat(60) }).errors, []);
  assert.equal(validate({ ...grid, kicker: '🏆'.repeat(61) }).errors.length, 1);
});

test('validate: grid scores, round maximums, and claimed totals', () => {
  assert.match(errs({ ...grid, scores: [[1, 'x', 3]] }), /scores" for Ana, round 2/);
  assert.match(errs({ ...grid, scores: [[1, 2, 3, 4]] }), /4 entries but there are 3 rounds/);
  assert.match(errs({ ...grid, rounds: [{ name: 'Music', max: 10 }], scores: [[11]] }), /0 to 10/);
  assert.match(errs({ ...grid, rounds: 0 }), /"rounds" is 0/);
  assert.match(errs({ ...grid, players: 11 }), /use 1 to 10/);
  assert.deepEqual(validate({ ...grid, totals: [35, 39] }).errors, []);
  assert.match(errs({ ...grid, totals: [35, 40] }), /"totals" says 40 for Bo, but the scores add up to 39/);
  assert.deepEqual(validate({ type: 'grid', title: 'Blank', players: 4, rounds: 5 }).errors, []);
});

test('validate: golf pars, strokes and totals', () => {
  const golf = { type: 'golf', title: 'Cove', players: ['A'], par: [3, 3, 3, 3, 3, 3, 3, 3, 3], scores: [[3, 4, 5, 3, 3, 3, 3, 3, 3]] };
  assert.deepEqual(validate(golf).errors, []);
  assert.match(errs({ ...golf, par: [3, 3] }), /"par" has 2 holes/);
  assert.match(errs({ ...golf, holes: 18 }), /"holes" is 18 but "par" lists 9/);
  assert.match(errs({ ...golf, scores: [[0]] }), /not valid/);
  assert.match(errs({ ...golf, totals: [31] }), /says 31 for A, but the scores add up to 30/);
  assert.deepEqual(validate({ ...golf, totals: [30] }).errors, []);
});

test('validate: bracket entrants, results and champion', () => {
  const br = { type: 'bracket', title: 'Cup', entrants: ['a', 'b', 'c', 'd'] };
  assert.deepEqual(validate(br).errors, []);
  assert.deepEqual(validate({ type: 'bracket', title: 'Blank', size: 16 }).errors, []);
  assert.match(errs({ ...br, entrants: ['a', 'b', 'c'] }), /"size" is required when there are 3 entrants/);
  assert.deepEqual(validate({ ...br, entrants: ['a', 'b', 'c'], size: 4 }).errors, []);
  assert.match(errs({ ...br, results: [[[5, 5]]] }), /cannot end level/);
  assert.match(errs({ ...br, results: [[null, null], [[3, 1]]] }), /match is not set yet/);
  assert.match(errs({ ...br, results: [[[3, 1], [2, 4]], [[1, 0]]], champion: 'd' }), /"champion" says d, but the results give a/);
  assert.deepEqual(validate({ ...br, results: [[[3, 1], [2, 4]], [[1, 0]]], champion: 'a' }).errors, []);
});

test('validate: league teams, results and points', () => {
  const lg = { type: 'league', title: 'L', teams: ['A', 'B'], results: [{ home: 'A', away: 'B', score: [1, 0] }] };
  assert.deepEqual(validate(lg).errors, []);
  assert.match(errs({ ...lg, teams: ['A', 'A'] }), /lists "A" twice/);
  assert.match(errs({ ...lg, results: [{ home: 'A', away: 'Z', score: [1, 0] }] }), /"Z" is not in "teams"/);
  assert.match(errs({ ...lg, results: [{ home: 'A', away: 'A', score: [1, 0] }] }), /cannot play itself/);
  assert.match(errs({ ...lg, results: [{ home: 'A', away: 'B', score: [1] }] }), /"score" must be/);
  assert.match(errs({ ...lg, points: { win: 'three' } }), /points.win/);
  assert.deepEqual(validate({ type: 'league', title: 'Blank', teams: 8 }).errors, []);
});

test('validate: bowling rolls and totals', () => {
  const bw = { type: 'frames', title: 'B', players: ['A'], rolls: [[10, 10, 10]] };
  assert.deepEqual(validate(bw).errors, []);
  assert.match(errs({ ...bw, rolls: [[7, 5]] }), /frame 1 knocks down 12 pins/);
  assert.match(errs({ ...bw, rolls: [[3, 11]] }), /whole numbers from 0 to 10/);
  assert.match(errs({ ...bw, rolls: [Array(22).fill(1)] }), /too many rolls in frame 10/);
  assert.match(errs({ ...bw, rolls: [[10, 10, 10]], totals: [99] }), /says 99 for A/);
});

test('validate: tally counts and categories', () => {
  const t = { type: 'tally', title: 'T', players: ['A', 'B'], categories: ['Right', 'Wrong'], tallies: [[3, 1], [7, 0]] };
  assert.deepEqual(validate(t).errors, []);
  assert.match(errs({ ...t, tallies: [[61, 0]] }), /0 to 60/);
  assert.match(errs({ ...t, categories: [] }), /"categories"/);
});

test('every error says how to fix it', () => {
  const all = errs({ type: 'grid', title: '', players: 'x', rounds: 'y', theme: 'neon', copies: 3 });
  assert.ok(all.split('\n').length >= 4);
});

test('the skill copy of the schema matches schema/, and both match the engine', () => {
  const a = fs.readFileSync(path.join(root, 'schema/scoresheet-md.schema.json'), 'utf8');
  const b = fs.readFileSync(path.join(root, 'skills/scoresheet-md/schema.json'), 'utf8');
  assert.equal(b, a, 'copy schema/scoresheet-md.schema.json to skills/scoresheet-md/schema.json');
  const schema = JSON.parse(a);
  assert.deepEqual(schema.properties.theme.enum, THEME_IDS);
  assert.deepEqual(schema.properties.paper.enum, PAPER_IDS);
  assert.deepEqual(schema.properties.type.enum, TYPES);
  assert.deepEqual(schema.required, REQUIRED);
  for (const k of ['title', 'kicker', 'footer']) assert.equal(schema.properties[k].maxLength, LIMITS[k], k);
});

test('grid maths: totals skip blanks, leaders follow lowWins', () => {
  const g = gridCompute(grid);
  assert.deepEqual(g.totals, [35, 39]);
  assert.deepEqual(g.leaders, [1]);
  assert.deepEqual(gridCompute({ ...grid, lowWins: true }).leaders, [0]);
  const part = gridCompute({ ...grid, scores: [[1, null, 2]] });
  assert.deepEqual(part.totals, [3, null]);
  assert.deepEqual(gridCompute({ ...grid, scores: [] }).leaders, []);
  assert.deepEqual(gridCompute({ ...grid, scores: [[1.5, 2.25]] }).totals, [3.75, null]);
});

test('golf maths: nines, par, and the score against par', () => {
  const doc = load('mini-golf.json');
  const g = golfCompute(doc);
  assert.equal(g.parTotal, 44);
  assert.equal(g.rows[0].out + g.rows[0].in, g.rows[0].total);
  assert.equal(g.rows[2].total, 43);
  assert.equal(g.rows[2].toPar, -1);
  const half = golfCompute({ ...doc, scores: [[2, 3, 3]] });
  assert.equal(half.rows[0].total, 8);
  assert.equal(half.rows[0].toPar, 8 - 7, 'par counts only the holes played');
  assert.equal(fmtSigned(0), 'E');
  assert.equal(fmtSigned(3), '+3');
  assert.equal(fmtSigned(-2), '−2');
});

test('bracket maths: winners move on and the champion is known', () => {
  const b = bracketCompute(load('office-ping-pong.json'));
  assert.equal(b.size, 8);
  assert.equal(b.rounds.length, 3);
  assert.deepEqual(b.rounds[1].matches.map((m) => [m.a.name, m.b.name]), [['Priya', 'Sam'], ['Joon', 'Hana']]);
  assert.equal(b.champion, 'Priya');
  assert.equal(bracketCompute({ type: 'bracket', size: 4, entrants: ['a', 'b', 'c', 'd'] }).champion, '');
  for (const size of [4, 8, 16]) assert.equal(bracketCompute({ size }).rounds.length, Math.log2(size));
  assert.deepEqual(bracketCompute({ size: 16 }).rounds.map((r) => r.matches.length), [8, 4, 2, 1]);
});

test('league maths: points, goal difference, and order', () => {
  const t = leagueCompute(load('board-game-league.json'));
  assert.equal(t.played, 9);
  assert.deepEqual(t.rows.map((r) => r.name).slice(0, 3), ['Tamsin', 'Gus', 'Odile']);
  assert.equal(t.rows[0].pts, 9);
  assert.equal(t.rows.reduce((s, r) => s + r.p, 0), 18);
  const custom = leagueCompute({ teams: ['A', 'B'], points: { win: 2, draw: 1, loss: 0 }, results: [{ home: 'A', away: 'B', score: [1, 0] }] });
  assert.equal(custom.rows[0].pts, 2);
  const blank = leagueCompute({ teams: ['B', 'A'] });
  assert.deepEqual(blank.rows.map((r) => r.name), ['B', 'A'], 'no results: keep the order given');
});

test('bowling maths: a perfect game, all spares, an open game, a partial game', () => {
  assert.equal(bowlingCompute(Array(12).fill(10)).total, 300);
  assert.equal(bowlingCompute(Array(21).fill(5)).total, 150);
  assert.equal(bowlingCompute(Array(20).fill(4)).total, 80);
  assert.equal(bowlingCompute(Array(20).fill(0)).total, 0);
  const part = bowlingCompute([10, 7]);
  assert.equal(part.frames[0].score, null, 'a strike waits for two more rolls');
  assert.equal(bowlingCompute([10, 7, 2]).frames[0].score, 19);
  assert.equal(bowlingCompute([]).total, null);
  assert.equal(bowlingCompute([10, 7, 3, 9, 0, 10, 10, 8, 2, 9, 1, 10, 7, 2, 10, 10, 8]).total, 191);
  assert.deepEqual(bowlingCompute([10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 0, 10]).frames[9].marks, ['X', '-', '/']);
  assert.match(bowlingCompute([7, 5]).error, /12 pins/);
});

test('tally maths: totals per player', () => {
  assert.deepEqual(tallyCompute(load('buzzer-tally.json')).totals, [9, 15, 9, 9]);
});

test('the totals command text names every player', () => {
  const out = standings(load('family-card-night.json'));
  for (const n of ['Maya', 'Theo', 'Nana Ruth', 'Ollie']) assert.match(out, new RegExp(n));
  assert.match(out, /<- leads/);
});

test('render: right page size, theme CSS, fit script, one heading', () => {
  for (const f of examples) {
    const doc = load(f);
    for (const theme of THEME_IDS) {
      for (const paper of PAPER_IDS) {
        const html = renderSheet(doc, { theme, paper });
        const l = layout(paper, doc.orientation || (['bracket', 'frames'].includes(doc.type) ? 'landscape' : 'portrait'), 1);
        assert.match(html, new RegExp(`@page\\{size:${l.w}mm ${l.h}mm;margin:0\\}`), `${f}/${theme}/${paper}`);
        assert.match(html, new RegExp(`theme-${theme}`));
        assert.match(html, /data-fit="pending"/);
        assert.equal((html.match(/<h1 /g) || []).length, 1);
      }
    }
  }
});

test('render: copies share a page, with cut lines; pocket stays at one', () => {
  const doc = load('quiz-handout.json');
  const two = renderSheet(doc);
  assert.equal((two.match(/<article class="card /g) || []).length, 2);
  assert.match(two, /class="page cut-h"/);
  assert.equal((two.match(/<h1 /g) || []).length, 1);
  const four = renderSheet(doc, { copies: 4 });
  assert.equal((four.match(/<article class="card /g) || []).length, 4);
  assert.match(four, /class="page cut-h cut-v"/);
  const land = renderSheet(doc, { copies: 2, orientation: 'landscape' });
  assert.match(land, /class="page cut-v"/);
  assert.equal((renderSheet(doc, { paper: 'pocket' }).match(/<article class="card /g) || []).length, 1);
  assert.deepEqual([layout('a4', 'portrait', 4).cw, layout('a4', 'portrait', 4).ch], [105, 148.5]);
  assert.deepEqual([layout('a4', 'portrait', 2).cw, layout('a4', 'portrait', 2).ch], [210, 148.5]);
});

test('render: options override the document; bad options throw', () => {
  assert.match(renderSheet({ ...grid, theme: 'arcade' }), /class="card theme-arcade /);
  assert.match(renderSheet({ ...grid, theme: 'arcade' }, { theme: 'chalk' }), /class="card theme-chalk /);
  assert.throws(() => renderSheet(grid, { theme: 'neon' }), /unknown theme/);
  assert.throws(() => renderSheet(grid, { paper: 'a3' }), /unknown paper/);
  assert.throws(() => renderSheet(grid, { orientation: 'diagonal' }), /unknown orientation/);
  assert.throws(() => renderSheet(grid, { copies: 3 }), /unknown copies/);
  assert.throws(() => renderSheet({ ...grid, type: 'chess' }), /unknown sheet type/);
  assert.doesNotMatch(renderSheet(grid, { webfonts: false }), /fonts\.googleapis/);
  assert.match(renderSheet(grid), /fonts\.googleapis/);
});

test('render: blank sheets and prefilled sheets', () => {
  const blank = renderSheet({ type: 'grid', title: 'Blank', players: 3, rounds: 4 });
  assert.equal((blank.match(/<tbody>[\s\S]*<\/tbody>/)[0].match(/<tr>/g) || []).length, 4);
  assert.doesNotMatch(blank, /class="lead"/);
  const filled = renderSheet(grid);
  assert.match(filled, /<td class="lead">39<\/td>/);
  assert.match(filled, /<td>35<\/td>/);
  for (const size of [4, 8, 16]) {
    const html = renderSheet({ type: 'bracket', title: 'B', size });
    assert.equal((html.match(/class="br-m"/g) || []).length, size, 'size - 1 matches and the champion box');
  }
});

test('golf: a 9-hole and an 18-hole card', () => {
  const nine = renderSheet({ type: 'golf', title: 'G', players: 2, holes: 9 });
  assert.equal((nine.match(/<table class="sx sx-golf/g) || []).length, 1);
  const eighteen = renderSheet(load('mini-golf.json'));
  assert.equal((eighteen.match(/<table class="sx sx-golf/g) || []).length, 2);
  assert.match(eighteen, /<th scope="col" class="sub">Out<\/th>/);
  assert.match(eighteen, /<th scope="col" class="sub">In<\/th>/);
});

test('labels replace the words on the sheet', () => {
  const html = renderSheet({ ...grid, labels: { total: 'Summe', round: 'Runde' } });
  assert.match(html, /Summe/);
  assert.match(html, /Runde/);
});

test('preview: one sheet per theme, with labels', () => {
  const html = renderPreview(grid);
  assert.equal((html.match(/<figure class="preview">/g) || []).length, THEME_IDS.length);
  for (const id of THEME_IDS) assert.match(html, new RegExp(`${id} <span>· ${esc(THEMES[id].label)}`));
  assert.equal((renderPreview(grid, { themes: ['chalk'] }).match(/<figure/g) || []).length, 1);
});

test('right-to-left and non-Latin text', () => {
  assert.equal(textDir('مرحبا'), 'rtl');
  assert.equal(textDir('שלום'), 'rtl');
  assert.equal(textDir('123 hello'), 'ltr');
  assert.equal(textDir('123'), 'auto');
  assert.equal(langDir('ar'), 'rtl');
  assert.equal(langDir('fa-IR'), 'rtl');
  assert.equal(langDir('pt-BR'), 'ltr');
  const doc = { type: 'grid', title: 'نتائج ليلة الورق', players: ['سارة', 'خالد'], rounds: 2, scores: [[3, 4], [5, 1]], lang: 'ar', labels: { total: 'المجموع', round: 'الجولة' } };
  assert.deepEqual(validate(doc).errors, []);
  const html = renderSheet(doc);
  assert.match(html, /<html lang="ar" dir="rtl"/);
  assert.match(html, /<h1 class="card-title" dir="auto">نتائج ليلة الورق<\/h1>/);
  assert.match(html, /<span class="nm" dir="auto">سارة<\/span>/);
  assert.match(html, /المجموع/);
  const br = renderSheet({ type: 'bracket', title: 'كأس', entrants: ['أ', 'ب', 'ج', 'د'], lang: 'ar' });
  assert.match(br, /dir="rtl"/);
  const cjk = renderSheet({ type: 'league', title: '将棋リーグ', teams: ['田中', '鈴木'], results: [{ home: '田中', away: '鈴木', score: [2, 1] }] });
  assert.match(cjk, /田中/);
  assert.match(cjk, /<html lang="en" dir="ltr"/);
  const ru = renderSheet({ type: 'tally', title: 'Очки', players: ['Анна', 'Ёжик'], tallies: [[5], [3]] });
  assert.match(ru, /Ёжик/);
  assert.match(renderSheet({ type: 'grid', title: 'Ñandú café', players: ['José', 'Zoë'], rounds: 1 }), /José/);
});

test('every theme has an id, label, mood, fonts and scoped CSS', () => {
  for (const [id, t] of Object.entries(THEMES)) {
    assert.equal(t.id, id);
    for (const k of ['label', 'mood', 'css']) assert.equal(typeof t[k], 'string', `${id}.${k}`);
    assert.ok(Array.isArray(t.fonts) && t.fonts.length >= 2, `${id} fonts`);
    for (const rule of t.css.split('}').map((r) => r.trim()).filter(Boolean)) {
      assert.match(rule, new RegExp(`^\\.theme-${id}`), `${id}: scope every rule to .theme-${id}: ${rule.slice(0, 60)}`);
    }
  }
  assert.equal(new Set(Object.values(THEMES).map((t) => t.fonts.join('|'))).size, 5, 'each theme has its own font set');
});

test('paper sizes', () => {
  assert.equal(PAPERS.a4.w, 210);
  assert.equal(PAPERS.pocket.h, 148);
  assert.equal(layout('pocket', 'portrait', 4).copies, 1);
});
