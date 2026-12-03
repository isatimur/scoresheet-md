// Broadcast: a sports-TV graphics package. Cold white stock, navy chyron with a slanted edge,
// signal red leader, Barlow Condensed in heavy italic caps for everything that shouts.

const NAVY = '#0a1530';
const RED = '#e4002b';
const YELLOW = '#ffd400';

export default {
  id: 'broadcast',
  label: 'Sports broadcast bold',
  mood: 'Live-match graphics: navy chyron, a red tab, heavy italic caps, big numbers.',
  fonts: ['Barlow+Condensed:ital,wght@0,500;0,600;0,700;1,800;1,900', 'Barlow+Semi+Condensed:wght@500;600;700'],
  css: `
.theme-broadcast{--ink:${NAVY};--paper:#f1f4f9;--line:#b9c3d6;--bw:.25mm;--hbg:${NAVY};--hfg:#ffffff;--rbg:#ffffff;--rfg:${NAVY};--tbg:${NAVY};--tfg:${YELLOW};--lbg:${RED};--lfg:#ffffff;--zebra:#e4e9f2;
  --fd:"Barlow Condensed","Arial Narrow","Helvetica Neue",sans-serif;--fb:"Barlow Semi Condensed","Arial Narrow","Helvetica Neue","Noto Sans Arabic","Noto Sans JP",sans-serif;--fn:"Barlow Condensed","Arial Narrow",sans-serif;--fh:"Barlow Condensed","Arial Narrow",sans-serif;
  --pad:calc(var(--k)*7mm);
  border-top:calc(var(--k)*3mm) solid ${RED}}
.theme-broadcast .card-head{position:relative;margin:calc(var(--pad)*-1) calc(var(--pad)*-1) calc(var(--k)*4.5mm);padding:calc(var(--pad) + var(--k)*2mm) var(--pad) calc(var(--k)*5.5mm);background:${NAVY};color:#fff;
  clip-path:polygon(0 0,100% 0,100% 100%,calc(100% - var(--k)*9mm) calc(100% - var(--k)*3.2mm),0 calc(100% - var(--k)*3.2mm))}
.theme-broadcast .card-head::before{content:"";position:absolute;inset-block:0;inset-inline-start:0;width:calc(var(--k)*2.4mm);background:${RED}}
.theme-broadcast .card-kicker{font-family:var(--fh);font-weight:700;font-size:1em;letter-spacing:.22em;text-transform:uppercase;color:${YELLOW};margin-bottom:.35em}
.theme-broadcast .card-title{font-weight:900;font-style:italic;font-size:2.9em;line-height:.92;text-transform:uppercase;letter-spacing:.005em;color:#fff}
.theme-broadcast .card-foot{margin-top:calc(var(--k)*3.5mm);padding:.5em .9em;background:${NAVY};color:#fff;font-family:var(--fh);font-weight:700;font-style:italic;text-transform:uppercase;letter-spacing:.14em;font-size:.95em;
  border-inline-start:calc(var(--k)*2.4mm) solid ${RED}}
.theme-broadcast .sx td{font-weight:800;font-style:italic;font-size:1.55em}
.theme-broadcast .sx thead th{font-style:italic;text-transform:uppercase;letter-spacing:.12em;font-size:.9em;font-weight:800}
.theme-broadcast .sx tbody th,.theme-broadcast .sx tfoot th{font-family:var(--fh);font-weight:800;font-style:italic;text-transform:uppercase;letter-spacing:.04em;font-size:1.12em}
.theme-broadcast .sx .sub{font-size:1.45em}
.theme-broadcast .sx tfoot td{font-size:1.9em}
.theme-broadcast .sx-golf tr.par th,.theme-broadcast .sx-golf tr.par td{background:#d3dbea;color:${NAVY}}
.theme-broadcast .br-h{font-style:italic;font-weight:800;color:${NAVY};border-bottom:calc(var(--bw)*2) solid ${RED}}
.theme-broadcast .br-s .nm{font-weight:800;font-style:italic;text-transform:uppercase}
.theme-broadcast .br-s.win{background:${RED}}
.theme-broadcast .br-s.win .sc{background:${NAVY};color:${YELLOW}}
.theme-broadcast .br-champ .br-box{border-color:${NAVY};background:${NAVY}}
.theme-broadcast .br-champ .br-s.win{background:${NAVY};color:${YELLOW}}
.theme-broadcast .sx-frames .fm i.x,.theme-broadcast .sx-frames .fm i.sp{color:${RED}}
.theme-broadcast .sx-league tr.first td,.theme-broadcast .sx-league tr.first th{background:${RED};color:#fff}
`,
};
