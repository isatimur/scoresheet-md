// Shared structure for every theme: the page, the cells, the tables, the bracket.
// Themes set CSS variables (colours, fonts, line widths) and add their own decoration.
//
// Variables a theme can set on .theme-<id>:
//   --ink --paper --line --bw           text, background, grid lines, line width
//   --hbg --hfg --rbg --rfg             header row and row-label colours
//   --tbg --tfg --lbg --lfg --zebra     total cells, leader cells, alternate rows
//   --fd --fb --fn --fh                 display, body, number and header fonts
//   --pad                               padding of the whole sheet

export const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%}
body{background:#d8d8d3;min-height:100vh;display:flex;flex-wrap:wrap;gap:40px;justify-content:center;align-items:flex-start;padding:40px 16px}
.page{position:relative;flex:none;width:var(--pw);height:var(--ph);display:grid;grid-template-columns:repeat(var(--cx),minmax(0,1fr));grid-template-rows:repeat(var(--cy),minmax(0,1fr));background:#fff;overflow:hidden;
  box-shadow:0 1px 2px rgba(0,0,0,.1),0 16px 40px rgba(0,0,0,.18)}
.page.cut-h::before{content:"";position:absolute;inset-inline:0;top:50%;border-top:.3mm dashed #8c8c8c;z-index:5;pointer-events:none}
.page.cut-v::after{content:"";position:absolute;inset-block:0;left:50%;border-left:.3mm dashed #8c8c8c;z-index:5;pointer-events:none}
.card{--ink:#111;--paper:#fff;--line:#9a9a9a;--bw:.25mm;--hbg:#eee;--hfg:var(--ink);--rbg:transparent;--rfg:var(--ink);--tbg:#eee;--tfg:var(--ink);--lbg:#ffe9a6;--lfg:var(--ink);--zebra:transparent;--g:2.4em;
  --fd:Georgia,serif;--fb:system-ui,sans-serif;--fn:var(--fb);--fh:var(--fb);--pad:calc(var(--k)*8mm);
  position:relative;min-width:0;min-height:0;display:flex;flex-direction:column;overflow:hidden;color:var(--ink);background:var(--paper);font-family:var(--fb);
  font-size:calc(var(--k)*var(--scale,1)*10pt);line-height:1.25;padding:var(--pad);overflow-wrap:anywhere}
.card-head{flex:none}
.card-title{font-family:var(--fd)}
.card-body{flex:1 1 auto;min-height:0;overflow:hidden;display:flex;flex-direction:column}
.card-foot{flex:none}
.nm{display:block}

.sx{width:100%;flex:none;border-collapse:collapse;table-layout:fixed;font-family:var(--fn);height:min(100%,calc(var(--rows) * var(--rh,3.1em)))}
.sx th,.sx td{border:var(--bw) solid var(--line);padding:.12em .3em;text-align:center;vertical-align:middle;overflow:hidden;line-height:1.15;overflow-wrap:normal;word-break:keep-all;font-variant-numeric:lining-nums}
.sx td{white-space:nowrap}
.sx td:empty::before{content:"\\200b"}
.sx .nm{overflow-wrap:anywhere}
.sx thead .nm{overflow-wrap:break-word}
.sx-grid.dense thead .nm{font-size:calc(.8em*var(--fit,1));letter-spacing:0}
.sx thead th{background:var(--hbg);color:var(--hfg);font-family:var(--fh);font-weight:700;font-size:.82em;line-height:1.1}
.sx tbody th,.sx tfoot th{background:var(--rbg);color:var(--rfg);text-align:start;font-family:var(--fb);font-weight:600;padding-inline:.5em}
.sx thead th.corner{text-align:start;padding-inline:.5em}
.sx td{font-size:1.3em;font-variant-numeric:lining-nums tabular-nums}
.sx.writein thead th{height:3.4em}
.sx tbody tr:nth-child(even) td{background:var(--zebra)}
.sx .sub,.sx tfoot td,.sx tfoot th{background:var(--tbg);color:var(--tfg);font-weight:700}
.sx thead th.sub{background:var(--hbg);color:var(--hfg)}
.sx tfoot td{font-size:1.45em}
.sx .lead{background:var(--lbg);color:var(--lfg)}
.sx .void{background:none!important;border:0}
.sx .c-label{width:var(--lw,15%)}
.sx .c-sub{width:var(--sw,8.5%)}
.sx small.mx{display:block;font-weight:400;opacity:.7;font-size:.75em;line-height:1.1}
.sx .rn{display:inline}

.sx-grid{--lw:19%;--rh:3.5em}
.sx-grid.sx-named{--lw:28%}
.sx-grid tbody th{font-size:.95em}
.sx-stack{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;gap:1.4em}
.sx-block{flex:1 1 0;min-height:0}
.sx-block .sx{height:min(100%,calc(var(--rows) * var(--rh,3em)))}
.sx-golf{--lw:15%;--sw:9%;--rh:3em}
.sx-golf td{font-size:1.2em}
.sx-golf td.sub{font-size:1.1em}
.sx-golf th,.sx-golf td{padding-inline:.05em}
.sx-golf thead th{font-size:.74em}
.sx-golf tbody th{padding-inline:.35em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sx-golf tr.par th,.sx-golf tr.par td{background:var(--tbg);color:var(--tfg);font-weight:600}
.sx-golf tr.par td{font-size:1.15em}
.sx-golf td.topar{font-size:1em}
.sx-league{--rh:3.4em}
.sx-league td{font-size:1.1em;padding-inline:.1em}
.sx-league thead th{white-space:nowrap;padding-inline:.1em}
.sx-league td.sub{font-size:1.25em}
.sx-league .c-pos{width:7%}
.sx-league .c-team{width:25%}
.sx-league .c-n{width:8%}
.sx-league .c-diff{width:11%}
.sx-league .c-pts{width:10%}
.sx-league td.pos{font-weight:700;background:var(--rbg)}
.sx-league tr.first td,.sx-league tr.first th{background:var(--lbg);color:var(--lfg)}
.sx-frames{--lw:15%;--sw:9%;--rh:7em}
.sx-frames td.fr{padding:0;vertical-align:top;font-size:1.35em}
.sx-frames td.sub{font-size:1.7em}
.sx-frames .fm{display:flex;justify-content:flex-end}
.sx-frames .fm i{font-style:normal;font-weight:700;flex:0 0 46%;min-width:0;height:1.9em;line-height:1.9em;text-align:center;font-size:1.15em;border-inline-start:var(--bw) solid var(--line);border-bottom:var(--bw) solid var(--line)}
.sx-frames .fs{padding-top:.35em;font-size:1.25em;font-weight:600;text-align:center;font-variant-numeric:lining-nums tabular-nums}
.sx-tally{--lw:20%;--sw:15%;--rh:4.2em}
.sx-tally td.tc{text-align:start;padding:.3em .6em;vertical-align:middle}
.sx-tally .tm{display:inline-flex;flex-wrap:wrap;gap:.2em .55em;align-items:center;vertical-align:middle;max-width:calc(100% - 2.4em)}
.sx-tally.multi .tm{max-width:100%}
.sx-tally .tg{height:1.5em;width:auto;stroke:currentColor;fill:none;stroke-width:1.7;stroke-linecap:round}
.sx-tally .tn{float:inline-end;font-size:1.3em;font-variant-numeric:lining-nums}

.br{flex:1 1 auto;min-height:0;display:grid;grid-template-columns:repeat(var(--cols),minmax(0,1fr));column-gap:var(--g);font-family:var(--fn)}
.br-col{display:flex;flex-direction:column;min-height:0;min-width:0}
.br-h{flex:none;font-family:var(--fh);font-size:.78em;font-weight:700;letter-spacing:.08em;text-transform:uppercase;text-align:center;padding-bottom:.55em;margin-bottom:.4em;border-bottom:var(--bw) solid var(--line)}
.br-ms{flex:1 1 auto;min-height:0;display:flex;flex-direction:column}
.br-m{flex:1 1 0;min-height:0;display:flex;align-items:center;position:relative;padding:.18em 0}
.br-box{position:relative;width:100%;border:var(--bw) solid var(--line);background:var(--rbg)}
.br-s{display:flex;align-items:stretch;min-height:1.95em}
.br-s+.br-s{border-top:var(--bw) solid var(--line)}
.br-s .nm{flex:1 1 auto;min-width:0;padding:.3em .5em;align-self:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-family:var(--fb)}
.br-s .sc{flex:none;width:2.2em;display:flex;align-items:center;justify-content:center;border-inline-start:var(--bw) solid var(--line);font-size:1.15em;font-variant-numeric:lining-nums tabular-nums}
.br-s.win{background:var(--lbg);color:var(--lfg);font-weight:700}
.br-s.win .sc{background:rgba(0,0,0,.2);color:inherit}
.br-champ .br-box{border-width:calc(var(--bw)*2)}
.br-champ .br-s{min-height:2.6em}
.br-champ .br-s .nm{font-size:1.1em}
.br-col:not(.br-champ) .br-m::after{content:"";position:absolute;top:50%;inset-inline-start:100%;width:calc(var(--g)/2);border-top:var(--bw) solid var(--line)}
.br-col:not(.br-champ):not(.br-last) .br-m:nth-child(odd)::before{content:"";position:absolute;top:50%;bottom:0;inset-inline-start:calc(100% + var(--g)/2);border-inline-start:var(--bw) solid var(--line)}
.br-col:not(.br-champ):not(.br-last) .br-m:nth-child(even)::before{content:"";position:absolute;top:0;bottom:50%;inset-inline-start:calc(100% + var(--g)/2);border-inline-start:var(--bw) solid var(--line)}
.br-col+.br-col .br-box::before{content:"";position:absolute;top:50%;inset-inline-end:100%;width:calc(var(--g)/2);border-top:var(--bw) solid var(--line)}

.preview{display:flex;flex-direction:column;align-items:center;gap:12px}
.preview .page{zoom:.5}
.preview figcaption{font:500 14px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#26282c}
.preview figcaption span{color:#5f6368;font-weight:400}
@media print{
  html,body{width:var(--page-w);height:var(--page-h)}
  body{background:none;padding:0;display:block;min-height:0}
  .page{box-shadow:none;break-after:page}
}`;
