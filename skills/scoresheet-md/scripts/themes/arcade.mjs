// Arcade: a neon cabinet scoreboard. Midnight violet, cyan grid, hot magenta leader,
// Press Start 2P for the heading, Chakra Petch for words, Share Tech Mono for figures.

const NIGHT = '#0b0922';
const CYAN = '#22e6ff';
const PINK = '#ff2fb3';
const GOLD = '#ffe14a';

export default {
  id: 'arcade',
  label: 'Arcade neon',
  mood: 'High-score screen: midnight violet, glowing cyan lines, a magenta leader.',
  fonts: ['Press+Start+2P', 'Chakra+Petch:wght@500;600;700', 'Share+Tech+Mono'],
  css: `
.theme-arcade{--ink:#e9f3ff;--paper:${NIGHT};--line:rgba(34,230,255,.55);--bw:.28mm;--hbg:#17104a;--hfg:${CYAN};--rbg:#10093a;--rfg:#f2f7ff;--tbg:#241063;--tfg:${GOLD};--lbg:${PINK};--lfg:#ffffff;--zebra:rgba(120,90,255,.09);
  --fd:"Press Start 2P","Courier New",monospace;--fb:"Chakra Petch","Segoe UI","Noto Sans Arabic","Noto Sans JP",sans-serif;--fn:"Share Tech Mono",ui-monospace,Menlo,monospace;--fh:"Chakra Petch",sans-serif;
  --pad:calc(var(--k)*9mm);
  background:repeating-linear-gradient(0deg,rgba(255,255,255,.03) 0 .25mm,transparent .25mm .75mm),radial-gradient(120% 55% at 50% 0%,#3a1384 0%,#1a0c53 38%,${NIGHT} 75%);
  box-shadow:inset 0 0 0 calc(var(--k)*2mm) ${NIGHT},inset 0 0 0 calc(var(--k)*2.5mm) ${CYAN},inset 0 0 calc(var(--k)*6mm) rgba(34,230,255,.35)}
.theme-arcade .card-head{margin-bottom:calc(var(--k)*5mm)}
.theme-arcade .card-kicker{font-family:var(--fh);font-weight:700;font-size:.9em;letter-spacing:.3em;text-transform:uppercase;color:${CYAN};text-shadow:0 0 .6em ${CYAN};margin-bottom:1em}
.theme-arcade .card-title{font-size:1.2em;line-height:1.55;text-transform:uppercase;color:${GOLD};text-shadow:.12em .12em 0 ${PINK},0 0 .9em rgba(255,47,179,.6)}
.theme-arcade .card-foot{margin-top:calc(var(--k)*4mm);font-family:var(--fh);font-weight:600;font-size:.88em;letter-spacing:.22em;text-transform:uppercase;color:${CYAN};text-align:center;text-shadow:0 0 .5em rgba(34,230,255,.7)}
.theme-arcade .sx td{color:#fff;text-shadow:0 0 .5em rgba(34,230,255,.45)}
.theme-arcade .sx thead th{text-transform:uppercase;letter-spacing:.14em;text-shadow:0 0 .6em rgba(34,230,255,.7)}
.theme-arcade .sx tbody th,.theme-arcade .sx tfoot th{font-weight:600;letter-spacing:.04em}
.theme-arcade .sx .sub,.theme-arcade .sx tfoot td{text-shadow:0 0 .6em rgba(255,225,74,.65)}
.theme-arcade .sx .lead{box-shadow:0 0 1.2em rgba(255,47,179,.8);text-shadow:none}
.theme-arcade .br-s.win{box-shadow:0 0 .9em rgba(255,47,179,.65)}
.theme-arcade .br-h{color:${CYAN};text-shadow:0 0 .6em ${CYAN}}
.theme-arcade .br-box{background:#10093a}
.theme-arcade .sx-frames .fm i.x,.theme-arcade .sx-frames .fm i.sp{color:${PINK};text-shadow:0 0 .6em ${PINK}}
.theme-arcade .sx-tally .tg{stroke:${CYAN};filter:drop-shadow(0 0 .25em ${CYAN})}
`,
};
