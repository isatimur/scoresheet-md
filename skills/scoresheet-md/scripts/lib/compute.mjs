// The scoring engine. Pure functions: a document goes in, totals and standings come out.
// validate.mjs uses these to check the totals a file claims; sheets.mjs uses them to print.

import { isNum } from './text.mjs';

/** A list of names from a list or from a count (a count gives blank name boxes). */
export function people(v) {
  if (Array.isArray(v)) return v.map((x) => (x == null ? '' : String(x)));
  if (Number.isInteger(v) && v > 0) return Array(Math.min(v, 40)).fill('');
  return [];
}

/** Sum of the numbers in a list, and how many there were. */
export function sumEntered(list) {
  let sum = 0;
  let count = 0;
  for (const v of list || []) {
    if (isNum(v)) {
      sum += v;
      count++;
    }
  }
  return { sum: Math.round(sum * 1000) / 1000, count };
}

const cellOf = (matrix, p, c) => {
  const v = Array.isArray(matrix) && Array.isArray(matrix[p]) ? matrix[p][c] : null;
  return isNum(v) ? v : null;
};

/** Round list: a count, or names, or { name, max } objects. */
export function roundList(rounds) {
  if (Number.isInteger(rounds)) return Array.from({ length: Math.min(rounds, 60) }, () => ({ name: '', max: null }));
  if (!Array.isArray(rounds)) return [];
  return rounds.map((r) =>
    r && typeof r === 'object' ? { name: String(r.name ?? ''), max: isNum(r.max) ? r.max : null } : { name: String(r ?? ''), max: null },
  );
}

/** Indexes of the players in front. Empty when nobody has scored or there is one player. */
function leadersOf(totals, lowWins) {
  const known = totals.filter((t) => t !== null);
  if (!known.length || totals.length < 2) return [];
  const best = lowWins ? Math.min(...known) : Math.max(...known);
  return totals.map((t, i) => (t === best ? i : -1)).filter((i) => i >= 0);
}

/** Grid scoring: players across, rounds down, a totals row. */
export function gridCompute(doc) {
  const players = people(doc.players);
  const rounds = roundList(doc.rounds);
  const matrix = players.map((_, p) => rounds.map((_, r) => cellOf(doc.scores, p, r)));
  const totals = matrix.map((row) => {
    const { sum, count } = sumEntered(row);
    return count ? sum : null;
  });
  return { players, rounds, matrix, totals, leaders: leadersOf(totals, doc.lowWins === true) };
}

/** Golf card: nines, par, running totals and the score against par. */
export function golfCompute(doc) {
  const par = Array.isArray(doc.par) ? doc.par.map((v) => (isNum(v) ? v : null)) : [];
  const holes = Number.isInteger(doc.holes) ? doc.holes : par.length || 9;
  const players = people(doc.players);
  const matrix = players.map((_, p) => Array.from({ length: holes }, (_, h) => cellOf(doc.scores, p, h)));
  const split = holes > 9 ? 9 : holes;
  const parOf = (from, to) => {
    const { sum, count } = sumEntered(par.slice(from, to));
    return count ? sum : null;
  };
  const rows = matrix.map((row) => {
    const a = sumEntered(row.slice(0, split));
    const b = sumEntered(row.slice(split));
    const all = sumEntered(row);
    // Par for the holes that have a score, so a half-played card still reads right.
    let playedPar = 0;
    let hasPar = true;
    row.forEach((v, h) => {
      if (v === null) return;
      if (par[h] == null) hasPar = false;
      else playedPar += par[h];
    });
    return {
      out: a.count ? a.sum : null,
      in: b.count ? b.sum : null,
      total: all.count ? all.sum : null,
      toPar: all.count && hasPar && par.length ? all.sum - playedPar : null,
    };
  });
  return { holes, split, par, players, matrix, rows, parOut: parOf(0, split), parIn: holes > 9 ? parOf(9, holes) : null, parTotal: parOf(0, holes) };
}

const ROUND_KEYS = { 1: 'final', 2: 'semifinals', 3: 'quarterfinals', 4: 'roundOf16' };

/** Bracket size from the document: "size", or the number of entrants when it is 4, 8 or 16. */
export function bracketSize(doc) {
  if ([4, 8, 16].includes(doc.size)) return doc.size;
  const n = Array.isArray(doc.entrants) ? doc.entrants.length : 0;
  return [4, 8, 16].includes(n) ? n : 8;
}

/** Knockout bracket: play every result forward and return rounds, winners and the champion. */
export function bracketCompute(doc) {
  const size = bracketSize(doc);
  const entrants = Array.from({ length: size }, (_, i) => (Array.isArray(doc.entrants) && doc.entrants[i] != null ? String(doc.entrants[i]) : ''));
  const rounds = [];
  let current = entrants;
  const total = Math.log2(size);
  for (let r = 0; r < total; r++) {
    const matches = [];
    const next = [];
    for (let i = 0; i < current.length / 2; i++) {
      const res = Array.isArray(doc.results) && Array.isArray(doc.results[r]) ? doc.results[r][i] : null;
      const ok = Array.isArray(res) && isNum(res[0]) && isNum(res[1]) && res[0] !== res[1];
      const winner = ok ? (res[0] > res[1] ? 0 : 1) : null;
      matches.push({
        a: { name: current[2 * i], score: ok ? res[0] : null, win: winner === 0 },
        b: { name: current[2 * i + 1], score: ok ? res[1] : null, win: winner === 1 },
        decided: ok,
      });
      next.push(winner === null ? '' : winner === 0 ? current[2 * i] : current[2 * i + 1]);
    }
    rounds.push({ key: ROUND_KEYS[total - r] || 'roundN', number: r + 1, matches });
    current = next;
  }
  return { size, entrants, rounds, champion: current[0] || '' };
}

