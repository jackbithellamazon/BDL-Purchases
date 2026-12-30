/* BDL Purchases - the colours and layout of Sub & Save and Risk, as they were in A2AOA. Used on those two pages only */
const BUYLOOK=`*{margin:0;padding:0;box-sizing:border-box}
:host{
  --bg:#060708;--surface:#0b0c0e;--card:#111216;--raise:#181a1f;
  --line:#1e2025;--line2:#2e3138;
  --text:#f6f7fa;--text2:#d3d7de;--mute:#b3b9c5;
  --green:#1fe07f;--green-d:#0fb562;--red:#ff3355;--red-d:#dd1a40;
  --blue:#4d7cff;--blue-d:#2f5bf0;--amber:#ffaa2b;--teal:#00dcc2;
  --orange:#ff6a2b;--purple:#a05cff;--pink:#ff5c8a;--ink:#ffffff;
  --acc:#4d7cff;
  --strong:#ffffff;--chipfg:#0a0b0d;--thead:#14151a;--bar:#0a0b0e;
  --zebra:rgba(255,255,255,.013);--rowhover:rgba(255,255,255,.035);
  --shadow:0 8px 30px rgba(0,0,0,.25);--shadow2:0 10px 34px rgba(0,0,0,.3);--overlay:rgba(0,0,0,.85);
  --dm:system-ui,-apple-system,BlinkMacSystemFont,'Helvetica Neue',Arial,sans-serif;--mono:system-ui,-apple-system,BlinkMacSystemFont,'Helvetica Neue',Arial,sans-serif;
  --r:12px;--tr:.15s cubic-bezier(.4,0,.2,1);
  color-scheme:dark;
}
::selection{background:rgba(77,124,255,.4);color:var(--strong)}
::-webkit-scrollbar{width:8px;height:8px}
::-webkit-scrollbar-track{background:transparent}
::-webkit-scrollbar-thumb{background:var(--line2);border-radius:4px}
button{font-family:var(--dm);font-size:13px;cursor:pointer;touch-action:manipulation}
:is(button,input,select,textarea):focus-visible{outline:2px solid var(--blue);outline-offset:1px;border-radius:7px}
.cv-red{--cv:var(--red)}
.cv-green{--cv:var(--green)}
.cv-blue{--cv:var(--blue)}
.cv-amber{--cv:var(--amber)}
.cv-teal{--cv:var(--teal)}
.cv-purple{--cv:var(--purple)}
@keyframes fu{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
@keyframes flash{0%,100%{box-shadow:none}30%,70%{box-shadow:0 0 0 2px var(--amber)}}
.flash{animation:flash 1.5s ease 2}
.pagehead{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;margin-bottom:13px; padding-bottom:11px;border-bottom:1px solid var(--line);flex-wrap:wrap}
.ph-l h1{font-size:22px;font-weight:800;letter-spacing:-.3px;color:var(--strong)}
.ph-l .sub{font-size:13px;color:var(--mute);margin-top:4px;max-width:560px}
.ph-r{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.page{display:none}
.page.on{display:block;animation:fu .15s}
.btn{display:inline-flex;align-items:center;gap:8px;padding:8px 16px;border-radius:9px;border:1px solid var(--line2); background:var(--card);color:var(--text2);font-weight:700;transition:all var(--tr);white-space:nowrap}
.btn:hover{color:var(--strong);border-color:var(--mute);background:var(--raise)}
.btn:active{transform:scale(.96)}
.btn.pri{background:var(--acc);border-color:transparent;color:var(--chipfg)}
.btn.pri:hover{filter:brightness(1.12)}
.btn.go{background:var(--green);border-color:transparent;color:var(--chipfg)}
.btn.go:hover{background:var(--green-d);color:#fff}
.btn.bad{background:var(--card);color:var(--red);border-color:rgba(255,51,85,.4)}
.btn.bad:hover{background:var(--red);color:#fff;border-color:transparent}
.btn.sm{padding:6px 12px;font-size:12px;border-radius:9px}
.btn.xs{padding:4px 8px;font-size:11px;border-radius:7px}
.chip{display:inline-flex;align-items:center;font-size:11px;font-weight:800;letter-spacing:.4px;text-transform:uppercase; padding:4px 8px;border-radius:7px;background:var(--cv,var(--raise));color:var(--chipfg);white-space:nowrap}
.chip.line{background:transparent;color:var(--cv,var(--text2));box-shadow:inset 0 0 0 1px var(--cv,var(--line2))}
.mono{font-family:var(--mono)}
.card{background:var(--card);border:1px solid var(--line);border-radius:var(--r)}
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(146px,1fr));gap:8px;margin-bottom:13px}
.seg{display:inline-flex;background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:4px;gap:2px}
.seg button{padding:8px 12px;border:none;background:none;color:var(--text2);font-weight:700;font-size:13px;border-radius:9px}
.seg button:hover{color:var(--strong)}
.seg button.on{background:var(--raise);color:var(--strong);box-shadow:inset 0 0 0 1px var(--line2)}
.seg button i{font-style:normal;font-size:11px;font-weight:800;margin-left:6px;padding:2px 8px;border-radius:9px;background:var(--bg);color:var(--text2)}
.seg button.on i{background:var(--blue);color:#fff}
.empty{padding:12px 16px;border:1px dashed var(--line2);border-radius:12px;color:var(--text2);font-size:13px}
input.fld,select.fld,textarea.fld{width:100%;padding:8px 12px;background:var(--bg);border:1px solid var(--line2); border-radius:9px;color:var(--text);font-family:var(--dm);font-size:13px;transition:border-color var(--tr)}
input.fld:focus,select.fld:focus,textarea.fld:focus{outline:none;border-color:var(--blue);box-shadow:0 0 0 3px rgba(77,124,255,.15)}
.lbl{display:block;font-size:11px;font-weight:800;letter-spacing:.6px;text-transform:uppercase;color:var(--text2);margin-bottom:5px}
.toast{position:fixed;bottom:52px;right:20px;padding:12px 16px;border-radius:12px;font-size:13px;font-weight:700;z-index:999; opacity:0;transform:translateY(8px);transition:all .2s;color:var(--chipfg);box-shadow:0 16px 50px rgba(0,0,0,.6);pointer-events:none}
.toast.show{opacity:1;transform:none}
.toast.ok{background:var(--green-d)}
.toast.bad{background:var(--red-d)}
.mbg{display:none;position:fixed;inset:0;background:var(--overlay);backdrop-filter:blur(8px);z-index:500;align-items:center;justify-content:center}
.mbg.open{display:flex;animation:fu .14s}
.modal{background:var(--surface);border:1px solid var(--line2);border-radius:16px;max-width:520px;width:92%;max-height:90vh;overflow-y:auto; box-shadow:0 30px 90px rgba(0,0,0,.85)}
.mhd{display:flex;justify-content:space-between;align-items:center;padding:12px 16px;border-bottom:1px solid var(--line);background:var(--card);border-radius:16px 16px 0 0}
.mhd b{font-size:15px;font-weight:800}
.mx{background:var(--raise);border:none;color:var(--mute);width:28px;height:28px;border-radius:9px;font-size:16px}
.mx:hover{background:rgba(255,51,85,.2);color:var(--red)}
.mbody{padding:16px 16px}
.g2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.dot{display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--cv,var(--line2))}
.rk-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(158px,1fr));gap:8px;margin-bottom:12px}
.rk-kpi{background:var(--card);border:1px solid var(--line);border-top:3px solid var(--rkc,var(--line2)); border-radius:12px;padding:8px 12px}
.rk-kpi b{display:block;font-size:22px;font-weight:800;color:var(--rkc,var(--text));font-variant-numeric:tabular-nums;line-height:1.15}
.rk-kpi span{display:block;font-size:11px;font-weight:700;letter-spacing:.4px;text-transform:uppercase;color:var(--text2);margin-top:1px}
.rk-kpi small{display:block;font-size:12px;color:var(--text2);margin-top:3px}
.rk-warn{display:flex;gap:8px;align-items:flex-start;background:var(--card);border:1px solid var(--line); border-left:3px solid var(--amber);border-radius:12px;padding:8px 12px;margin-bottom:10px;font-size:13px;color:var(--text2)}
.rk-warn b{color:var(--strong)}
.rk-warn.bad{border-left-color:var(--red)}
.rk-warn .btn{margin-left:auto;flex:0 0 auto}
.rk-wrap{display:grid;grid-template-columns:232px minmax(0,1fr);gap:12px;align-items:start}
.rk-rail{display:flex;flex-direction:column;gap:4px;position:sticky;top:8px}
.rk-band{display:grid;grid-template-columns:8px minmax(0,1fr) auto;gap:8px;align-items:center;text-align:left; background:var(--card);border:1px solid var(--line);border-radius:12px;padding:8px 12px;color:var(--text2); font-family:var(--dm);font-size:13px;font-weight:700;cursor:pointer;transition:border-color var(--tr),background var(--tr)}
.rk-band:hover{border-color:var(--line2);background:var(--raise)}
.rk-band[aria-pressed="true"]{border-color:var(--rkc,var(--acc));background:var(--raise);color:var(--strong)}
.rk-band i{width:8px;height:8px;border-radius:50%;background:var(--rkc,var(--line2));font-style:normal}
.rk-band .rk-bn{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rk-band .rk-bc{font-variant-numeric:tabular-nums;font-size:15px;font-weight:800;color:var(--strong)}
.rk-band .rk-bv{grid-column:2/4;font-size:12px;font-weight:700;color:var(--text2);font-variant-numeric:tabular-nums}
.rk-row{background:var(--card);border:1px solid var(--line);border-left:3px solid var(--rkc,var(--line2)); border-radius:var(--r);margin-bottom:8px;transition:border-color var(--tr),background var(--tr)}
.rk-row{border-left-width:4px}
.rk-row:hover{border-color:var(--line2);border-left-color:var(--rkc,var(--line2))}
.rk-head{display:grid;gap:12px;align-items:center;padding:12px 14px;cursor:pointer; grid-template-columns:96px 60px minmax(0,1fr) auto auto 26px; grid-template-areas:"dl thumb pi val acts chev"}
.rk-dl{grid-area:dl}
.rk-dl .n{font-size:14px;font-weight:800;letter-spacing:.04em;color:var(--rkc,var(--text));white-space:nowrap}
.rk-dl .d{font-size:13px;font-weight:600;color:var(--text);margin-top:3px;white-space:nowrap}
.rk-thumb{grid-area:thumb;width:60px;height:60px;border-radius:9px;background:#fff;border:1px solid var(--line); display:flex;align-items:center;justify-content:center;overflow:hidden}
.rk-thumb img{width:100%;height:100%;object-fit:contain;padding:3px}
.rk-thumb svg{width:22px;height:22px;stroke:#94a3b8;fill:none;stroke-width:1.6}
.rk-pi{grid-area:pi;min-width:0}
.rk-pn{font-size:14px;color:var(--strong);font-weight:600;line-height:1.4; display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.rk-chips{display:flex;gap:4px;flex-wrap:wrap;margin-top:6px}
.rk-cp{display:inline-flex;align-items:center;gap:4px;background:var(--raise);border:1px solid var(--line); border-radius:7px;padding:4px 8px;font-family:var(--mono);font-size:12px;color:var(--text2);cursor:pointer; transition:border-color var(--tr),color var(--tr)}
.rk-cp:hover{border-color:var(--line2);color:var(--strong)}
.rk-cp .lb{font-family:var(--dm);font-size:11px;font-weight:800;letter-spacing:.4px;text-transform:uppercase;color:var(--text2);opacity:.85}
.rk-cp.done{border-color:var(--green);color:var(--green)}
.rk-cp.acct{cursor:default;border-color:var(--rkt);color:var(--rkt);font-weight:700;background:color-mix(in srgb,var(--rkt) 14%,var(--raise))}
.rk-cp.acct .lb{color:var(--text2);opacity:.9}
.rk-val{grid-area:val;text-align:right;white-space:nowrap}
.rk-val .v{font-size:19px;font-weight:800;color:var(--amber);font-variant-numeric:tabular-nums;letter-spacing:-.01em}
.rk-val .u{font-size:12px;font-weight:600;color:var(--text2);margin-top:3px}
.rk-chev{grid-area:chev;background:none;border:none;color:var(--mute);padding:4px;line-height:0;cursor:pointer}
.rk-chev svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;transition:transform var(--tr)}
.rk-row.open .rk-chev svg{transform:rotate(180deg)}
.rk-acts{grid-area:acts;display:grid;grid-template-columns:repeat(2,minmax(100px,auto));gap:6px}
.rk-acts .btn{height:34px;padding:0 14px;justify-content:center;font-size:13px;font-weight:700;border-radius:9px;white-space:nowrap}
.rk-acts .btn.rk-go{background:var(--green);border-color:transparent;color:#052213}
.rk-acts .btn.rk-go:hover{filter:brightness(1.08);color:#052213}
.rk-flag{display:inline-flex;align-items:center;gap:4px;font-size:11px;font-weight:700;padding:2px 8px;border-radius:7px; background:rgba(255,170,43,.14);color:var(--amber);margin-top:6px}
.rk-flag.bad{background:rgba(255,51,85,.14);color:var(--red)}
.rk-detail{display:none;border-top:1px solid var(--line);padding:12px 12px;background:var(--surface)}
.rk-row.open .rk-detail{display:block}
.rk-dgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}
.rk-dv{font-size:13px;color:var(--text)}
.rk-dk{font-size:11px;font-weight:800;letter-spacing:.5px;text-transform:uppercase;color:var(--text2);opacity:.85;margin-bottom:3px}
.rk-foot{margin-top:14px;padding:12px 12px;border:1px dashed var(--line2);border-radius:12px; font-size:12px;color:var(--text2);line-height:1.6}
.rk-foot b{color:var(--text2)}
@media(max-width:1660px){
.rk-wrap{grid-template-columns:1fr}
.rk-rail{position:static;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px}
.rk-band{padding:8px 12px}
}
@media(max-width:760px){
.rk-rail{display:flex;flex-direction:row;overflow-x:auto;padding-bottom:3px}
.rk-band{flex:0 0 auto;min-width:150px}
}
@media(max-width:1100px) and (min-width:761px){
.rk-head{grid-template-columns:96px 60px minmax(0,1fr) auto 26px; grid-template-areas:"dl thumb pi val chev" "dl thumb acts acts acts"}
.rk-acts{grid-template-columns:repeat(4,auto);justify-content:end}
}
@media(max-width:760px){
.rk-head{grid-template-columns:54px minmax(0,1fr) auto 26px; grid-template-areas:"thumb pi pi chev" "dl dl val val" "acts acts acts acts"}
.rk-acts{grid-template-columns:repeat(2,1fr)}
.rk-val{text-align:left}
.rk-dl{display:flex;gap:6px;align-items:baseline}
.rk-dl .d{margin-top:0}
}
.snsbar{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:0 0 10px}
.saccs{display:grid;grid-template-columns:repeat(auto-fit,minmax(272px,1fr));gap:8px}
.sacc{background:var(--card);border:1px solid var(--line);border-top:3px solid var(--cv,var(--line2)); border-radius:12px;padding:12px 16px;transition:border-color var(--tr)}
.sacc:hover{border-color:var(--line2)}
.sacc-hd{display:flex;justify-content:space-between;align-items:center;gap:8px}
.sacc-hd b{font-size:15px;font-weight:700;color:var(--strong)}
.hf .k{color:var(--text2)!important;opacity:.85}
.hero-act .btn.xs{padding:9px 15px;font-size:13px;border-radius:9px}
.hero .hero-facts{justify-content:flex-start;padding-left:8px;flex:0 0 auto;flex-wrap:nowrap;gap:22px}
@media(max-width:760px){
.hero .hero-facts{flex-wrap:wrap;display:grid;grid-template-columns:1fr 1fr;gap:10px 16px;padding-left:0;width:100%}
}
.feed>div{padding-top:6px;padding-bottom:6px}
.rk-wi{display:inline-flex;color:var(--amber);margin-top:1px}
.rk-warn.bad .rk-wi{color:var(--red)}
.rk-flag svg{flex:0 0 auto}
.pan{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:12px 12px;min-width:0}
.pan-hd{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}
.pan-hd b{font-size:13px;font-weight:800;color:var(--strong)}
.pan-hd span{font-size:11px;color:var(--mute)}
.pan-hd a{font-size:12px;color:var(--acc);font-weight:700;cursor:pointer;padding:6px 8px;margin:-6px -8px;border-radius:7px;display:inline-flex;align-items:center;min-height:30px}
.pan-hd a:hover{background:var(--raise)}
.accrow{display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid var(--line);font-size:12px}
.accrow:last-child{border-bottom:none}
.accrow .d{color:var(--text2);flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.feed{display:flex;flex-direction:column}
.feed>div{display:flex;gap:8px;align-items:flex-start;padding:6px 0;border-bottom:1px solid var(--line);font-size:12px;color:var(--text2)}
.feed>div:last-child{border-bottom:none}
.feed>div>div{min-width:0;flex:1;display:flex;flex-direction:column;gap:1px}
.feed i{display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--cv,var(--mute));margin-top:5px;flex:0 0 auto}
.feed b{color:var(--strong);font-weight:700}
.feed .when{margin-left:auto;color:var(--text2);white-space:nowrap;font-size:11px;padding-left:8px}
.hero{display:flex;align-items:center;gap:16px;background:var(--card);border:1px solid var(--line); border-left:4px solid var(--cv,var(--blue));border-radius:12px;padding:12px 16px;margin-bottom:11px; box-shadow:var(--shadow)}
.hero.urgent{border-left-color:var(--red);background:linear-gradient(90deg,rgba(255,51,85,.08),var(--card) 55%)}
.hero-kick{font-size:11px;font-weight:800;letter-spacing:1px;text-transform:uppercase;color:var(--cv,var(--blue));margin-bottom:3px}
.hero-t{font-family:var(--mono);font-size:19px;font-weight:700;color:var(--strong)}
.hero-t.dm{font-family:var(--dm)}
.hero-s{font-size:13px;color:var(--text2);margin-top:3px}
.hero-facts{display:flex;gap:20px;flex:1;justify-content:center;flex-wrap:wrap}
.hf{min-width:88px}
.hf .k{font-size:11px;font-weight:800;letter-spacing:.6px;text-transform:uppercase;color:var(--mute)}
.hf .v{font-size:14px;font-weight:700;color:var(--text);margin-top:2px;white-space:nowrap;font-variant-numeric:tabular-nums}
.hf.hot .v{color:var(--red)}
.sync{display:flex;align-items:center;gap:8px;font-size:12px;color:var(--mute)}
.hero-act{margin-left:auto;display:flex;gap:8px;flex-wrap:wrap;align-items:center}
a{text-decoration:none}
.hero-s,.empty,.rk-foot,.ph-l .sub,.pan p,.card p{max-width:74ch}
.mono,code,kbd,samp,pre,input.mono,.rk-cp{font-feature-settings:'zero' 0,'ss01' 0;font-variant-numeric:normal}
.btn,a.btn{text-decoration:none!important}
:is(a,button,input,select,textarea):focus-visible{outline:2px solid var(--acc);outline-offset:2px;border-radius:7px}
.rk-kpi b,.rk-val .v,.rk-band .rk-bc,.rk-band .rk-bv,.hf .v,.rk-dl .d{font-variant-numeric:tabular-nums}
.ph-l h1{letter-spacing:-.022em}
.rk-kpi b,.hero-t{letter-spacing:-.018em}
.rk-kpi span,.rk-dk,.lbl,.hero-kick{letter-spacing:.055em}
.hero-s,.ph-l .sub,.rk-foot,.rk-dv{line-height:1.55}
.rk-pn{line-height:1.4}
@media(max-width:760px){
.btn.xs,.btn.sm{min-height:34px;display:inline-flex;align-items:center}
.rk-cp{min-height:32px}
.rk-chev{min-width:36px;min-height:36px}
.seg button,.rk-band{min-height:36px}
.rk-acts{gap:8px}
}
@media(max-width:700px){
.toast{left:12px;right:12px;bottom:calc(104px + env(safe-area-inset-bottom))}
.pagehead{margin-bottom:12px;padding-bottom:10px}
.ph-l h1{font-size:21px}
.ph-r{width:100%}
input.fld,select.fld,textarea.fld{font-size:16px;padding:10px 12px}
.btn{padding:12px 16px}
.btn.sm{padding:8px 12px;font-size:13px}
.btn.xs{padding:12px 12px;font-size:12px}
.kpis{flex-wrap:nowrap;overflow-x:auto;margin:0 -12px 12px;padding:0 12px;scrollbar-width:none}
.kpis::-webkit-scrollbar{display:none}
.hero{flex-wrap:wrap;padding:12px 16px;gap:12px}
.hero-facts{justify-content:flex-start;gap:16px;flex-basis:100%;order:3}
.hero-act{margin-left:0;width:100%;order:4}
.hero-act .btn{flex:1;justify-content:center}
.mbg{align-items:flex-end}
.modal{max-width:100%;width:100%;border-radius:16px 16px 0 0;max-height:88dvh;padding-bottom:env(safe-area-inset-bottom);animation:sheetup .24s cubic-bezier(.32,.72,.33,1)}
.modal::before{content:'';display:block;width:42px;height:4px;border-radius:2px;background:var(--line2);margin:8px auto 2px}
.mhd{border-radius:0;background:transparent}
}
@keyframes sheetup{from{transform:translateY(46%);opacity:.6}to{transform:none;opacity:1}}
.src{display:inline-flex;align-items:center;gap:6px;height:22px;padding:0 8px 0 6px;border-radius:7px;font-size:11px;font-weight:700;letter-spacing:.01em;white-space:nowrap; --sc:var(--mute);background:color-mix(in srgb,var(--sc) 14%,transparent);color:color-mix(in srgb,var(--sc) 52%,var(--ink));box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--sc) 36%,transparent)}
.src.uk{--sc:var(--orange)}
.rk-thumb:has(>svg){background:var(--raise);border-color:var(--line2)}
.rk-thumb svg{width:20px;height:20px;stroke:var(--mute);fill:none;stroke-width:1.6}
.pc{display:flex;align-items:center;gap:12px;min-width:0}
.feed>div{align-items:center}
.snsbar{display:block;margin:0 0 10px}
.sns-ins{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:8px;margin-bottom:10px}
.si{background:var(--card);border:1px solid var(--line);border-top:3px solid var(--cv,var(--line2));border-radius:12px;padding:10px 14px;display:flex;flex-direction:column;gap:2px;min-width:0}
.si>i{font-style:normal;font-size:11px;font-weight:800;letter-spacing:.055em;text-transform:uppercase;color:color-mix(in srgb,var(--cv) 78%,var(--ink))}
.si>b{font-family:var(--mono);font-feature-settings:'zero' 0,'ss01' 0;font-size:17px;font-weight:700;color:var(--strong);letter-spacing:-.01em;line-height:1.25}
.si>span{font-size:12px;color:var(--text2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.si>span b{color:var(--strong);font-weight:700}
.seg.sm{padding:3px;border-radius:9px}
.seg.sm button{padding:6px 10px;font-size:12px;border-radius:7px}
.sns-tl{margin-bottom:10px;padding:12px 12px 10px}
.sns-tl .pan-hd{flex-wrap:wrap;margin-bottom:10px}
.pan-hd .sct-key{display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:11px;font-weight:600;color:var(--text2);margin:0 auto 0 10px}
.sct-key i{display:inline-block;margin-left:8px;flex:0 0 auto}
.sct-key i:first-child{margin-left:0}
.k-add{width:8px;height:8px;background:var(--amber);transform:rotate(45deg);border-radius:1px}
.k-rev{width:18px;height:7px;border-radius:4px;background:var(--purple)}
.k-land{width:10px;height:10px;border-radius:50%;background:var(--teal)}
.k-nx{width:10px;height:10px;border-radius:50%;box-shadow:inset 0 0 0 2px var(--teal);opacity:.8}
.sct{--tlLab:136px;--tlPad:18px;position:relative}
.sct-ax{display:grid;grid-template-columns:var(--tlLab) minmax(0,1fr);height:24px}
.sct-tr{position:relative;margin:0 var(--tlPad)}
.sct-tick{position:absolute;top:3px;font-size:11px;font-weight:700;color:var(--text2);white-space:nowrap;padding-left:6px}
.sct-today{position:absolute;top:0;transform:translateX(-50%);font-size:11px;font-weight:800;line-height:18px;color:var(--chipfg);background:var(--acc);padding:0 8px;border-radius:7px;z-index:3;white-space:nowrap}
.sct-body{position:relative}
.sct-grid{position:absolute;top:0;bottom:0;left:calc(var(--tlLab) + var(--tlPad));right:var(--tlPad);pointer-events:none;z-index:0}
.sct-grid i{position:absolute;top:0;bottom:0;width:1px;background:var(--line)}
.sct-grid b{position:absolute;top:-6px;bottom:0;width:2px;margin-left:-1px;background:var(--acc)}
.sct-row{position:relative;z-index:1;display:grid;grid-template-columns:var(--tlLab) minmax(0,1fr);height:44px;border-top:1px solid var(--line);cursor:pointer;transition:background var(--tr)}
.sct-row:hover{background:var(--rowhover)}
.sct-nm{display:flex;flex-direction:column;justify-content:center;gap:1px;padding-left:8px;min-width:0}
.sct-nm b{font-family:var(--mono);font-feature-settings:'zero' 0,'ss01' 0;font-size:13px;font-weight:700;color:var(--strong)}
.sct-nm span{font-size:11px;font-weight:700;color:color-mix(in srgb,var(--cv,var(--text2)) 75%,var(--ink));white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sct-nm em{font-style:normal;color:color-mix(in srgb,var(--green) 80%,var(--ink))}
.sct-row .sct-tr{height:100%}
.sct-span{position:absolute;top:16px;height:2px;margin-top:-1px;border-radius:2px;background:color-mix(in srgb,var(--text2) 42%,transparent)}
.sct-span.nx{height:0;margin-top:0;background:none;border-top:2px dashed color-mix(in srgb,var(--text2) 28%,transparent)}
.sct-rev{position:absolute;top:16px;height:10px;margin-top:-5px;border-radius:5px;background:color-mix(in srgb,var(--purple) 55%,transparent)}
.sct-rev.open{background:var(--purple)}
.sct-rev.done{background:var(--green)}
.sct-rev.miss{background:var(--red)}
.sct-rev.nx{background:color-mix(in srgb,var(--purple) 26%,transparent)}
.sct-add{position:absolute;top:16px;width:10px;height:10px;margin:-5px 0 0 -5px;background:var(--amber);transform:rotate(45deg);border-radius:2px;z-index:2}
.sct-land{position:absolute;top:16px;width:12px;height:12px;margin:-6px 0 0 -6px;border-radius:50%;background:var(--teal);z-index:2}
.sct-add.nx{background:var(--card);box-shadow:inset 0 0 0 2px var(--amber)}
.sct-land.nx{background:var(--card);box-shadow:inset 0 0 0 2px var(--teal)}
.sct-l{position:absolute;top:25px;transform:translateX(-50%);font-size:11px;font-weight:700;white-space:nowrap;line-height:14px}
.sct-l.l{transform:none}
.sct-l.r{transform:translateX(-100%)}
.sct-l.add{color:color-mix(in srgb,var(--amber) 82%,var(--ink))}
.sct-l.land{color:color-mix(in srgb,var(--teal) 82%,var(--ink))}
.sct-l.nx{opacity:.75}
.saccs{grid-template-columns:repeat(var(--cols,3),minmax(0,1fr))}
@media(max-width:1279px){
.saccs{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media(max-width:760px){
.saccs{grid-template-columns:1fr}
.sct{--tlLab:92px;--tlPad:10px}
.sct-l,.pan-hd .sct-key{display:none}
.sct-row{height:38px}
.sns-tl .seg.sm{width:100%;overflow-x:auto}
}
@media(max-width:760px){
.sns-ins{grid-template-columns:1fr 1fr}
.si{padding:8px 10px}
.si>b{font-size:15px}
.si>span{white-space:normal}
}
@media(max-width:760px){
.sct-tick.n,.sct-tick.odd{display:none}
}
.rk-acts .btn.rk-go{color:var(--chipfg)}
.sct-l.nx{opacity:1;font-weight:600}
@media(max-width:1660px){
.rk-rail{grid-template-columns:repeat(5,minmax(0,1fr))}
}
.rk-val .rk-sort{margin-top:8px;height:30px;padding:0 12px;font-size:12px;font-weight:700;border-radius:9px;justify-content:center}
.rk-val .rk-sort:hover{border-color:var(--green);color:var(--green)}
.rk-more{display:flex;align-items:center;gap:10px;width:100%;margin-top:8px;padding:10px 14px;border:1px dashed var(--line2);border-radius:12px; background:transparent;color:var(--text2);font-size:13px;font-weight:600;text-align:left;cursor:pointer;transition:background var(--tr),border-color var(--tr)}
.rk-more:hover{background:var(--raise);border-color:var(--rkc,var(--line2))}
.rk-more i{width:8px;height:8px;border-radius:50%;background:var(--rkc,var(--line2));flex:0 0 auto}
.rk-more b{color:var(--strong);font-weight:800}
.rk-more .sp{margin-left:auto;color:var(--acc);font-weight:700;flex:0 0 auto}
.rk-quiet .rk-dl .n{color:color-mix(in srgb,var(--green) 85%,var(--ink))}
.rk-quiet .rk-pn{color:var(--text2)}
.rk-note{font-size:12px;color:var(--text2);margin-top:6px;line-height:1.45}
.rk-acts.rk-acts1{grid-template-columns:repeat(2,minmax(0,1fr))}
@media(max-width:760px){
.rk-val .rk-sort{margin-top:6px}
.rk-more{flex-wrap:wrap}
}
.sacc{display:flex;flex-direction:column;padding:14px 16px 12px}
.sacc-hd{min-height:24px}
.sph{display:flex;gap:10px;align-items:flex-start;margin-top:10px;padding:10px 12px;border-radius:9px; background:color-mix(in srgb,var(--cv) 13%,transparent);box-shadow:inset 3px 0 0 var(--cv)}
.sph-ic{width:28px;height:28px;border-radius:7px;flex:0 0 auto;display:flex;align-items:center;justify-content:center; background:color-mix(in srgb,var(--cv) 22%,transparent)}
.sph-ic svg{width:16px;height:16px;fill:none;stroke:color-mix(in srgb,var(--cv) 82%,var(--ink));stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.sph>div{min-width:0}
.sph b{display:block;font-size:13px;font-weight:800;line-height:1.3;color:color-mix(in srgb,var(--cv) 68%,var(--ink))}
.sph span{display:block;font-size:12px;line-height:1.4;color:var(--text2);margin-top:2px}
.sst{position:relative;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:12px}
.sst::before,.sst::after{content:'';position:absolute;top:5px;height:2px;border-radius:2px;left:16.67%}
.sst::before{right:16.67%;background:var(--line2)}
.sst::after{width:calc(66.67% * var(--p,0));background:var(--cv)}
.sst>div{position:relative;text-align:center;min-width:0}
.sst .dot{position:relative;z-index:1;display:block;width:12px;height:12px;margin:0 auto 8px;border-radius:50%;background:var(--card);box-shadow:inset 0 0 0 2px var(--line2)}
.sst .done .dot{background:var(--cv);box-shadow:none}
.sst .cur .dot{box-shadow:inset 0 0 0 3px var(--cv)}
.sst .k{font-size:11px;font-weight:800;letter-spacing:.055em;text-transform:uppercase;color:var(--text2)}
.sst .v{font-size:14px;font-weight:700;color:var(--strong);margin-top:3px;white-space:nowrap;font-variant-numeric:tabular-nums}
.sst .s{font-size:12px;color:var(--text2);margin-top:1px}
.sst .done .v{color:var(--text2);font-weight:600}
.sst .cur .s{font-weight:700;color:color-mix(in srgb,var(--cv) 78%,var(--ink))}
.snx{margin-top:12px;padding-top:10px;border-top:1px dashed var(--line2);font-size:12px;color:var(--text2);line-height:1.45}
.snx b{color:var(--strong);font-weight:700;white-space:nowrap}
.snx .s{display:block;margin-top:1px}
.snx.fast{border-top-color:var(--green)}
.snote{font-size:12px;color:var(--text2);margin-top:8px}
.sbtn{display:flex;gap:6px;margin-top:auto;padding-top:12px}
@media(max-width:760px){
.sst .v{font-size:13px;white-space:normal}
}
.sgrid{display:grid;grid-template-columns:repeat(var(--cols,4),minmax(0,1fr));gap:0 8px}
.sgrp{grid-column:span var(--n,1);min-width:0;display:flex;flex-direction:column;container-type:inline-size}
@container (max-width:290px){
.sgc{display:none}
}
.sgrp.full{grid-column:1/-1}
.sgrp>.saccs{flex:1}
.sgh{display:flex;align-items:center;gap:8px;margin:14px 0 8px;min-width:0}
.sgh::before{content:'';flex:0 0 auto;width:4px;height:15px;border-radius:3px;background:var(--cv)}
.sgh h3{font-size:12px;font-weight:800;letter-spacing:.055em;text-transform:uppercase;color:var(--strong);white-space:nowrap}
.sgn{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;min-width:20px;height:18px;padding:0 6px;border-radius:9px; font-size:11px;font-weight:800;font-variant-numeric:tabular-nums;background:color-mix(in srgb,var(--cv) 22%,transparent);color:color-mix(in srgb,var(--cv) 68%,var(--ink))}
.sgc{min-width:0;font-size:12px;color:var(--text2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sgempty{border:1px dashed color-mix(in srgb,var(--cv) 50%,var(--line2));border-radius:12px;padding:12px 16px;font-size:13px;font-weight:700;color:var(--text)}
.sgempty span{display:block;margin-top:2px;font-size:12px;font-weight:400;color:var(--text2)}
.sgempty span b{color:var(--strong);font-weight:700}
.sacc-tags{display:inline-flex;gap:6px;align-items:center}
.sacc{container-type:inline-size}
.sst .v{white-space:normal}
.sst .v .wd.r{display:none}
@container (max-width:240px){
.sst .v{font-size:13px;letter-spacing:-.5px}
.sst .v .wd,.sst .v .wd.r{display:block;font-size:12px;font-weight:600;letter-spacing:0;color:var(--text2)}
}
.snx a{font-weight:700;cursor:pointer;white-space:nowrap;color:color-mix(in srgb,var(--blue) 72%,var(--ink))}
.snx a:hover{text-decoration:underline}
@media(max-width:1279px){
.sgrid{grid-template-columns:minmax(0,1fr)}
.sgrp{grid-column:1/-1}
}
:host{display:block;color:var(--text);font-family:var(--dm);font-size:14px;line-height:1.45}
.wrap{background:var(--bg);border:1px solid var(--line);border-radius:14px;padding:14px 16px 24px;min-height:calc(100vh - 80px)}
`;
