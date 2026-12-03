// Validate a score sheet document. Zero dependencies: this mirrors schema/scoresheet-md.schema.json,
// and test/engine.test.mjs keeps the two in step. It also checks the totals a file claims.

import { THEME_IDS } from '../themes/index.mjs';
import { PAPER_IDS, ORIENTATIONS, COPIES } from './papers.mjs';
import { charCount, isNum, LABEL_KEYS } from './text.mjs';
import { people, roundList, bracketSize, bracketCompute, bowlingCompute, gridCompute, golfCompute } from './compute.mjs';

export const TYPES = ['grid', 'golf', 'bracket', 'league', 'frames', 'tally'];
export const LIMITS = { title: 120, kicker: 60, footer: 140, name: 40, label: 24 };
export const REQUIRED = ['type', 'title'];
const COMMON = ['$schema', 'type', 'title', 'kicker', 'footer', 'theme', 'paper', 'orientation', 'copies', 'lang', 'labels'];
export const TYPE_FIELDS = {
  grid: ['players', 'rounds', 'scores', 'totals', 'lowWins'],
  golf: ['players', 'holes', 'par', 'scores', 'totals'],
  bracket: ['size', 'entrants', 'results', 'champion'],
  league: ['teams', 'results', 'points'],
  frames: ['players', 'rolls', 'totals'],
  tally: ['players', 'categories', 'tallies'],
};
export const MAX_PLAYERS = { grid: 10, golf: 8, frames: 8, tally: 10 };
const LANG = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;

const isInt = (v) => Number.isInteger(v);

/** Check a document. Returns { errors, warnings }; errors block rendering. */
export function validate(doc) {
  const errors = [];
  const warnings = [];
  if (!doc || typeof doc !== 'object' || Array.isArray(doc)) {
    return { errors: ['the file must hold one JSON object'], warnings };
  }
  const type = doc.type;
  if (!TYPES.includes(type)) {
    errors.push(`"type" is ${JSON.stringify(type)}; use one of: ${TYPES.join(', ')}`);
  }
  const allowed = [...COMMON, ...(TYPE_FIELDS[type] || [])];
  for (const key of Object.keys(doc)) {
    if (!allowed.includes(key)) {
      errors.push(`unknown field "${key}"${TYPES.includes(type) ? ` for a ${type} sheet` : ''} (allowed: ${allowed.slice(1).join(', ')})`);
    }
  }
  if (typeof doc.title !== 'string' || doc.title.trim() === '') errors.push('"title" is required and must be non-empty text');
  for (const key of ['$schema', 'kicker', 'footer', 'theme', 'paper', 'orientation', 'lang']) {
    if (doc[key] !== undefined && typeof doc[key] !== 'string') errors.push(`"${key}" must be text`);
  }
  for (const key of ['title', 'kicker', 'footer']) {
    if (typeof doc[key] === 'string' && charCount(doc[key]) > LIMITS[key]) {
      errors.push(`"${key}" has ${charCount(doc[key])} characters; the limit is ${LIMITS[key]}`);
    }
  }
  if (typeof doc.theme === 'string' && !THEME_IDS.includes(doc.theme)) errors.push(`"theme" is "${doc.theme}"; use one of: ${THEME_IDS.join(', ')}`);
  if (typeof doc.paper === 'string' && !PAPER_IDS.includes(doc.paper)) errors.push(`"paper" is "${doc.paper}"; use one of: ${PAPER_IDS.join(', ')}`);
  if (typeof doc.orientation === 'string' && !ORIENTATIONS.includes(doc.orientation)) {
    errors.push(`"orientation" is "${doc.orientation}"; use one of: ${ORIENTATIONS.join(', ')}`);
  }
  if (doc.copies !== undefined && !COPIES.includes(doc.copies)) errors.push(`"copies" is ${JSON.stringify(doc.copies)}; use 1, 2 or 4`);
  if (doc.paper === 'pocket' && doc.copies > 1) errors.push('"copies" must be 1 on a pocket card; use paper "a4" or "letter" to print several');
  if (typeof doc.lang === 'string' && !LANG.test(doc.lang)) errors.push(`"lang" is "${doc.lang}"; use a language tag such as "en", "pt-BR" or "ar"`);
  if (doc.labels !== undefined) {
    if (!doc.labels || typeof doc.labels !== 'object' || Array.isArray(doc.labels)) errors.push('"labels" must be an object of words, for example {"total": "Summe"}');
    else {
      for (const [k, v] of Object.entries(doc.labels)) {
        if (!LABEL_KEYS.includes(k)) errors.push(`unknown label "${k}" (allowed: ${LABEL_KEYS.join(', ')})`);
        else if (typeof v !== 'string' || charCount(v) > LIMITS.label) errors.push(`label "${k}" must be text of at most ${LIMITS.label} characters`);
      }
    }
  }
  if (TYPES.includes(type)) CHECKS[type](doc, errors, warnings);
  return { errors, warnings };
}

