// Clubhouse: a country-club scorecard. Ivory stock, racing green, brass rules,
// Playfair Display for the heading and Cormorant for the figures.

const GREEN = '#143d2b';
const BRASS = '#b08d3c';
const IVORY = '#f6f2e4';

export default {
  id: 'clubhouse',
  label: 'Country-club classic',
  mood: 'Ivory card, racing green and brass rules. Quiet money, polished shoes.',
  fonts: ['Playfair+Display:ital,wght@0,600;0,800;1,600', 'Cormorant+Garamond:wght@500;600;700', 'Cormorant+SC:wght@600;700'],
  css: `
.theme-clubhouse{--ink:#173223;--paper:${IVORY};--line:#2d5a43;--bw:.22mm;--hbg:${GREEN};--hfg:#ecdca2;--rbg:#ece5cc;--rfg:#173223;--tbg:#e6d9a8;--tfg:${GREEN};--lbg:#d6bf6c;--lfg:${GREEN};--zebra:rgba(20,61,43,.05);
  --fd:"Playfair Display","Iowan Old Style",Georgia,"Noto Naskh Arabic","Noto Serif JP",serif;--fb:"Cormorant Garamond","Iowan Old Style",Georgia,"Noto Naskh Arabic","Noto Serif JP",serif;--fn:var(--fb);--fh:"Cormorant SC","Cormorant Garamond",Georgia,serif;
  --pad:calc(var(--k)*10mm);
  background-image:radial-gradient(120% 90% at 50% 0%,#fffdf5 0%,${IVORY} 60%,#eee6cf 100%);
  box-shadow:inset 0 0 0 calc(var(--k)*3.4mm) ${IVORY},inset 0 0 0 calc(var(--k)*3.9mm) ${GREEN},inset 0 0 0 calc(var(--k)*4.8mm) ${IVORY},inset 0 0 0 calc(var(--k)*5.1mm) ${BRASS}}
.theme-clubhouse .card-head{text-align:center;padding-bottom:calc(var(--k)*3mm);margin-bottom:calc(var(--k)*4mm);border-bottom:calc(var(--k)*1.1mm) double ${BRASS}}
.theme-clubhouse .card-kicker{font-family:var(--fh);font-weight:700;font-size:.95em;letter-spacing:.28em;text-transform:uppercase;color:#8a6a1c;margin-bottom:.5em}
.theme-clubhouse .card-title{font-weight:800;font-size:2.15em;line-height:1.08;letter-spacing:.005em;color:${GREEN}}
.theme-clubhouse .card-foot{margin-top:calc(var(--k)*3.5mm);padding-top:calc(var(--k)*2mm);border-top:.25mm solid ${BRASS};text-align:center;font-style:italic;font-weight:600;font-size:1.05em;color:#3f5f4d}
.theme-clubhouse .sx td{font-weight:700}
.theme-clubhouse .sx thead th{letter-spacing:.14em;text-transform:uppercase;font-size:.78em;font-weight:700}
.theme-clubhouse .sx tbody th,.theme-clubhouse .sx tfoot th{font-size:1.12em;font-weight:700}
.theme-clubhouse .sx tfoot th{font-family:var(--fh);letter-spacing:.14em;text-transform:uppercase;font-size:.92em}
.theme-clubhouse .sx-golf tr.par th{font-family:var(--fh);letter-spacing:.14em;text-transform:uppercase}
.theme-clubhouse .br-h{color:${GREEN};letter-spacing:.2em;border-bottom:.35mm solid ${BRASS}}
.theme-clubhouse .br-s.win{background:#d6bf6c;color:${GREEN}}
.theme-clubhouse .br-champ .br-box{box-shadow:0 0 0 .35mm ${IVORY},0 0 0 .7mm ${BRASS}}
.theme-clubhouse .sx-frames .fm i.x,.theme-clubhouse .sx-frames .fm i.sp{color:#8a6a1c}
`,
};
