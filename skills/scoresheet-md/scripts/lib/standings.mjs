// Plain-text totals for the `totals` command: what the engine computed, as an agent can read it back.

import { gridCompute, golfCompute, bracketCompute, leagueCompute, bowlingCompute, tallyCompute } from './compute.mjs';
import { fmt, fmtSigned } from './text.mjs';

const line = (name, value) => `${(name || '(blank)').padEnd(22)} ${value === null || value === undefined ? '-' : value}`;

export function standings(doc) {
  const out = [`${doc.title} (${doc.type})`];
  switch (doc.type) {
    case 'grid': {
      const g = gridCompute(doc);
      g.players.forEach((p, i) => out.push(line(p, g.totals[i] === null ? null : fmt(g.totals[i]) + (g.leaders.includes(i) ? '  <- leads' : ''))));
      break;
    }
    case 'golf': {
      const g = golfCompute(doc);
      g.players.forEach((p, i) => {
        const r = g.rows[i];
        out.push(line(p, r.total === null ? null : `${fmt(r.total)}${r.toPar === null ? '' : ` (${fmtSigned(r.toPar)})`}${g.holes > 9 ? `  out ${fmt(r.out ?? 0)}, in ${r.in === null ? '-' : fmt(r.in)}` : ''}`));
      });
      if (g.parTotal !== null) out.push(line('par', fmt(g.parTotal)));
      break;
    }
    case 'bracket': {
      const b = bracketCompute(doc);
      b.rounds.forEach((r) => {
        const done = r.matches.filter((m) => m.decided).length;
        out.push(`round ${r.number}: ${done} of ${r.matches.length} matches played`);
      });
      out.push(line('champion', b.champion || null));
      break;
    }
    case 'league': {
      const t = leagueCompute(doc);
      t.rows.forEach((r, i) => out.push(`${String(i + 1).padStart(2)}. ${r.name.padEnd(22)} P${r.p} W${r.w} D${r.d} L${r.l}  ${r.f}-${r.a}  ${r.pts} pts`));
      break;
    }
    case 'frames': {
      const players = Array.isArray(doc.players) ? doc.players : [];
      players.forEach((p, i) => out.push(line(p, bowlingCompute((doc.rolls || [])[i] || []).total)));
      break;
    }
    case 'tally': {
      const t = tallyCompute(doc);
      t.players.forEach((p, i) => out.push(line(p, t.totals[i])));
      break;
    }
    default:
  }
  return out.join('\n') + '\n';
}
