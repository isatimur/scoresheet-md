// Render a score sheet document to one self-contained HTML file.
// The output is print-ready: @page matches the paper, 1, 2 or 4 copies share a page,
// and a small inline script shrinks the text until each sheet fits (data-fit="ok" on <html>).

import { esc, langDir } from './text.mjs';
import { PAPERS, DEFAULT_PAPER, LANDSCAPE_TYPES, layout } from './papers.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from '../themes/index.mjs';
import { BASE_CSS } from './sheet-css.mjs';
import { sheetHtml } from './sheets.mjs';

// Shrink each sheet's text in small steps until the body fits. Runs again after
// web fonts load and before printing. Sets data-fit on <html> for the checks.
const FIT_SCRIPT = `(function(){function fit(){var bad=0;document.querySelectorAll('.card').forEach(function(c){var b=c.querySelector('.card-body');var s=1;c.style.setProperty('--scale','1');while(b&&(b.scrollHeight>b.clientHeight+1||b.scrollWidth>b.clientWidth+1)&&s>0.5){s=Math.round((s-0.03)*100)/100;c.style.setProperty('--scale',String(s));}c.setAttribute('data-scale',String(s));if(b&&(b.scrollHeight>b.clientHeight+1||b.scrollWidth>b.clientWidth+1))bad++;});document.documentElement.setAttribute('data-fit',bad?'overflow':'ok');}
fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);addEventListener('load',fit);addEventListener('beforeprint',fit);})();`;

function pickTheme(id) {
  const theme = THEMES[id];
  if (!theme) throw new Error(`unknown theme "${id}"; use one of: ${THEME_IDS.join(', ')}`);
  return theme;
}

function pickPaper(id) {
  if (!PAPERS[id]) throw new Error(`unknown paper "${id}"; use one of: ${Object.keys(PAPERS).join(', ')}`);
  return id;
}

function fontLink(themes) {
  const families = [...new Set(themes.flatMap((t) => t.fonts || []))];
  if (!families.length) return '';
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&amp;')}&amp;display=swap">`;
}

/** Page settings: command-line options beat the document, the document beats the defaults. */
function settings(doc, opts) {
  const paper = pickPaper(opts.paper || doc.paper || DEFAULT_PAPER);
  const orientation = opts.orientation || doc.orientation || (LANDSCAPE_TYPES.includes(doc.type) ? 'landscape' : 'portrait');
  if (orientation !== 'portrait' && orientation !== 'landscape') throw new Error(`unknown orientation "${orientation}"; use portrait or landscape`);
  const copies = opts.copies || doc.copies || 1;
  if (![1, 2, 4].includes(copies)) throw new Error(`unknown copies "${copies}"; use 1, 2 or 4`);
  return { paper, orientation, ...layout(paper, orientation, copies) };
}

/** One sheet. The first copy holds the page heading; the others use plain paragraphs. */
function card(doc, theme, body, first) {
  return `<article class="card theme-${theme.id} type-${esc(doc.type)}">
<header class="card-head">${doc.kicker ? `<p class="card-kicker" dir="auto">${esc(doc.kicker)}</p>` : ''}${first ? `<h1 class="card-title" dir="auto">${esc(doc.title)}</h1>` : `<p class="card-title" dir="auto">${esc(doc.title)}</p>`}</header>
<div class="card-body">${body}</div>
${doc.footer ? `<footer class="card-foot" dir="auto">${esc(doc.footer)}</footer>` : ''}
</article>`;
}

/** One printed page: the sheet repeated 1, 2 or 4 times, with cut lines between copies. */
function pageHtml(doc, theme, s) {
  const body = sheetHtml(doc);
  const cards = Array.from({ length: s.copies }, (_, i) => card(doc, theme, body, i === 0)).join('\n');
  const cuts = `${s.cy > 1 ? ' cut-h' : ''}${s.cx > 1 ? ' cut-v' : ''}`;
  return `<div class="page${cuts}" style="--pw:${s.w}mm;--ph:${s.h}mm;--cx:${s.cx};--cy:${s.cy};--k:${s.k.toFixed(4)}">\n${cards}\n</div>`;
}

function shell({ doc, themes, s, body, webfonts }) {
  const lang = doc.lang || 'en';
  return `<!doctype html>
<html lang="${esc(lang)}" dir="${langDir(lang)}" data-fit="pending">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(doc.title)}</title>
${webfonts ? fontLink(themes) : ''}
<style>
@page{size:${s.w}mm ${s.h}mm;margin:0}
:root{--page-w:${s.w}mm;--page-h:${s.h}mm}
${BASE_CSS}
${themes.map((t) => t.css).join('\n')}
</style>
</head>
<body>
${body}
<script>${FIT_SCRIPT}</script>
</body>
</html>
`;
}

/** Render one print-ready sheet. Options override the document's theme, paper, orientation and copies. */
export function renderSheet(doc, opts = {}) {
  const t = pickTheme(opts.theme || doc.theme || DEFAULT_THEME);
  const s = settings(doc, opts);
  return shell({ doc, themes: [t], s, body: pageHtml(doc, t, s), webfonts: opts.webfonts !== false });
}

/** Render the same sheet in several themes side by side, for the user to pick one. */
export function renderPreview(doc, opts = {}) {
  const ids = opts.themes || THEME_IDS;
  const list = ids.map(pickTheme);
  const s = settings(doc, { ...opts, copies: opts.copies || 1 });
  const body = list
    .map((t) => `<figure class="preview">${pageHtml(doc, t, s)}<figcaption>${esc(t.id)} <span>· ${esc(t.label)}</span></figcaption></figure>`)
    .join('\n');
  return shell({ doc, themes: list, s, body, webfonts: opts.webfonts !== false });
}
