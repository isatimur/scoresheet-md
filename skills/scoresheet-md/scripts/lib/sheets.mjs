// HTML for each sheet type. Every user string goes through esc(); numbers go through fmt().
// The markup is plain tables and boxes. Themes style it through the class names and CSS variables.

import { esc, fmt, fmtSigned, labelsFor } from './text.mjs';
import { gridCompute, golfCompute, bracketCompute, leagueCompute, bowlingCompute, tallyCompute } from './compute.mjs';

const name = (s) => `<span class="nm" dir="auto">${esc(s)}</span>`;
/** Column-header name. A long unbreakable word shrinks (--fit) so it fits its column instead of splitting mid-word. */
const colName = (s) => {
  const longest = Math.max(1, ...String(s).split(/[\s\-‐‑–—/]+/).map((w) => [...w].length));
  const fit = longest > 5 ? Math.max(0.6, 5.5 / longest) : 1;
  return `<span class="nm" dir="auto"${fit < 1 ? ` style="--fit:${fit.toFixed(2)}"` : ''}>${esc(s)}</span>`;
};
const cell = (v, cls = '') => `<td${cls ? ` class="${cls}"` : ''}>${v === null || v === undefined ? '' : typeof v === 'number' ? fmt(v) : v}</td>`;
const th = (inner, attrs = '') => `<th${attrs ? ' ' + attrs : ''}>${inner}</th>`;

/** Players across, rounds down, a totals row at the bottom. */
function grid(doc) {
  const L = labelsFor(doc);
  const g = gridCompute(doc);
  const named = g.rounds.some((r) => r.name);
  const cols = g.players.length;
  const out = [`<table class="sx sx-grid${named ? ' sx-named' : ''}${cols >= 5 ? ' dense' : ''}${g.players.some((p) => !p) ? ' writein' : ''}" style="--rows:${g.rounds.length + 2};--cols:${cols}">`];
  out.push(`<colgroup><col class="c-label">${g.players.map(() => '<col>').join('')}</colgroup>`);
  out.push(`<thead><tr>${th(esc(L.round), 'scope="col" class="corner"')}${g.players.map((p, i) => th(colName(p), `scope="col"${g.leaders.includes(i) ? ' class="lead"' : ''}`)).join('')}</tr></thead>`);
  out.push('<tbody>');
  g.rounds.forEach((r, ri) => {
    const label = r.name ? `<span class="rn" dir="auto">${esc(r.name)}</span>${r.max !== null ? `<small class="mx">/ ${fmt(r.max)}</small>` : ''}` : String(ri + 1);
    out.push(`<tr>${th(label, 'scope="row"')}${g.players.map((_, pi) => cell(g.matrix[pi][ri])).join('')}</tr>`);
  });
  out.push('</tbody>');
  out.push(`<tfoot><tr>${th(esc(L.total), 'scope="row"')}${g.players.map((_, i) => cell(g.totals[i], g.leaders.includes(i) ? 'lead' : '')).join('')}</tr></tfoot>`);
  out.push('</table>');
  return out.join('');
}