/** Players or teams: a list of names, or a count for blank name boxes. */
function checkNames(doc, key, max, errors, min = 1) {
  const v = doc[key];
  if (v === undefined) {
    errors.push(`"${key}" is required: a list of names, or a number such as 4 for blank name boxes`);
    return null;
  }
  if (isInt(v)) {
    if (v < min || v > max) errors.push(`"${key}" is ${v}; use ${min} to ${max}`);
    return v >= min && v <= max ? people(v) : null;
  }
  if (!Array.isArray(v) || v.some((x) => typeof x !== 'string')) {
    errors.push(`"${key}" must be a list of names (text) or a number`);
    return null;
  }
  if (v.length < min || v.length > max) errors.push(`"${key}" has ${v.length} names; use ${min} to ${max}`);
  v.forEach((n, i) => {
    if (charCount(n) > LIMITS.name) errors.push(`"${key}" name ${i + 1} has ${charCount(n)} characters; the limit is ${LIMITS.name}`);
  });
  return v.length >= min && v.length <= max ? v : null;
}

/** A players x columns matrix of numbers or null. `ok` says whether a cell value is allowed. */
function checkMatrix(value, key, names, cols, colName, ok, hint, errors) {
  if (value === undefined) return;
  if (!Array.isArray(value)) {
    errors.push(`"${key}" must be a list with one list of numbers per player`);
    return;
  }
  if (value.length > names.length) errors.push(`"${key}" has ${value.length} rows but there are ${names.length} players`);
  value.forEach((row, p) => {
    const who = names[p] || `player ${p + 1}`;
    if (!Array.isArray(row)) {
      errors.push(`"${key}" row ${p + 1} (${who}) must be a list`);
      return;
    }
    if (row.length > cols) errors.push(`"${key}" for ${who} has ${row.length} entries but there are ${cols} ${colName}s`);
    row.forEach((v, c) => {
      if (c >= cols) return;
      if (v !== null && !ok(v, c)) errors.push(`"${key}" for ${who}, ${colName} ${c + 1}: ${JSON.stringify(v)} is not valid (${hint(c)})`);
    });
  });
}

/** A claimed list of totals must match the engine's. */
function checkTotals(claimed, computed, names, errors) {
  if (claimed === undefined) return;
  if (!Array.isArray(claimed) || claimed.some((t) => t !== null && !isNum(t))) {
    errors.push('"totals" must be a list with one number (or null) per player');
    return;
  }
  if (claimed.length > names.length) errors.push(`"totals" has ${claimed.length} entries but there are ${names.length} players`);
  claimed.forEach((t, i) => {
    if (t === null || computed[i] === undefined) return;
    if (computed[i] === null) errors.push(`"totals" gives ${t} for ${names[i] || `player ${i + 1}`}, but no scores are entered. Add the scores or drop the total`);
    else if (t !== computed[i]) errors.push(`"totals" says ${t} for ${names[i] || `player ${i + 1}`}, but the scores add up to ${computed[i]}`);
  });
}

