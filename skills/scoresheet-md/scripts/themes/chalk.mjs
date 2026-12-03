// Chalk: a pub quiz blackboard. Slate green, chalk white and yellow, a scuffed oak frame,
// Caveat Brush for the heading and Patrick Hand for everything written on the board.

const SLATE = '#25332e';
const CHALK = '#f4f1e6';
const YELLOW = '#f5d86b';

export default {
  id: 'chalk',
  label: 'Chalkboard pub quiz',
  mood: 'Slate board in an oak frame. Chalk lines, chalk lettering, a quiz night chat.',
  fonts: ['Caveat+Brush', 'Patrick+Hand'],
  css: `
.theme-chalk{--ink:${CHALK};--paper:${SLATE};--line:rgba(244,241,230,.6);--bw:.4mm;--hbg:transparent;--hfg:${YELLOW};--rbg:transparent;--rfg:${CHALK};--tbg:rgba(245,216,107,.14);--tfg:${YELLOW};--lbg:${YELLOW};--lfg:#1f2b27;--zebra:rgba(255,255,255,.035);
  --fd:"Caveat Brush","Segoe Print","Bradley Hand",cursive;--fb:"Patrick Hand","Segoe Print","Bradley Hand","Noto Sans Arabic","Noto Sans JP",cursive;--fn:var(--fb);--fh:"Caveat Brush","Patrick Hand",cursive;
  --pad:calc(var(--k)*11mm);
  border:calc(var(--k)*4mm) solid transparent;
  background:radial-gradient(60% 40% at 18% 22%,rgba(255,255,255,.07),transparent 70%),radial-gradient(50% 35% at 82% 70%,rgba(255,255,255,.055),transparent 70%),linear-gradient(${SLATE},${SLATE}) padding-box,
    repeating-linear-gradient(90deg,#8b6038 0 .9mm,#7b5230 .9mm 1.7mm,#6c4627 1.7mm 2.2mm,#82582f 2.2mm 3.4mm) border-box;
  box-shadow:inset 0 0 calc(var(--k)*8mm) rgba(0,0,0,.5)}
.theme-chalk .card-head{text-align:center;margin-bottom:calc(var(--k)*4mm)}
.theme-chalk .card-kicker{font-family:var(--fb);font-size:1.15em;letter-spacing:.12em;text-transform:uppercase;color:${YELLOW};margin-bottom:.2em}
.theme-chalk .card-title{font-size:3.1em;line-height:.98;color:#fff;text-shadow:.03em .03em .05em rgba(255,255,255,.35);text-decoration:underline wavy rgba(245,216,107,.8);text-decoration-thickness:.05em;text-underline-offset:.16em}
.theme-chalk .card-foot{margin-top:calc(var(--k)*3.5mm);text-align:center;font-size:1.25em;color:${CHALK};opacity:.9}
.theme-chalk .sx{border-collapse:separate;border-spacing:0}
.theme-chalk .sx td{font-size:1.5em;color:#fff}
.theme-chalk .sx thead th{font-size:1.15em;font-weight:400;letter-spacing:.04em}
.theme-chalk .sx tbody th,.theme-chalk .sx tfoot th{font-size:1.2em;font-weight:400}
.theme-chalk .sx th,.theme-chalk .sx td{border-style:solid;border-width:0 0 var(--bw) 0;border-color:rgba(244,241,230,.5)}
.theme-chalk .sx td+td,.theme-chalk .sx td+th,.theme-chalk .sx th+td,.theme-chalk .sx th+th{border-inline-start:var(--bw) dashed rgba(244,241,230,.4)}
.theme-chalk .sx .void{border:0}
.theme-chalk .sx .lead{background:${YELLOW};color:#1f2b27;border-radius:.35em}
.theme-chalk .sx tfoot td{font-size:1.8em}
.theme-chalk .sx-league td{font-size:1.15em}
.theme-chalk .br-h{font-size:1.15em;letter-spacing:.06em;font-weight:400;color:${YELLOW}}
.theme-chalk .br-box{border-radius:.5em;background:rgba(255,255,255,.04)}
.theme-chalk .br-s.win{background:${YELLOW};color:#1f2b27;font-weight:400}
.theme-chalk .sx-frames .fm i.x,.theme-chalk .sx-frames .fm i.sp{color:${YELLOW}}
.theme-chalk .sx-tally .tg{stroke-width:2}
`,
};