/** One table per nine holes. Each has the same columns, so the nines line up. */
function golf(doc) {
  const L = labelsFor(doc);
  const g = golfCompute(doc);
  const halves = g.holes > 9 ? [[0, 9], [9, g.holes]] : [[0, g.holes]];
  const blocks = halves.map(([from, to], hi) => {
    // Columns after the holes: a 9-hole card has Total and +/-; an 18-hole card has Out, then In, Total, +/-.
    const tail = halves.length === 1 ? ['total', 'topar'] : hi === 0 ? ['out', 'void', 'void'] : ['in', 'total', 'topar'];
    const label = { total: L.tot, topar: L.toPar, out: L.out, in: L.in };
    const parOf = { total: g.parTotal, out: g.parOut, in: g.parIn, topar: null };
    const head = [th(esc(L.hole), 'scope="col" class="corner"')];
    const parRow = [th(esc(L.par), 'scope="row"')];
    for (let h = from; h < to; h++) {
      head.push(th(String(h + 1), 'scope="col"'));
      parRow.push(cell(g.par[h] ?? null));
    }
    for (const t of tail) {
      head.push(t === 'void' ? '<th class="void"></th>' : th(esc(label[t]), 'scope="col" class="sub"'));
      parRow.push(t === 'void' ? '<td class="void"></td>' : cell(parOf[t], 'sub'));
    }
    const rows = g.players.map((p, pi) => {
      const r = g.rows[pi];
      const val = { total: r.total, out: r.out, in: r.in, topar: r.toPar === null ? null : fmtSigned(r.toPar) };
      const cells = [th(name(p), 'scope="row"')];
      for (let h = from; h < to; h++) cells.push(cell(g.matrix[pi][h]));
      for (const t of tail) cells.push(t === 'void' ? '<td class="void"></td>' : cell(val[t], t === 'topar' ? 'sub topar' : 'sub'));
      return `<tr>${cells.join('')}</tr>`;
    });
    const n = rows.length + 2;
    return `<div class="sx-block"><table class="sx sx-golf${g.players.some((p) => !p) ? ' writein' : ''}" style="--rows:${n};--cols:${to - from}"><colgroup><col class="c-label">${'<col>'.repeat(to - from)}${'<col class="c-sub">'.repeat(tail.length)}</colgroup><thead><tr>${head.join('')}</tr></thead><tbody><tr class="par">${parRow.join('')}</tr>${rows.join('')}</tbody></table></div>`;
  });
  return `<div class="sx-stack">${blocks.join('')}</div>`;
}

/** Knockout bracket: one column per round, then the champion. */
function bracket(doc) {
  const L = labelsFor(doc);
  const b = bracketCompute(doc);
  const slot = (s) => `<div class="br-s${s.win ? ' win' : ''}">${name(s.name)}<span class="sc">${s.score === null ? '' : fmt(s.score)}</span></div>`;
  const cols = b.rounds.map((round, ri) => {
    const title = round.key === 'roundN' ? `${L.roundN} ${round.number}` : L[round.key];
    const last = ri === b.rounds.length - 1;
    const ms = round.matches.map((m) => `<div class="br-m"><div class="br-box">${slot(m.a)}${slot(m.b)}</div></div>`).join('');
    return `<div class="br-col${last ? ' br-last' : ''}"><h2 class="br-h">${esc(title)}</h2><div class="br-ms">${ms}</div></div>`;
  });
  const champ = `<div class="br-col br-champ"><h2 class="br-h">${esc(L.champion)}</h2><div class="br-ms"><div class="br-m"><div class="br-box"><div class="br-s win">${name(b.champion)}</div></div></div></div></div>`;
  return `<div class="br" style="--cols:${b.rounds.length + 1};--size:${b.size};font-size:${{ 4: 1.5, 8: 1.25, 16: 1.05 }[b.size]}em">${cols.join('')}${champ}</div>`;
}

/** League table. Sorted by points, then goal difference, once a result is in. */
function league(doc) {
  const L = labelsFor(doc);
  const t = leagueCompute(doc);
  const keys = ['pos', 'team', 'played', 'won', 'drawn', 'lost', 'for', 'against', 'diff', 'points'];
  const head = keys.map((k) => th(esc(L[k] || L.team), `scope="col" class="${k === 'team' ? 'corner' : k === 'points' ? 'sub' : ''}"`)).join('');
  const rows = t.rows.map((r, i) => {
    const has = t.played > 0;
    const num = (v) => (has ? v : null);
    const diff = has ? (r.gd > 0 ? '+' + fmt(r.gd) : r.gd < 0 ? '−' + fmt(Math.abs(r.gd)) : '0') : null;
    return `<tr${has && i === 0 ? ' class="first"' : ''}>${cell(i + 1, 'pos')}${th(name(r.name), 'scope="row"')}${cell(num(r.p))}${cell(num(r.w))}${cell(num(r.d))}${cell(num(r.l))}${cell(num(r.f))}${cell(num(r.a))}${cell(diff)}${cell(num(r.pts), 'sub')}</tr>`;
  });
  return `<table class="sx sx-league" style="--rows:${rows.length + 1}"><colgroup><col class="c-pos"><col class="c-team">${'<col class="c-n">'.repeat(6)}<col class="c-diff"><col class="c-pts"></colgroup><thead><tr>${head}</tr></thead><tbody>${rows.join('')}</tbody></table>`;
}

