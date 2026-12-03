// Parchment: a tabletop campaign ledger. Tan vellum with burnt edges, oxblood ink, a double rule,
// Cinzel Decorative for the heading and IM Fell English for the hand.

const INK = '#2d1b10';
const OX = '#6e1d25';
const VELLUM = '#e6d3a6';
// A little paper grain, drawn by the browser: no image file.
const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .35 0 0 0 0 .22 0 0 0 0 .08 0 0 0 .22 0'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)'/%3E%3C/svg%3E")`;

export default {
  id: 'parchment',
  label: 'Tabletop parchment',
  mood: 'Campaign ledger on aged vellum: oxblood ink, a double rule, a steady hand.',
  fonts: ['Cinzel+Decorative:wght@700;900', 'Cinzel:wght@500;700', 'IM+Fell+English:ital@0;1'],
  css: `
.theme-parchment{--ink:${INK};--paper:${VELLUM};--line:rgba(80,45,20,.7);--bw:.28mm;--hbg:rgba(110,29,37,.1);--hfg:${OX};--rbg:transparent;--rfg:${INK};--tbg:rgba(110,29,37,.12);--tfg:${OX};--lbg:${OX};--lfg:#f5e6bd;--zebra:rgba(90,55,20,.07);
  --fd:"Cinzel Decorative","Cinzel","Iowan Old Style",Georgia,serif;--fb:"IM Fell English","Iowan Old Style",Georgia,"Noto Naskh Arabic","Noto Serif JP",serif;--fn:"Cinzel","Iowan Old Style",Georgia,serif;--fh:"Cinzel",Georgia,serif;
  --pad:calc(var(--k)*11mm);
  background:${GRAIN},radial-gradient(110% 80% at 50% 40%,#efdfb4 0%,${VELLUM} 55%,#cdb482 100%);
  box-shadow:inset 0 0 calc(var(--k)*16mm) rgba(94,52,12,.55),inset 0 0 0 calc(var(--k)*4.2mm) transparent}
.theme-parchment::before{content:"";position:absolute;inset:calc(var(--k)*4.6mm);border:calc(var(--k)*.9mm) double ${OX};pointer-events:none}
.theme-parchment .card-head{text-align:center;padding-bottom:calc(var(--k)*3mm);margin-bottom:calc(var(--k)*4mm);border-bottom:.3mm solid ${OX}}
.theme-parchment .card-kicker{font-style:italic;font-size:1.2em;color:${OX};margin-bottom:.35em}
.theme-parchment .card-title{font-weight:900;font-size:1.85em;line-height:1.14;letter-spacing:.02em;color:${INK}}
.theme-parchment .card-foot{margin-top:calc(var(--k)*3.5mm);padding-top:calc(var(--k)*2mm);border-top:.3mm solid ${OX};text-align:center;font-style:italic;font-size:1.15em;color:#4b2f1a}
.theme-parchment .sx td{font-size:1.2em;font-weight:700}
.theme-parchment .sx thead th{text-transform:uppercase;letter-spacing:.1em;font-size:.75em}
.theme-parchment .sx tbody th,.theme-parchment .sx tfoot th{font-size:1.1em;font-weight:400}
.theme-parchment .sx tfoot th{font-family:var(--fh);text-transform:uppercase;letter-spacing:.12em;font-size:.85em;font-weight:700}
.theme-parchment .sx-golf tr.par th{font-family:var(--fh);text-transform:uppercase;letter-spacing:.12em;font-size:.85em}
.theme-parchment .br-h{color:${OX};letter-spacing:.16em;border-bottom:.3mm solid ${OX}}
.theme-parchment .br-s .nm{font-size:1.05em}
.theme-parchment .br-champ .br-box{border-style:double;border-width:calc(var(--bw)*3)}
.theme-parchment .sx-frames .fm i.x,.theme-parchment .sx-frames .fm i.sp{color:${OX}}
`,
};
