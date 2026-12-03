// Paper sizes in millimetres, portrait. "pocket" is one A6 card per page.
// A4 and Letter can hold 1, 2 or 4 copies of the same sheet (cut along the dashed lines).

export const PAPERS = {
  a4: { w: 210, h: 297, label: 'A4' },
  letter: { w: 215.9, h: 279.4, label: 'US Letter' },
  pocket: { w: 105, h: 148, label: 'Pocket card (A6)' },
};
export const PAPER_IDS = Object.keys(PAPERS);
export const DEFAULT_PAPER = 'a4';
export const ORIENTATIONS = ['portrait', 'landscape'];
export const COPIES = [1, 2, 4];

/** Sheet types that read best in landscape unless the file says otherwise. */
export const LANDSCAPE_TYPES = ['bracket', 'frames'];

/** Page size after orientation, and the size of one sheet on it. */
export function layout(paperId, orientation, copies) {
  const p = PAPERS[paperId];
  const land = orientation === 'landscape';
  const w = land ? p.h : p.w;
  const h = land ? p.w : p.h;
  const n = paperId === 'pocket' ? 1 : copies;
  // Two copies split the long side; four copies make a 2 x 2 grid.
  const cx = n === 4 ? 2 : n === 2 && w > h ? 2 : 1;
  const cy = n === 4 ? 2 : n === 2 && w <= h ? 2 : 1;
  const cw = w / cx;
  const ch = h / cy;
  return { w, h, cx, cy, cw, ch, copies: n, k: Math.min(cw / 105, ch / 148) };
}