const CHECKS = {
  grid(doc, errors) {
    const names = checkNames(doc, 'players', MAX_PLAYERS.grid, errors);
    const r = doc.rounds;
    let ok = true;
    if (r === undefined) {
      errors.push('"rounds" is required: a number such as 8, or a list of round names');
      ok = false;
    } else if (isInt(r)) {
      if (r < 1 || r > 30) errors.push(`"rounds" is ${r}; use 1 to 30`);
      ok = r >= 1 && r <= 30;
    } else if (!Array.isArray(r) || r.length < 1 || r.length > 30) {
      errors.push('"rounds" must be a number or a list of 1 to 30 round names');
      ok = false;
    } else {
      r.forEach((x, i) => {
        const named = typeof x === 'string' || (x && typeof x === 'object' && !Array.isArray(x) && typeof x.name === 'string');
        if (!named) errors.push(`"rounds" entry ${i + 1} must be text or {"name": "...", "max": 10}`);
        else if (x && typeof x === 'object') {
          for (const k of Object.keys(x)) if (!['name', 'max'].includes(k)) errors.push(`"rounds" entry ${i + 1} has unknown field "${k}"`);
          if (x.max !== undefined && !(isNum(x.max) && x.max > 0)) errors.push(`"rounds" entry ${i + 1}: "max" must be a number above 0`);
        }
      });
    }
    if (doc.lowWins !== undefined && typeof doc.lowWins !== 'boolean') errors.push('"lowWins" must be true or false');
    if (!names || !ok) return;
    const rounds = roundList(r);
    checkMatrix(doc.scores, 'scores', names, rounds.length, 'round', (v, c) => isNum(v) && (rounds[c].max === null || (v >= 0 && v <= rounds[c].max)), (c) => (rounds[c] && rounds[c].max !== null ? `0 to ${rounds[c].max}` : 'a number or null'), errors);
    if (!errors.length) checkTotals(doc.totals, gridCompute(doc).totals, names, errors);
    else if (doc.totals !== undefined && !Array.isArray(doc.totals)) errors.push('"totals" must be a list');
  },

  golf(doc, errors) {
    const names = checkNames(doc, 'players', MAX_PLAYERS.golf, errors);
    let holes = null;
    if (doc.holes !== undefined) {
      if (doc.holes !== 9 && doc.holes !== 18) errors.push(`"holes" is ${JSON.stringify(doc.holes)}; use 9 or 18`);
      else holes = doc.holes;
    }
    if (doc.par !== undefined) {
      if (!Array.isArray(doc.par) || doc.par.some((p) => !isInt(p) || p < 1 || p > 8)) errors.push('"par" must be a list of whole numbers from 1 to 8, one per hole');
      else if (doc.par.length !== 9 && doc.par.length !== 18) errors.push(`"par" has ${doc.par.length} holes; use 9 or 18`);
      else if (holes !== null && holes !== doc.par.length) errors.push(`"holes" is ${holes} but "par" lists ${doc.par.length} holes`);
      else holes = doc.par.length;
    }
    if (holes === null && doc.holes === undefined && doc.par === undefined) holes = 9;
    if (!names || holes === null) return;
    checkMatrix(doc.scores, 'scores', names, holes, 'hole', (v) => isInt(v) && v >= 1 && v <= 20, () => 'strokes, a whole number from 1 to 20, or null', errors);
    if (!errors.length) checkTotals(doc.totals, golfCompute({ ...doc, holes }).rows.map((r) => r.total), names, errors);
  },

  bracket(doc, errors) {
    if (doc.size !== undefined && ![4, 8, 16].includes(doc.size)) errors.push(`"size" is ${JSON.stringify(doc.size)}; use 4, 8 or 16`);
    let ent = null;
    if (doc.entrants !== undefined) {
      if (!Array.isArray(doc.entrants) || doc.entrants.some((x) => typeof x !== 'string')) errors.push('"entrants" must be a list of names (text)');
      else {
        ent = doc.entrants;
        doc.entrants.forEach((n, i) => {
          if (charCount(n) > LIMITS.name) errors.push(`"entrants" name ${i + 1} has ${charCount(n)} characters; the limit is ${LIMITS.name}`);
        });
      }
    }
    if (doc.size === undefined && ent && ![4, 8, 16].includes(ent.length)) {
      errors.push(`"size" is required when there are ${ent.length} entrants; use 4, 8 or 16 (open slots stay blank)`);
      return;
    }
    if (doc.size === undefined && doc.entrants === undefined) errors.push('give "entrants" (4, 8 or 16 names) or "size" for a blank bracket');
    if (errors.length && (doc.size !== undefined ? ![4, 8, 16].includes(doc.size) : false)) return;
    const size = bracketSize(doc);
    if (ent && ent.length > size) errors.push(`"entrants" has ${ent.length} names but the bracket holds ${size}`);
    if (doc.results !== undefined) {
      if (!Array.isArray(doc.results)) errors.push('"results" must be a list of rounds, each a list of [score, score] pairs');
      else {
        const rounds = Math.log2(size);
        if (doc.results.length > rounds) errors.push(`"results" has ${doc.results.length} rounds but a ${size}-entrant bracket has ${rounds}`);
        const entrants = Array.from({ length: size }, (_, i) => (ent && ent[i]) || '');
        let current = entrants;
        doc.results.forEach((round, r) => {
          const count = size / 2 ** (r + 1);
          if (!Array.isArray(round)) {
            errors.push(`"results" round ${r + 1} must be a list of ${count} match results`);
            current = current.filter((_, i) => i % 2 === 0).map(() => '');
            return;
          }
          if (round.length > count) errors.push(`"results" round ${r + 1} has ${round.length} matches; this round has ${count}`);
          const next = [];
          for (let i = 0; i < count; i++) {
            const res = round[i];
            const where = `round ${r + 1}, match ${i + 1}`;
            const a = current[2 * i];
            const b = current[2 * i + 1];
            if (res === null || res === undefined) {
              next.push('');
              continue;
            }
            if (!Array.isArray(res) || res.length !== 2 || !res.every((s) => isNum(s) && s >= 0)) {
              errors.push(`"results" ${where}: use [score, score] with numbers from 0 up, or null`);
              next.push('');
            } else if (res[0] === res[1]) {
              errors.push(`"results" ${where}: a knockout match cannot end level (${res[0]}-${res[1]})`);
              next.push('');
            } else if (!a || !b) {
              errors.push(`"results" ${where} has a score, but the match is not set yet. Fill the names or the earlier results first`);
              next.push('');
            } else next.push(res[0] > res[1] ? a : b);
          }
          current = next;
        });
      }
    }
    if (doc.champion !== undefined) {
      if (typeof doc.champion !== 'string') errors.push('"champion" must be text');
      else if (!errors.length) {
        const real = bracketCompute(doc).champion;
        if (doc.champion !== real) errors.push(real ? `"champion" says ${doc.champion}, but the results give ${real}` : `"champion" says ${doc.champion}, but the final has no result yet`);
      }
    }
  },

  league(doc, errors) {
    const teams = checkNames(doc, 'teams', 16, errors, 2);
    const named = Array.isArray(doc.teams);
    if (named && teams) {
      const seen = new Set();
      for (const t of doc.teams) {
        if (t.trim() === '') errors.push('"teams" holds an empty name; every team needs a name');
        else if (seen.has(t)) errors.push(`"teams" lists "${t}" twice`);
        seen.add(t);
      }
    }
    if (doc.points !== undefined) {
      const p = doc.points;
      if (!p || typeof p !== 'object' || Array.isArray(p)) errors.push('"points" must be an object such as {"win": 3, "draw": 1, "loss": 0}');
      else {
        for (const [k, v] of Object.entries(p)) {
          if (!['win', 'draw', 'loss'].includes(k)) errors.push(`"points" has unknown field "${k}" (use win, draw, loss)`);
          else if (!isNum(v)) errors.push(`"points.${k}" must be a number`);
        }
      }
    }
    if (doc.results !== undefined) {
      if (!Array.isArray(doc.results)) errors.push('"results" must be a list of {"home", "away", "score": [n, n]}');
      else if (!named && doc.results.length) errors.push('"results" needs "teams" to be a list of names, not a number');
      else {
        doc.results.forEach((m, i) => {
          const where = `"results" match ${i + 1}`;
          if (!m || typeof m !== 'object' || Array.isArray(m)) return void errors.push(`${where} must be {"home", "away", "score": [n, n]}`);
          for (const k of Object.keys(m)) if (!['home', 'away', 'score'].includes(k)) errors.push(`${where} has unknown field "${k}"`);
          for (const side of ['home', 'away']) {
            if (typeof m[side] !== 'string') errors.push(`${where}: "${side}" must be a team name`);
            else if (teams && !doc.teams.includes(m[side])) errors.push(`${where}: "${m[side]}" is not in "teams"`);
          }
          if (m.home !== undefined && m.home === m.away) errors.push(`${where}: a team cannot play itself`);
          if (!Array.isArray(m.score) || m.score.length !== 2 || !m.score.every((s) => isNum(s) && s >= 0)) errors.push(`${where}: "score" must be [number, number] from 0 up`);
        });
      }
    }
  },

  frames(doc, errors) {
    const names = checkNames(doc, 'players', MAX_PLAYERS.frames, errors);
    if (doc.rolls === undefined) return;
    if (!Array.isArray(doc.rolls)) return void errors.push('"rolls" must be a list with one list of rolls per player');
    if (names && doc.rolls.length > names.length) errors.push(`"rolls" has ${doc.rolls.length} rows but there are ${names.length} players`);
    const totals = [];
    doc.rolls.forEach((row, p) => {
      const who = (names && names[p]) || `player ${p + 1}`;
      if (!Array.isArray(row) || row.some((v) => !isInt(v) || v < 0 || v > 10)) {
        errors.push(`"rolls" for ${who} must be a list of whole numbers from 0 to 10, one per ball`);
        totals.push(undefined);
        return;
      }
      const res = bowlingCompute(row);
      if (res.error) {
        errors.push(`"rolls" for ${who}: ${res.error}`);
        totals.push(undefined);
      } else totals.push(res.total);
    });
    if (!errors.length && names) checkTotals(doc.totals, totals, names, errors);
  },

  tally(doc, errors) {
    const names = checkNames(doc, 'players', MAX_PLAYERS.tally, errors);
    let cols = 1;
    if (doc.categories !== undefined) {
      if (!Array.isArray(doc.categories) || doc.categories.length < 1 || doc.categories.length > 6 || doc.categories.some((c) => typeof c !== 'string' || charCount(c) > LIMITS.name)) {
        errors.push(`"categories" must be a list of 1 to 6 names of at most ${LIMITS.name} characters`);
      } else cols = doc.categories.length;
    }
    if (names) checkMatrix(doc.tallies, 'tallies', names, cols, 'column', (v) => isInt(v) && v >= 0 && v <= 60, () => 'a whole number from 0 to 60, or null', errors);
  },
};