/** League table from results. Sorted when at least one result exists. */
export function leagueCompute(doc) {
  const teams = people(doc.teams);
  const pts = { win: 3, draw: 1, loss: 0, ...(doc.points && typeof doc.points === 'object' ? doc.points : {}) };
  const rows = teams.map((name, order) => ({ name, order, p: 0, w: 0, d: 0, l: 0, f: 0, a: 0, gd: 0, pts: 0 }));
  const byName = new Map(rows.map((r) => [r.name, r]));
  let played = 0;
  for (const m of Array.isArray(doc.results) ? doc.results : []) {
    const h = byName.get(m && m.home);
    const a = byName.get(m && m.away);
    const s = m && m.score;
    if (!h || !a || h === a || !Array.isArray(s) || !isNum(s[0]) || !isNum(s[1])) continue;
    played++;
    h.p++;
    a.p++;
    h.f += s[0];
    h.a += s[1];
    a.f += s[1];
    a.a += s[0];
    if (s[0] > s[1]) {
      h.w++;
      a.l++;
      h.pts += pts.win;
      a.pts += pts.loss;
    } else if (s[0] < s[1]) {
      a.w++;
      h.l++;
      a.pts += pts.win;
      h.pts += pts.loss;
    } else {
      h.d++;
      a.d++;
      h.pts += pts.draw;
      a.pts += pts.draw;
    }
  }
  for (const r of rows) r.gd = r.f - r.a;
  if (played) rows.sort((x, y) => y.pts - x.pts || y.gd - x.gd || y.f - x.f || x.order - y.order);
  return { rows, played };
}

const mark = (n) => (n === 0 ? '-' : String(n));

/**
 * Ten-pin bowling. Takes one player's rolls as a flat list.
 * Returns the ten frames (marks and running score) or { error } when the rolls are impossible.
 */
export function bowlingCompute(rolls) {
  const r = Array.isArray(rolls) ? rolls : [];
  const frames = [];
  let i = 0;
  let cum = 0;
  let live = true; // false once a frame cannot be scored yet
  for (let f = 0; f < 10; f++) {
    const a = r[i];
    const b = r[i + 1];
    const c = r[i + 2];
    const frame = { marks: [], score: null };
    if (a === undefined) {
      frames.push(frame);
      live = false;
      continue;
    }
    if (f < 9) {
      if (a === 10) {
        frame.marks = ['X'];
        if (live && b !== undefined && c !== undefined) cum += 10 + b + c;
        else live = false;
        i += 1;
      } else {
        if (b !== undefined && a + b > 10) return { error: `frame ${f + 1} knocks down ${a + b} pins` };
        frame.marks = [mark(a), b === undefined ? '' : a + b === 10 ? '/' : mark(b)];
        if (b === undefined) live = false;
        else if (a + b === 10) {
          if (live && c !== undefined) cum += 10 + c;
          else live = false;
        } else if (live) cum += a + b;
        i += 2;
      }
    } else {
      const rest = r.slice(i);
      if (rest.length > 3) return { error: 'too many rolls in frame 10' };
      const [x, y, z] = rest;
      const sym1 = x === 10 ? 'X' : mark(x);
      let sym2 = '';
      if (y !== undefined) sym2 = x === 10 ? (y === 10 ? 'X' : mark(y)) : x + y === 10 ? '/' : mark(y);
      let sym3 = '';
      if (z !== undefined) sym3 = x === 10 && y < 10 && y + z === 10 ? '/' : z === 10 ? 'X' : mark(z);
      if (y !== undefined && x < 10 && x + y > 10) return { error: `frame 10 knocks down ${x + y} pins` };
      if (z !== undefined && x === 10 && y < 10 && y + z > 10) return { error: `frame 10 knocks down ${y + z} pins on the fill balls` };
      if (z !== undefined && x < 10 && x + y < 10) return { error: 'frame 10 has a third roll without a strike or spare' };
      frame.marks = [sym1, sym2, sym3];
      const need = x === 10 || (y !== undefined && x + y === 10) ? 3 : 2;
      if (rest.length >= need && live) cum += rest.slice(0, need).reduce((s, v) => s + v, 0);
      else live = false;
      i += rest.length;
    }
    frame.score = live ? cum : null;
    frames.push(frame);
  }
  if (i < r.length) return { error: 'there are more rolls than a ten-frame game allows' };
  const known = frames.filter((f) => f.score !== null);
  return { frames, total: known.length ? known[known.length - 1].score : null };
}

/** Tally counts as a players x categories matrix, plus totals per player. */
export function tallyCompute(doc) {
  const players = people(doc.players);
  const categories = Array.isArray(doc.categories) && doc.categories.length ? doc.categories.map(String) : [''];
  const matrix = players.map((_, p) => categories.map((_, c) => cellOf(doc.tallies, p, c)));
  const totals = matrix.map((row) => {
    const { sum, count } = sumEntered(row);
    return count ? sum : null;
  });
  return { players, categories, matrix, totals };
}
