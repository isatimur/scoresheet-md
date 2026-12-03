// Text helpers: HTML escaping, text direction, number formatting, default labels.
// Every piece of user text goes through esc() before it reaches the page.

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escape a value for HTML text and attribute positions. */
export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ESC[c]);
}

const RTL_CHAR = /[\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Syriac}\p{Script=Thaana}\p{Script=Nko}\p{Script=Adlam}]/u;
const LETTER = /\p{L}/u;

/** Direction of the first strong letter: 'rtl', 'ltr', or 'auto' when there is none. */
export function textDir(text) {
  for (const ch of String(text ?? '')) {
    if (RTL_CHAR.test(ch)) return 'rtl';
    if (LETTER.test(ch)) return 'ltr';
  }
  return 'auto';
}

const RTL_LANGS = new Set(['ar', 'he', 'fa', 'ur', 'ps', 'sd', 'ug', 'yi', 'dv', 'ckb']);

/** Page direction for a BCP 47 language tag. */
export function langDir(lang) {
  return RTL_LANGS.has(String(lang ?? '').toLowerCase().split('-')[0]) ? 'rtl' : 'ltr';
}

/** Length in characters (code points), the way JSON Schema maxLength counts. */
export function charCount(text) {
  return [...String(text ?? '')].length;
}

export const isNum = (v) => typeof v === 'number' && Number.isFinite(v);

/** A number for print: whole numbers as they are, others rounded to two places. */
export function fmt(n) {
  return Number.isInteger(n) ? String(n) : String(Math.round(n * 100) / 100);
}

/** Difference to par: E, +3, -2 (with a real minus sign). */
export function fmtSigned(n) {
  if (n === 0) return 'E';
  return (n > 0 ? '+' : '−') + fmt(Math.abs(n));
}

/** Words on the sheet. A file can replace any of them with "labels". */
export const DEFAULT_LABELS = {
  round: 'Round',
  player: 'Player',
  team: 'Team',
  total: 'Total',
  tot: 'Tot',
  hole: 'Hole',
  par: 'Par',
  out: 'Out',
  in: 'In',
  toPar: '+/−',
  pos: '#',
  played: 'P',
  won: 'W',
  drawn: 'D',
  lost: 'L',
  for: 'F',
  against: 'A',
  diff: '+/−',
  points: 'Pts',
  champion: 'Champion',
  tally: 'Tally',
  frame: 'Frame',
  final: 'Final',
  semifinals: 'Semifinals',
  quarterfinals: 'Quarterfinals',
  roundOf16: 'Round of 16',
  roundN: 'Round',
  bye: 'Bye',
};
export const LABEL_KEYS = Object.keys(DEFAULT_LABELS);

export function labelsFor(doc) {
  const out = { ...DEFAULT_LABELS };
  if (doc && doc.labels && typeof doc.labels === 'object' && !Array.isArray(doc.labels)) {
    for (const [k, v] of Object.entries(doc.labels)) if (k in DEFAULT_LABELS && typeof v === 'string') out[k] = v;
  }
  return out;
}