/** Bowling frames: marks in small boxes, the running score under them. */
function frames(doc) {
  const L = labelsFor(doc);
  const players = Array.isArray(doc.players) ? doc.players.map(String) : Array(Number.isInteger(doc.players) ? doc.players : 0).fill('');
  const head = [th(esc(L.player), 'scope="col" class="corner"')];
  for (let f = 1; f <= 10; f++) head.push(th(String(f), 'scope="col"'));
  head.push(th(esc(L.total), 'scope="col" class="sub"'));
  const rows = players.map((p, i) => {
    const rolls = Array.isArray(doc.rolls) && Array.isArray(doc.rolls[i]) ? doc.rolls[i] : [];
    const res = bowlingCompute(rolls);
    const fr = res.frames || bowlingCompute([]).frames;
    const cells = fr.map((f, n) => {
      const slots = n === 9 ? 3 : 2;
      const marks = Array.from({ length: slots }, (_, s) => {
        const m = n < 9 && f.marks.length === 1 && s === 0 ? '' : f.marks[n < 9 && f.marks.length === 1 ? s - 1 : s];
        return `<i class="${m === 'X' ? 'x' : m === '/' ? 'sp' : ''}">${m ? esc(m) : ''}</i>`;
      }).join('');
      return `<td class="fr"><div class="fm">${marks}</div><div class="fs">${f.score === null ? '' : fmt(f.score)}</div></td>`;
    });
    return `<tr>${th(name(p), 'scope="row"')}${cells.join('')}${cell(res.total === undefined ? null : res.total, 'sub')}</tr>`;
  });
  return `<table class="sx sx-frames${players.some((p) => !p) ? ' writein' : ''}" style="--rows:${rows.length + 1}"><colgroup><col class="c-label">${'<col>'.repeat(10)}<col class="c-sub"></colgroup><thead><tr>${head.join('')}</tr></thead><tbody>${rows.join('')}</tbody></table>`;
}

/** Tally marks in groups of five: four strokes and one across. */
function marks(n) {
  if (n === null || n === undefined) return '';
  const groups = [];
  for (let left = n; left > 0; left -= 5) {
    const c = Math.min(5, left);
    const strokes = Array.from({ length: Math.min(c, 4) }, (_, i) => `M${3 + i * 6} 2v12`).join('');
    const w = Math.min(c, 4) * 6 + 2;
    const cross = c === 5 ? `<path d="M0 11L${w} 5"/>` : '';
    groups.push(`<svg class="tg" viewBox="0 0 ${w} 16" width="${w}" height="16" aria-hidden="true" focusable="false"><path d="${strokes}"/>${cross}</svg>`);
  }
  return `<span class="tm" role="img" aria-label="${n}">${groups.join('')}</span>`;
}

function tally(doc) {
  const L = labelsFor(doc);
  const t = tallyCompute(doc);
  const multi = t.categories.length > 1;
  const head = [th(esc(L.player), 'scope="col" class="corner"')].concat(t.categories.map((c) => th(c ? name(c) : esc(L.tally), 'scope="col"')));
  if (multi) head.push(th(esc(L.total), 'scope="col" class="sub"'));
  const rows = t.players.map((p, pi) => {
    const cells = t.categories.map((_, ci) => {
      const v = t.matrix[pi][ci];
      return `<td class="tc">${marks(v)}${multi ? '' : `<b class="tn">${v === null ? '' : fmt(v)}</b>`}</td>`;
    });
    return `<tr>${th(name(p), 'scope="row"')}${cells.join('')}${multi ? cell(t.totals[pi], 'sub') : ''}</tr>`;
  });
  return `<table class="sx sx-tally${multi ? ' multi' : ''}${t.players.some((p) => !p) ? ' writein' : ''}" style="--rows:${rows.length + 1}"><colgroup><col class="c-label">${t.categories.map(() => '<col>').join('')}${multi ? '<col class="c-sub">' : ''}</colgroup><thead><tr>${head.join('')}</tr></thead><tbody>${rows.join('')}</tbody></table>`;
}

const RENDERERS = { grid, golf, bracket, league, frames, tally };

/** The sheet body for one document. */
export function sheetHtml(doc) {
  const fn = RENDERERS[doc.type];
  if (!fn) throw new Error(`unknown sheet type "${doc.type}"; use one of: ${Object.keys(RENDERERS).join(', ')}`);
  return fn(doc);
}
