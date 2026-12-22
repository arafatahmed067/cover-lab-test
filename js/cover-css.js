/* Cover-page layouts (15 designs). Kept as a script so the exact CSS text is available to the PNG/PDF exporter
   even when the app is opened straight from disk. Edit the CSS between the backticks (String.raw keeps backslashes as written). */
(function(){var s=document.createElement('style');s.id='coverCss';s.textContent=String.raw`.page{position:relative;width:794px;height:1123px;overflow:hidden;background:var(--cb);color:var(--ci);font-family:var(--bf);font-size:15px;font-weight:400;font-style:normal;font-variant:normal;font-feature-settings:normal;line-height:1.4;letter-spacing:normal;word-spacing:normal;text-transform:none;text-shadow:none;text-indent:0;text-align:left;color-scheme:light;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
.page *,.page *::before,.page *::after{box-sizing:border-box}
.page p,.page h1,.page h4,.page dl,.page dd,.page ul{margin:0;padding:0}
.page .ed{outline:none;overflow-wrap:anywhere}
.page i{display:block}
.page .lg{display:flex;align-items:center;justify-content:center}
.page .logo{max-width:100%;max-height:100%;object-fit:contain;display:block}
.page .lg[hidden]{display:none}
.page .loc.opt:has(> [data-f]:empty):not(:focus-within){display:none}
.page .k::after{content:":"}
.page .dv{position:relative;display:inline-block}
.page svg{display:block}
.page .dtxt{white-space:nowrap}

/* shared blocks */
.page .row{display:flex;gap:10px;align-items:baseline}
.page .row .k{font-weight:700;white-space:nowrap}
.page .row .v{flex:1;min-width:0;min-height:22px;border-bottom:1px dotted var(--cm)}
.page .pb p{font-size:15px;line-height:1.45;margin:3px 0}
.page .pb .nm{font:var(--hw) 18px/1.3 var(--hf);font-style:var(--hs)}
.page .pb .kv{display:flex;gap:6px}
.page .pb .kv .k{color:var(--cm);white-space:nowrap}
.page .pb .kv2{display:flex;gap:18px;flex-wrap:wrap}

/* 1 classic */
.t-classic .fr1{position:absolute;inset:28px;border:1.5px solid var(--ca)}
.t-classic .fr2{position:absolute;inset:38px;border:1px solid var(--cl)}
.t-classic .in{position:absolute;inset:38px;padding:34px 54px 30px;display:flex;flex-direction:column;text-align:center}
.t-classic .hd{display:flex;flex-direction:column;align-items:center;gap:12px}
.t-classic .lg{height:100px;width:320px;background:var(--lgb);border-radius:14px;padding:6px 14px}
.t-classic .dept{font:700 14px/1.3 var(--hf);color:var(--ct);letter-spacing:.06em;text-transform:uppercase}
.t-classic .mid{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:8px 0}
.t-classic .kicker{display:flex;align-items:center;gap:16px;font:700 22px/1.2 var(--hf);color:var(--ct);letter-spacing:.08em;text-transform:uppercase}
.t-classic .kicker i{width:64px;height:2px;background:var(--ca)}
.t-classic .on{font:italic 400 17px/1.3 var(--bf);color:var(--cm)}
.t-classic .ttl{font:var(--hw) 40px/1.2 var(--hf);font-style:var(--hs);max-width:600px;padding-bottom:14px;border-bottom:3px double var(--ca);text-wrap:balance}
.t-classic .info{width:100%;max-width:560px;margin-top:20px;background:var(--cn);border:1px solid var(--cn2);border-radius:6px;padding:20px 26px;display:flex;flex-direction:column;gap:14px;text-align:left;font-size:16px}
.t-classic .ppl{display:grid;grid-template-columns:1fr 1fr;gap:36px;text-align:left}
.t-classic .pb h4{font:700 13px/1.2 var(--hf);letter-spacing:.1em;color:var(--ct);border-bottom:2px solid var(--ca);padding-bottom:8px;margin-bottom:10px;text-transform:uppercase}
.t-classic .dt{margin-top:22px;padding-top:14px;border-top:1px solid var(--cl);display:flex;justify-content:center;gap:10px;font:600 16px/1.3 var(--bf)}
.t-classic .dt .dtxt{color:var(--ct);font-weight:700}

/* 2 terminal */
.t-term .win{position:absolute;inset:40px;border:1.5px solid var(--ca);border-radius:14px;background:var(--cw);overflow:hidden;display:flex;flex-direction:column}
.t-term .bar{height:40px;flex:none;display:flex;align-items:center;gap:8px;padding:0 16px;background:var(--cn2);border-bottom:1px solid var(--cl);font:500 13px/1 var(--mf);color:var(--cm)}
.t-term .bar i{width:12px;height:12px;border-radius:50%}
.t-term .bar i:nth-child(1){background:#ff5f57}.t-term .bar i:nth-child(2){background:#febc2e}.t-term .bar i:nth-child(3){background:#28c840}
.t-term .bar span{margin-left:10px}
.t-term .bd{flex:1;padding:26px 34px 24px;display:flex;flex-direction:column;gap:14px;font:500 15px/1.5 var(--mf)}
.t-term .pr{color:var(--ct);font-weight:700}
.t-term .fl{color:var(--c2)}
.t-term .cm{color:var(--cm)}
.t-term .lg{align-self:flex-start;background:#fff;border-radius:10px;padding:8px 14px;height:72px;width:260px}
.t-term .out{padding-left:20px;color:var(--ci)}
.t-term .ttl{font:var(--hw) 34px/1.2 var(--hf);font-style:var(--hs);padding-left:20px;text-wrap:balance}
.t-term .ttl::before{content:"# ";color:var(--cm)}
.t-term .json{padding-left:20px;line-height:1.7}
.t-term .json .key{color:var(--c3)}.t-term .json .str{color:var(--ct)}
.t-term .json .jl{padding-left:24px}
.t-term .json p{font:inherit}
.t-term .bd>p{font:500 15px/1.5 var(--mf)}
.t-term .two{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.t-term .pb{border:1px solid var(--cl);border-radius:10px;padding:16px 18px;background:var(--cn)}
.t-term .pb h4{font:500 13px/1.2 var(--mf);color:var(--cm);margin-bottom:8px}
.t-term .pb h4::before{content:"// "}
.t-term .pb p{font:500 14px/1.45 var(--mf)}
.t-term .pb .nm{font:700 16px/1.3 var(--mf);color:var(--ct)}
.t-term .end{margin-top:auto}
.t-term .end .big{padding-left:20px;font:700 22px/1.3 var(--mf);color:var(--ct)}
.t-term .end .big::after{content:"\2588";color:var(--ca);margin-left:6px;opacity:.9}

/* 3 blueprint */
.t-bp{background-image:linear-gradient(var(--g1) 1px,transparent 1px),linear-gradient(90deg,var(--g1) 1px,transparent 1px),linear-gradient(var(--g2) 1px,transparent 1px),linear-gradient(90deg,var(--g2) 1px,transparent 1px);background-size:20px 20px,20px 20px,100px 100px,100px 100px;background-position:-1px -1px}
.t-bp .frm{position:absolute;inset:30px;border:2px solid var(--ci);background:transparent;display:flex;flex-direction:column;padding:0}
.t-bp .top{display:flex;height:112px;border-bottom:2px solid var(--ci);flex:none;background:var(--cb)}
.t-bp .top .lg{width:300px;padding:12px 18px;border-right:2px solid var(--ci);background:#fff}
.t-bp .top .meta{flex:1;display:grid;grid-template-rows:1fr 1fr}
.t-bp .cell{padding:8px 16px;display:flex;flex-direction:column;justify-content:center;min-width:0}
.t-bp .cell+.cell{border-top:1px solid var(--ci)}
.t-bp .cap{font:600 11.5px/1.2 var(--mf);letter-spacing:.08em;color:var(--cm);text-transform:uppercase}
.t-bp .cell .val{font:700 16px/1.25 var(--hf)}
.t-bp .main{flex:1;position:relative;margin:34px 36px 26px;display:flex;flex-direction:column;justify-content:center;gap:22px}
.t-bp .main .bk{position:absolute;width:26px;height:26px;border:3px solid var(--ca)}
.t-bp .bk.a{left:-14px;top:-14px;border-right:0;border-bottom:0}.t-bp .bk.b{right:-14px;top:-14px;border-left:0;border-bottom:0}
.t-bp .bk.c{left:-14px;bottom:-14px;border-right:0;border-top:0}.t-bp .bk.d{right:-14px;bottom:-14px;border-left:0;border-top:0}
.t-bp .tag{align-self:flex-start;background:var(--ca);color:var(--co);font:700 15px/1 var(--mf);letter-spacing:.06em;padding:10px 14px;text-transform:uppercase;display:flex;gap:8px}
.t-bp .on{font:600 13px/1.2 var(--mf);letter-spacing:.08em;color:var(--cm);text-transform:uppercase;margin-bottom:-12px}
.t-bp .ttl{font:var(--hw) 42px/1.12 var(--hf);font-style:var(--hs);text-wrap:balance}
.t-bp .spec{border:1.5px solid var(--ci);background:var(--cb)}
.t-bp .spec .row{padding:11px 16px;font-size:16px;align-items:center}
.t-bp .spec .row+.row{border-top:1px solid var(--ci)}
.t-bp .spec .row .k{font:600 12.5px/1.2 var(--mf);letter-spacing:.06em;color:var(--cm);text-transform:uppercase;width:150px;flex:none}
.t-bp .spec .row .v{border:0;font-weight:600}
.t-bp .trace{position:absolute;right:-8px;bottom:-12px;width:220px;height:120px;opacity:.55}
.t-bp .tb{border-top:2px solid var(--ci);display:grid;grid-template-columns:1fr 1fr;background:var(--cb);flex:none}
.t-bp .tb .pb{padding:14px 20px}
.t-bp .tb .pb+.pb{border-left:2px solid var(--ci)}
.t-bp .tb h4{font:600 11.5px/1.2 var(--mf);letter-spacing:.08em;color:var(--cm);text-transform:uppercase;margin-bottom:6px}
.t-bp .tb .dt{grid-column:1/-1;border-top:2px solid var(--ci);display:flex;justify-content:space-between;align-items:center;padding:12px 20px;background:var(--cn)}
.t-bp .tb .dt .cap{font-size:12px}
.t-bp .tb .dt .dtxt{font:700 20px/1.2 var(--hf);color:var(--ct)}

/* 4 modern split */
.t-mod .side{position:absolute;left:0;top:0;bottom:0;width:244px;background:var(--ca);color:var(--co);padding:42px 26px 40px;display:flex;flex-direction:column}
.t-mod .side .lg{background:#fff;border-radius:14px;padding:10px 14px;height:84px}
.t-mod .nw{margin-top:auto}
.t-mod .nw .typ{font:700 15px/1.2 var(--mf);letter-spacing:.1em;text-transform:uppercase;opacity:.92}
.t-mod .nw .num{font:800 112px/1.05 var(--hf);letter-spacing:-.04em;word-break:break-all}
.t-mod .dots{height:110px;margin-top:28px;background-image:radial-gradient(currentColor 1.6px,transparent 2.2px);background-size:15px 15px;opacity:.4}
.t-mod .mn{position:absolute;left:244px;right:0;top:0;bottom:0;padding:54px 52px 40px 50px;display:flex;flex-direction:column;gap:18px}
.t-mod .dept{font:600 13.5px/1.3 var(--mf);color:var(--ct);letter-spacing:.04em;text-transform:uppercase;padding-bottom:14px;border-bottom:2px solid var(--ca)}
.t-mod .on{font:600 14px/1.2 var(--mf);color:var(--cm);text-transform:uppercase;letter-spacing:.06em;margin-top:8px;margin-bottom:-6px}
.t-mod .ttl{font:var(--hw) 40px/1.14 var(--hf);font-style:var(--hs);text-wrap:balance}
.t-mod .info{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.t-mod .info .row{flex-direction:column;gap:2px;background:var(--cn);border-radius:12px;padding:12px 16px}
.t-mod .info .row:nth-child(3){grid-column:1/-1}
.t-mod .info .row .k{font:600 12px/1.2 var(--mf);color:var(--cm);letter-spacing:.06em;text-transform:uppercase}
.t-mod .info .row .v{border:0;font:700 17px/1.3 var(--hf)}
.t-mod .ppl{display:flex;flex-direction:column;gap:16px;margin-top:4px}
.t-mod .pb{border-left:4px solid var(--ca);padding:2px 0 2px 16px}
.t-mod .pb h4{font:700 12.5px/1.2 var(--mf);letter-spacing:.08em;color:var(--ct);text-transform:uppercase;margin-bottom:5px}
.t-mod .dt{margin-top:auto;display:flex;align-items:center;gap:14px;background:var(--cn2);border-radius:12px;padding:15px 20px;font:600 15px/1.3 var(--bf)}
.t-mod .dt .dtxt{font-weight:800;font-size:18px;color:var(--ct)}
.t-mod .dt svg{width:24px;height:24px;flex:none;color:var(--ct)}

/* 5 blossom (girly) */
.t-blo{background:var(--cn2)}
.t-blo .card{position:absolute;inset:42px;background:var(--cc);border-radius:40px;border:2px solid var(--cn2);box-shadow:0 12px 30px rgba(0,0,0,.08)}
.t-blo .card::after{content:"";position:absolute;inset:12px;border:1.5px dashed var(--ca);border-radius:30px;opacity:.5}
.t-blo .fw{position:absolute;pointer-events:none}
.t-blo .fw.a{left:-34px;top:-34px;width:230px;transform:rotate(-12deg)}
.t-blo .fw.b{right:-44px;bottom:-44px;width:260px;transform:rotate(18deg)}
.t-blo .fw.c{right:44px;top:44px;width:70px;transform:rotate(20deg);opacity:.9}
.t-blo .fw.d{left:48px;bottom:60px;width:56px;transform:rotate(-20deg);opacity:.9}
.t-blo .in{position:absolute;inset:42px;padding:46px 62px 42px;display:flex;flex-direction:column;align-items:center;text-align:center;z-index:2}
.t-blo .lg{background:var(--lgw);border:2px solid var(--cn2);border-radius:20px;padding:8px 18px;height:92px;width:300px}
.t-blo .dept{margin-top:12px;font:italic 400 17px/1.3 var(--hf);color:var(--ct);display:flex;gap:10px;align-items:center}
.t-blo .dept svg{width:14px;height:14px;color:var(--ca)}
.t-blo .badge{margin-top:24px;background:var(--ca);color:var(--co);border-radius:999px;padding:11px 26px;font:700 17px/1.2 var(--hf);display:flex;gap:12px;align-items:center}
.t-blo .badge svg{width:16px;height:16px}
.t-blo .on{margin-top:22px;font:italic 400 17px/1.3 var(--bf);color:var(--cm)}
.t-blo .ttl{margin-top:8px;font:var(--hw) 44px/1.18 var(--hf);font-style:var(--hs);text-wrap:balance;max-width:560px}
.t-blo .sq{width:210px;height:12px;margin-top:8px;stroke:var(--ca);fill:none;stroke-width:3;stroke-linecap:round}
.t-blo .info{margin-top:24px;display:flex;gap:14px;flex-wrap:wrap;justify-content:center;width:100%}
.t-blo .info .row{flex-direction:column;gap:2px;background:var(--cn);border:1.5px solid var(--cn2);border-radius:20px;padding:12px 20px;min-width:200px;flex:1;text-align:left}
.t-blo .info .row .k{font:600 12.5px/1.2 var(--bf);color:var(--ct)}
.t-blo .info .row .v{border:0;font:700 17px/1.3 var(--hf)}
.t-blo .ppl{margin-top:auto;display:grid;grid-template-columns:1fr 1fr;gap:16px;width:100%;text-align:left}
.t-blo .pb{background:var(--cn);border:1.5px dashed var(--ca);border-radius:24px;padding:16px 20px}
.t-blo .pb h4{font:700 14px/1.2 var(--hf);color:var(--ct);display:flex;gap:8px;align-items:center;margin-bottom:8px}
.t-blo .pb h4 svg{width:15px;height:15px;color:var(--ca)}
.t-blo .dt{margin-top:18px;background:var(--ca);color:var(--co);border-radius:999px;padding:11px 26px;display:flex;gap:12px;align-items:center;font:600 15px/1.2 var(--bf)}
.t-blo .dt .dtxt{font-weight:800}
.t-blo .dt svg{width:15px;height:15px}

/* 6 ribbon / wave (girly) */
.t-rib{background:var(--cb)}
.t-rib .wv{position:absolute;left:0;top:0;width:794px;height:300px}
.t-rib .wv path.f{fill:var(--ca)}.t-rib .wv path.s{fill:var(--ca);opacity:.3}
.t-rib .lgw{position:absolute;top:34px;left:0;right:0;display:flex;justify-content:center}
.t-rib .lg{background:#fff;border-radius:22px;padding:8px 18px;height:96px;width:300px;box-shadow:5px 5px 0 rgba(0,0,0,.14)}
.t-rib .bd{position:absolute;top:196px;left:56px;right:56px;bottom:150px;display:flex;flex-direction:column;gap:18px}
.t-rib .rb{align-self:center;background:var(--cc);color:var(--ct);border:2.5px solid var(--ci);padding:10px 48px;font:800 20px/1.2 var(--hf);clip-path:none;border-radius:999px;box-shadow:4px 4px 0 var(--ci);display:flex;gap:10px;align-items:center}
.t-rib .wdept{position:absolute;top:144px;left:60px;right:60px;text-align:center;color:var(--co);font:700 16px/1.3 var(--bf)}
.t-rib .dt svg,.t-rib .rb svg{width:18px;height:18px;flex:none}
.t-rib .tc{position:relative;background:var(--cc);border:2.5px solid var(--ci);border-radius:24px;box-shadow:7px 7px 0 var(--ca);padding:26px 32px 24px;text-align:center}
.t-rib .tape{position:absolute;top:-14px;width:84px;height:26px;background:var(--cn2);opacity:.95;border:1px solid var(--cl)}
.t-rib .tape.a{left:26px;transform:rotate(-6deg)}.t-rib .tape.b{right:26px;transform:rotate(5deg)}
.t-rib .on{font:700 13.5px/1.2 var(--bf);color:var(--ct);margin-bottom:6px}
.t-rib .ttl{font:var(--hw) 36px/1.18 var(--hf);font-style:var(--hs);text-wrap:balance}
.t-rib .info{display:flex;gap:14px;flex-wrap:wrap}
.t-rib .info .row{flex:1;min-width:190px;flex-direction:column;gap:2px;background:var(--cn);border:2.5px solid var(--ci);border-radius:18px;padding:11px 16px;box-shadow:4px 4px 0 var(--cn2)}
.t-rib .info .row .k{font:700 12.5px/1.2 var(--bf);color:var(--ct)}
.t-rib .info .row .v{border:0;font:700 17px/1.3 var(--hf)}
.t-rib .ppl{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-top:auto}
.t-rib .pbw h4{display:inline-block;background:var(--ca);color:var(--co);border-radius:12px 12px 0 0;padding:6px 18px;font:800 13.5px/1.2 var(--hf);margin-left:12px}
.t-rib .pb{background:var(--cc);border:2.5px solid var(--ci);border-radius:20px;padding:14px 18px}
.t-rib .ft{position:absolute;left:0;right:0;bottom:0;height:150px}
.t-rib .ft>svg{position:absolute;left:0;bottom:0;width:794px;height:150px}
.t-rib .ft path.f{fill:var(--ca)}.t-rib .ft path.s{fill:var(--ca);opacity:.3}
.t-rib .dt{position:absolute;left:0;right:0;bottom:34px;display:flex;justify-content:center;align-items:center;gap:12px;color:var(--co);font:700 16px/1.2 var(--bf)}
.t-rib .dt .dtxt{font-weight:800;font-size:19px}
.t-rib .st{position:absolute;color:var(--ca)}
.t-rib .st svg{width:100%;height:100%}

/* ===== 7-12 illustrated layouts (shared) ===== */
.cv .art{position:absolute;left:0;top:0;width:794px;height:1123px;z-index:0}
.cv .in{position:absolute;inset:0;z-index:1;padding:50px 44px 48px;display:flex;flex-direction:column;align-items:center;text-align:center}
.cv .hd{width:100%;display:flex;flex-direction:column;align-items:center;flex:none}
.cv .lg{width:322px;height:86px}
.cv .loc{margin-top:8px;padding-left:.34em;font:500 17px/1.25 var(--bf);letter-spacing:.34em;color:var(--ci)}
.cv .rule{display:flex;align-items:center;gap:10px;width:100%;max-width:580px;margin-top:12px}
.cv .ln{flex:1;height:1.5px;background:var(--ca);opacity:.6}
.cv .dm{width:9px;height:9px;flex:none;background:var(--ca);transform:rotate(45deg)}
.cv .dept{margin-top:10px;font:700 15.5px/1.3 var(--hf);letter-spacing:.05em;text-transform:uppercase;color:var(--ci)}
.cv .md{flex:1;width:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:10px 0 16px}
.cv .tag{display:inline-flex;font:700 27px/1 var(--hf);letter-spacing:.03em;text-transform:uppercase;color:var(--co);background:var(--ca)}
.cv .tag>span{display:block;padding:14px 50px;white-space:nowrap}
.cv .onr{display:flex;align-items:center;gap:14px;width:420px;margin-top:22px}
.cv .onr .ln{background:var(--ci);height:1px;opacity:.45}
.cv .on{font:italic 400 26px/1.2 var(--bf);color:var(--ct)}
.cv .ttl{margin-top:4px;font:var(--hw) 92px/1.04 var(--hf);font-style:var(--hs);color:var(--ct);text-wrap:balance;max-width:620px}
.cv .fl{display:flex;align-items:center;gap:10px;width:560px;margin-top:8px}
.cv .fl svg{width:20px;height:20px;flex:none;color:var(--ca)}
.cv .swash{width:400px;height:26px;margin-top:2px}
.cv .rows{display:grid;grid-template-columns:max-content 16px minmax(0,1fr);column-gap:4px;row-gap:3px;align-items:baseline}
.cv .kr{display:contents}
.cv .rows .k{white-space:nowrap}
.cv .rows .k::after{content:none}
.cv .rows .cn{font-weight:400;text-align:center}
.cv .rows .v{min-width:0;overflow-wrap:anywhere}
.cv .cb{margin-top:24px;width:510px;padding:17px 32px 17px 52px;text-align:left;font-size:21px;line-height:1.3;background:var(--cn);border:1.5px solid var(--ca);border-radius:18px}
.cv .cb .k{font-weight:700;color:var(--ct)}
.cv .bt{width:100%;flex:none;display:flex;flex-direction:column;align-items:center}
.cv .ppl{position:relative;width:100%;display:grid;grid-template-columns:1fr 1fr;gap:30px;margin-top:26px}
.cv .card{position:relative;text-align:left;padding:36px 18px 16px;background:var(--cc);border:1.6px solid var(--ca);border-radius:18px;font-size:16px;line-height:1.35}
.cv .card .rows{row-gap:5px}
.cv .card .k{color:var(--cm)}
.cv .card .v{border-bottom:1px dotted var(--cm);min-height:21px}
.cv .card .nmr .v{font-weight:700;color:var(--ci)}
.cv .card .uni{margin-top:8px;font-size:15px;color:var(--cm)}
.cv .card h4{position:absolute;left:50%;top:0;transform:translate(-50%,-50%);margin:0;font:700 15px/1 var(--hf);letter-spacing:.05em;text-transform:uppercase;white-space:nowrap;color:var(--cdo)}
.cv .card h4 .hl{display:flex;align-items:center;gap:9px;padding:11px 24px;background:var(--cdk)}
.cv .card h4 svg{width:19px;height:19px;flex:none}
.cv .vd{position:absolute;left:50%;top:10px;bottom:10px;width:1.5px;transform:translateX(-50%);background:var(--ca);opacity:.6}
.cv .vd::after{content:"";position:absolute;left:50%;top:50%;width:10px;height:10px;background:var(--ca);transform:translate(-50%,-50%) rotate(45deg)}
.cv .dr{display:flex;align-items:center;gap:14px;width:520px;margin-top:24px}
.cv .dt{display:flex;align-items:center;gap:10px;padding:11px 26px;font:500 18px/1.2 var(--bf);white-space:nowrap;color:var(--ci);background:var(--cn2);border:1.5px solid var(--ca);border-radius:999px}
.cv .dt .dtxt{font-weight:700;color:var(--ct)}
.cv .dt svg{width:21px;height:21px;flex:none;color:var(--ct)}

/* 7 sakura (left aligned) */
.t-sak .in{align-items:stretch;text-align:left;padding:48px 52px 46px 100px}
.t-sak .lg{width:304px;height:80px;align-self:center}
.t-sak .loc{align-self:center}
.t-sak .rule{max-width:none}
.t-sak .dept{align-self:center;text-transform:none;font:400 18px/1.3 var(--bf);letter-spacing:0}
.t-sak .md{align-items:stretch;justify-content:center}
.t-sak .tagrow{display:flex;align-items:center}
.t-sak .tag{border-radius:999px;font-size:21px;letter-spacing:.04em}
.t-sak .tag>span{padding:11px 34px}
.t-sak .tagrow .ln{height:1.5px}
.t-sak .on{margin-top:24px;font-size:30px}
.t-sak .ttl{font-size:100px;max-width:none;text-align:left;margin-top:2px;text-wrap:pretty}
.t-sak .ul{height:1.5px;margin-top:10px;background:linear-gradient(90deg,var(--ca),transparent)}
.t-sak .cb{width:500px;margin-top:26px;border:0;border-left:5px solid var(--ca);border-radius:4px 16px 16px 4px;padding:13px 28px 13px 26px}
.t-sak .ppl{gap:46px;margin-top:22px}
.t-sak .pb{position:relative;font-size:16px}
.t-sak .pb+.pb::before{content:"";position:absolute;left:-23px;top:54px;bottom:0;width:1.5px;background:var(--ca);opacity:.5}
.t-sak .pb h4{display:flex;align-items:center;gap:12px;margin:0 0 12px;font:700 17px/1 var(--hf);letter-spacing:.05em;text-transform:uppercase}
.t-sak .pb h4::after{content:"";flex:1;height:1.5px;background:var(--ca);opacity:.55}
.t-sak .pb h4 .hl{padding:9px 22px;border-radius:999px;background:var(--c2t);color:var(--c2o)}
.t-sak .pb .nm{font:700 21px/1.3 var(--hf);color:var(--ci)}
.t-sak .pb p{font-size:16px;line-height:1.4}
.t-sak .dr{width:500px;margin-left:-40px;align-self:center}
.t-sak .dt{background:var(--c2t);border:0;color:var(--c2o)}
.t-sak .dt .dtxt,.t-sak .dt svg{color:var(--cdk)}

/* 8 lilac */
.t-lil .tag{border-radius:999px}
.t-lil .card h4 .hl{border-radius:999px}
.t-lil .card{border-radius:22px}
.t-lil .cb{border-radius:20px;background:var(--cc);box-shadow:inset 0 0 0 4px var(--cn)}
.t-lil .dr{width:480px}
.t-lil .dept{border-bottom:1px solid var(--ca);padding-bottom:10px;width:100%;max-width:620px}
.t-lil .rule{display:none}

/* 9 laurel */
.t-nav .tag{border-radius:999px;background:var(--cdk);color:var(--cdo)}
.t-nav .card h4{background:var(--cdk);clip-path:polygon(16px 0,calc(100% - 16px) 0,100% 50%,calc(100% - 16px) 100%,16px 100%,0 50%)}
.t-nav .card h4 .hl{background:var(--cdk)}
.t-nav .cb{border-radius:18px 40px 40px 18px;background:var(--cn);border-color:var(--cdk);border-left-width:6px}
.t-nav .dr{width:480px}
.t-nav .dept{border-bottom:1px solid var(--cdk);padding-bottom:9px;width:100%;max-width:600px}

/* 10 circuit */
.t-cir .tag{position:relative;padding:2.5px;background:var(--c2a);clip-path:polygon(20px 0,calc(100% - 20px) 0,100% 50%,calc(100% - 20px) 100%,20px 100%,0 50%)}
.t-cir .tag>span{background:var(--cdk);color:var(--cdo);clip-path:polygon(18px 0,calc(100% - 18px) 0,100% 50%,calc(100% - 18px) 100%,18px 100%,0 50%)}
.t-cir .card h4{padding:2.5px;background:var(--c2a);clip-path:polygon(18px 0,calc(100% - 18px) 0,100% 50%,calc(100% - 18px) 100%,18px 100%,0 50%)}
.t-cir .card h4 .hl{background:var(--cdk);clip-path:polygon(16px 0,calc(100% - 16px) 0,100% 50%,calc(100% - 16px) 100%,16px 100%,0 50%)}
.t-cir .card{border-radius:16px;border-width:1.6px}
.t-cir .cb{border-radius:14px;border-left-width:5px;border-color:var(--cdk);background:var(--cn)}
.t-cir .dr{width:440px}
.t-cir .dt{border-radius:0;border-width:0;background:var(--cdk);color:var(--cdo);padding:12px 34px;clip-path:polygon(16px 0,calc(100% - 16px) 0,100% 50%,calc(100% - 16px) 100%,16px 100%,0 50%)}
.t-cir .dt .dtxt,.t-cir .dt svg{color:var(--cdo)}
.t-cir .ln{background:var(--c2a);opacity:.9}

/* 11 scholar */
.t-bur .tag{padding:3px;background:var(--c2a);clip-path:polygon(20px 0,calc(100% - 20px) 0,100% 50%,calc(100% - 20px) 100%,20px 100%,0 50%)}
.t-bur .tag>span{background:var(--cdk);color:var(--cdo);clip-path:polygon(18px 0,calc(100% - 18px) 0,100% 50%,calc(100% - 18px) 100%,18px 100%,0 50%)}
.t-bur .card h4{padding:2.5px;background:var(--c2a);clip-path:polygon(18px 0,calc(100% - 18px) 0,100% 50%,calc(100% - 18px) 100%,18px 100%,0 50%)}
.t-bur .card h4 .hl{background:var(--cdk);clip-path:polygon(16px 0,calc(100% - 16px) 0,100% 50%,calc(100% - 16px) 100%,16px 100%,0 50%)}
.t-bur .cb{border-color:var(--cdk);background:var(--cn)}
.t-bur .card{border-color:var(--cdk)}
.t-bur .dr{width:500px}
.t-bur .dt{border-color:var(--cdk);background:var(--cdk);color:var(--cdo);border-radius:0;clip-path:polygon(16px 0,calc(100% - 16px) 0,100% 50%,calc(100% - 16px) 100%,16px 100%,0 50%);padding:12px 34px}
.t-bur .dt .dtxt,.t-bur .dt svg{color:var(--cdo)}
.t-bur .ln{background:var(--cdk)}

/* 12 emerald */
.t-eme .tag{padding:2.5px;background:var(--c2a);clip-path:polygon(20px 0,calc(100% - 20px) 0,100% 50%,calc(100% - 20px) 100%,20px 100%,0 50%)}
.t-eme .tag>span{background:var(--cdk);color:var(--cdo);clip-path:polygon(18px 0,calc(100% - 18px) 0,100% 50%,calc(100% - 18px) 100%,18px 100%,0 50%)}
.t-eme .card h4{padding:2.5px;background:var(--c2a);clip-path:polygon(18px 0,calc(100% - 18px) 0,100% 50%,calc(100% - 18px) 100%,18px 100%,0 50%)}
.t-eme .card h4 .hl{background:var(--cdk);clip-path:polygon(16px 0,calc(100% - 16px) 0,100% 50%,calc(100% - 16px) 100%,16px 100%,0 50%)}
.t-eme .cb{border-color:var(--cdk);background:var(--cn);border-radius:22px}
.t-eme .card{border-color:var(--cdk);border-radius:22px}
.t-eme .dr{width:500px}
.t-eme .dt{border-color:var(--c2a);background:var(--cdk);color:var(--cdo);padding:12px 34px;clip-path:polygon(16px 0,calc(100% - 16px) 0,100% 50%,calc(100% - 16px) 100%,16px 100%,0 50%);border-radius:0;border-width:0;box-shadow:none}
.t-eme .dt .dtxt,.t-eme .dt svg{color:var(--cdo)}
.t-eme .ln{background:var(--cdk)}
.t-nav .ttl{max-width:560px}

/* ================= v3: additional details (custom modes only) ================= */
.page{--cdf:1;--cdg:1}
.page[data-cdl="1"]{--cdf:.93;--cdg:.78}
.page[data-cdl="2"]{--cdf:.86;--cdg:.58}
.page[data-cdl="3"]{--cdf:.79;--cdg:.4}
.page[data-cdl="4"]{--cdf:.72;--cdg:.25}
.page .cdx{--cdb:16px;font-size:calc(var(--cdb)*var(--cdf));line-height:1.3;width:100%;text-align:left;margin-top:calc(14px*var(--cdg));min-width:0}
.page .cdx:empty{display:none}
.page .cdx.two{display:grid;grid-template-columns:1fr 1fr;column-gap:22px;row-gap:calc(6px*var(--cdg))}
.page .cdi{display:flex;gap:10px;align-items:baseline;min-width:0;padding:calc(3px*var(--cdg)) 0}
.page .cdx.two .cdi{flex-direction:column;gap:1px}
.page .cdk{font-weight:700;overflow-wrap:anywhere}
.page .cdk::after{content:":"}
.page .cdx.two .cdk::after{content:none}
.page .cdv{flex:1;min-width:0;overflow-wrap:anywhere}
.page .cdi.nol .cdk{display:none}
.page .cdk.ed,.page .cdv.ed{display:inline-block;max-width:100%}

/* classic: traditional labelled rows */
.t-classic .cdx{max-width:560px;background:var(--cn);border:1px solid var(--cn2);border-radius:6px;padding:calc(14px*var(--cdg)) 26px;margin-top:calc(8px*var(--cdg))}
.t-classic .cdx:not(.two) .cdk{width:150px;flex:none}
.t-classic .cdx:not(.two) .cdv{border-bottom:1px dotted var(--cm)}
.t-classic .cdx.two .cdk{font-size:.8em;color:var(--cm)}
/* terminal: yaml front-matter */
.t-term .cdx{margin-top:0;padding-left:20px;font:500 calc(14px*var(--cdf))/1.65 var(--mf);display:block}
.t-term .cdx::before{content:"$ cat meta.yml";display:block;margin-left:-20px;color:var(--ci);font-weight:700}
.t-term .cdx .cdi{flex-direction:row!important;gap:8px;padding:0}
.t-term .cdk{color:var(--c3);font-weight:500}
.t-term .cdv{color:var(--ct)}
.t-term .cdx.two .cdk::after{content:":"}
/* blueprint: title-block rows */
.t-bp .cdx{margin-top:0;border:1.5px solid var(--ci);background:var(--cb);display:block}
.t-bp .cdx .cdi{flex-direction:row!important;gap:10px;align-items:center;padding:calc(10px*var(--cdg)) 16px}
.t-bp .cdi+.cdi{border-top:1px solid var(--ci)}
.t-bp .cdk{font:600 calc(12.5px*var(--cdf))/1.2 var(--mf);letter-spacing:.06em;color:var(--cm);text-transform:uppercase;width:150px;flex:none}
.t-bp .cdk::after{content:none!important}
.t-bp .cdv{font-weight:600}
/* split: info tiles */
.t-mod .cdx{display:grid;grid-template-columns:1fr 1fr;gap:calc(10px*var(--cdg));margin-top:0}
.t-mod .cdx .cdi{flex-direction:column;gap:2px;background:var(--cn);border-radius:12px;padding:calc(10px*var(--cdg)) 14px}
.t-mod .cdi:last-child:nth-child(odd){grid-column:1/-1}
.t-mod .cdk{font:600 calc(12px*var(--cdf))/1.2 var(--mf);color:var(--cm);letter-spacing:.06em;text-transform:uppercase}
.t-mod .cdk::after{content:none!important}
.t-mod .cdv{font:700 1em/1.3 var(--hf)}
/* blossom / ribbon: soft chips */
.t-blo .cdx,.t-rib .cdx{display:flex;flex-wrap:wrap;gap:calc(10px*var(--cdg));justify-content:center;margin-top:calc(14px*var(--cdg))}
.t-blo .cdx .cdi,.t-rib .cdx .cdi{flex:1 1 180px;flex-direction:column;gap:1px;background:var(--cn);border:1.5px solid var(--cn2);border-radius:18px;padding:calc(9px*var(--cdg)) 16px}
.t-rib .cdx .cdi{border:2.5px solid var(--ci);box-shadow:3px 3px 0 var(--cn2);margin-top:0}
.t-blo .cdk,.t-rib .cdk{font:700 calc(12.5px*var(--cdf))/1.2 var(--bf);color:var(--ct)}
.t-blo .cdk::after,.t-rib .cdk::after{content:none!important}
.t-blo .cdv,.t-rib .cdv{font:700 1em/1.3 var(--hf)}
/* illustrated six: second info box */
.cv .cdx{display:grid;grid-template-columns:1fr 1fr;column-gap:26px;row-gap:calc(4px*var(--cdg));width:510px;align-self:center;margin-top:calc(14px*var(--cdg));padding:calc(11px*var(--cdg)) 28px;background:var(--cn);border:1.5px solid var(--ca);border-radius:16px;--cdb:15px}
.cv .cdx .cdi{flex-direction:column;gap:0}
.cv .cdk{color:var(--ct);font-size:.82em}
.cv .cdk::after{content:none!important}
.cv .cdv{font-weight:700;color:var(--ci)}
.t-sak .cdx{width:500px;border:0;border-left:5px solid var(--ca);border-radius:4px 16px 16px 4px;align-self:flex-start}
.t-lil .cdx{background:var(--cc);box-shadow:inset 0 0 0 4px var(--cn)}
.t-nav .cdx{border-color:var(--cdk);border-left-width:6px;border-radius:18px 36px 36px 18px}
.t-cir .cdx{border-color:var(--cdk);border-left-width:5px;border-radius:14px}
.t-bur .cdx,.t-eme .cdx{border-color:var(--cdk)}
.t-eme .cdx{border-radius:22px}

/* ================= v3: shared base for the eight new layouts ================= */
.nx .art{position:absolute;left:0;top:0;width:794px;height:1123px;z-index:0}
.nx .in{position:absolute;inset:0;z-index:1;display:flex;flex-direction:column}
.nx .nm{overflow-wrap:anywhere}
.nx .pb h4{margin:0}
.nx .ttl{text-wrap:balance}

/* ---- 13 Rose Editorial ---- */
.t-ros{background:var(--cb)}
.t-ros .in{padding:52px 66px 46px}
.t-ros .mt{display:flex;justify-content:space-between;align-items:flex-end;gap:24px}
.t-ros .lg{width:210px;height:78px;justify-content:flex-start}
.t-ros .iss{text-align:right;display:flex;flex-direction:column;align-items:flex-end;max-width:300px}
.t-ros .iss .tp{font:italic 400 18px/1 var(--bf);color:var(--ct)}
.t-ros .iss .num{font:italic 400 104px/.95 var(--hf);color:var(--ca);overflow-wrap:anywhere;text-align:right}
.t-ros .mr{height:0;border-top:1px solid var(--ci);border-bottom:1px solid var(--ci);padding-top:3px;margin-top:14px}
.t-ros .dp{margin-top:14px;text-align:center;font:italic 400 19px/1.3 var(--hf);color:var(--ci);letter-spacing:.04em}
.t-ros .mm{flex:1;display:flex;flex-direction:column;justify-content:center;padding:14px 0 10px}
.t-ros .on{font:italic 400 21px/1.2 var(--bf);color:var(--ct)}
.t-ros .ttl{margin-top:6px;font:var(--hw) 84px/1.02 var(--hf);font-style:italic;color:var(--ci);max-width:640px;text-wrap:balance}
.t-ros .ul{width:120px;height:3px;background:var(--ca);margin:18px 0 20px}
.t-ros .meta,.t-ros .cdx{margin-top:0}
.t-ros .row{display:flex;gap:16px;align-items:baseline;border-bottom:1px solid var(--cl);padding:8px 0}
.t-ros .row .k,.t-ros .cdk{font:italic 400 15px/1.3 var(--bf);color:var(--cm);width:150px;flex:none}
.t-ros .row .k::after,.t-ros .cdk::after{content:none!important}
.t-ros .row .v{border:0;font:600 19px/1.3 var(--hf);min-height:0}
.t-ros .cdx{--cdb:19px}
.t-ros .cdx .cdi{border-bottom:1px solid var(--cl);padding:calc(8px*var(--cdg)) 0;flex-direction:row!important;gap:16px;align-items:baseline}
.t-ros .cdk{font-size:calc(15px*var(--cdf))}
.t-ros .cdv{font:600 1em/1.3 var(--hf)}
.t-ros .cols{display:grid;grid-template-columns:1fr 1fr;gap:0;margin-top:18px}
.t-ros .cols .pb{padding:0 26px 0 0}
.t-ros .cols .pb+.pb{padding:0 0 0 26px;border-left:1px solid var(--cl)}
.t-ros .pb h4{font:italic 600 16px/1.2 var(--bf);color:var(--ct);border-bottom:1.5px solid var(--ca);padding-bottom:6px;margin-bottom:10px}
.t-ros .pb .nm{font:600 21px/1.25 var(--hf);color:var(--ci)}
.t-ros .pb p{font-size:15px}
.t-ros .ft{margin-top:20px;display:flex;align-items:center;gap:16px;justify-content:center;font:italic 400 17px/1.2 var(--bf)}
.t-ros .ft::before,.t-ros .ft::after{content:"";flex:1;height:1px;background:var(--ca);opacity:.6}
.t-ros .ft .dtxt{font:600 20px/1.2 var(--hf);color:var(--ct);font-style:normal}

/* ---- 17 Obsidian ---- */
.t-obs{background:var(--cb)}
.t-obs .in{padding:54px 60px 48px}
.t-obs .mt{display:flex;justify-content:space-between;align-items:flex-start;gap:20px}
.t-obs .lg{width:230px;height:76px;background:#fff;border-radius:6px;padding:6px 14px}
.t-obs .iss{text-align:right;max-width:280px}
.t-obs .iss .tp{font:700 15px/1.2 var(--bf);color:var(--ca);letter-spacing:.14em;text-transform:uppercase}
.t-obs .iss .num{font:800 100px/.95 var(--hf);color:transparent;-webkit-text-stroke:2px var(--ci);overflow-wrap:anywhere}
.t-obs .dp{margin-top:20px;display:flex;align-items:center;gap:14px;font:600 17px/1.3 var(--bf);color:var(--cm)}
.t-obs .dp::before{content:"";width:44px;height:4px;background:var(--ca);flex:none}
.t-obs .mm{flex:1;display:flex;flex-direction:column;justify-content:center;padding:10px 0}
.t-obs .on{font:600 16px/1.2 var(--bf);color:var(--ca);letter-spacing:.1em;text-transform:uppercase}
.t-obs .ttl{margin-top:8px;font:800 78px/1.02 var(--hf);text-transform:uppercase;color:var(--ci);letter-spacing:-.01em;max-width:660px}
.t-obs .grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:22px}
.t-obs .grid .row,.t-obs .cdx .cdi{flex-direction:column;gap:2px;background:var(--cn);border-top:3px solid var(--ca);padding:10px 16px 11px;clip-path:polygon(0 0,100% 0,100% calc(100% - 12px),calc(100% - 12px) 100%,0 100%)}
.t-obs .grid .row:first-child{grid-column:1/-1}
.t-obs .grid .row .k,.t-obs .cdk{font:600 12px/1.2 var(--bf);color:var(--cm);letter-spacing:.1em;text-transform:uppercase}
.t-obs .grid .row .k::after,.t-obs .cdk::after{content:none!important}
.t-obs .grid .row .v{border:0;font:700 19px/1.25 var(--hf);min-height:0}
.t-obs .cdx{display:grid;grid-template-columns:1fr 1fr;gap:calc(12px*var(--cdg));margin-top:calc(12px*var(--cdg));--cdb:19px}
.t-obs .cdx .cdi{padding:calc(10px*var(--cdg)) 16px calc(11px*var(--cdg))}
.t-obs .cdk{font-size:calc(12px*var(--cdf))}
.t-obs .cdv{font:700 1em/1.25 var(--hf)}
.t-obs .cdi:last-child:nth-child(odd){grid-column:1/-1}
.t-obs .cols{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:18px}
.t-obs .pb{background:var(--cn2);padding:16px 20px;clip-path:polygon(0 0,calc(100% - 18px) 0,100% 18px,100% 100%,0 100%)}
.t-obs .pb h4{font:700 13px/1.2 var(--bf);color:var(--ca);letter-spacing:.14em;text-transform:uppercase;margin-bottom:8px}
.t-obs .pb .nm{font:800 20px/1.25 var(--hf)}
.t-obs .pb p{font-size:14.5px;line-height:1.4;margin:2px 0}
.t-obs .dt{margin-top:16px;align-self:flex-start;background:var(--ca);color:var(--co);padding:11px 30px 11px 22px;display:flex;gap:12px;align-items:baseline;font:700 16px/1.2 var(--bf);clip-path:polygon(0 0,100% 0,calc(100% - 14px) 100%,0 100%)}
.t-obs .dt .dtxt{font-weight:800;font-size:20px}

/* ---- 19 Algorithmic ---- */
.t-alg{background:var(--cb)}
.t-alg .in{padding:46px 56px 40px 0}
.t-alg .gut{position:absolute;left:0;top:0;bottom:0;width:64px;background:var(--cn);border-right:1px solid var(--cl);z-index:0}
.t-alg .lgrow{padding-left:92px;display:flex;align-items:center;justify-content:space-between;gap:20px}
.t-alg .lg{width:230px;height:72px;justify-content:flex-start}
.t-alg .code{counter-reset:ln;margin-top:14px;font:500 calc(15.5px*var(--cdf))/calc(20px + 7px*var(--cdg)) var(--mf);flex:1;display:flex;flex-direction:column;justify-content:center;min-height:0}
.t-alg .cl,.t-alg .cdi{position:relative;padding-left:92px;counter-increment:ln;min-width:0}
.t-alg .cl::before,.t-alg .cdi::before{content:counter(ln);position:absolute;left:0;width:48px;text-align:right;color:var(--cm);opacity:.75;font-weight:400}
.t-alg .cm{color:var(--cm)}
.t-alg .kw{color:var(--c2);font-weight:700}
.t-alg .key{color:var(--c3)}
.t-alg .str{color:var(--ct)}
.t-alg .cl.i1{padding-left:120px}.t-alg .cl.i2{padding-left:148px}
.t-alg .ttlrow{padding-left:120px;margin:2px 0;counter-increment:ln;position:relative}
.t-alg .ttlrow::before{content:counter(ln);position:absolute;left:0;width:48px;text-align:right;color:var(--cm);opacity:.75;font:400 15px/27px var(--mf)}
.t-alg .ttl{font:800 50px/1.08 var(--hf);color:var(--ci);padding-left:0}
.t-alg .cdx{margin:0;width:auto;display:block;font-size:inherit;line-height:inherit}
.t-alg .cdx .cdi{display:block;padding:0 0 0 120px;font-family:var(--mf)}
.t-alg .cdx .cdi>*{display:inline}
.t-alg .cdk{color:var(--c3);font-weight:500}
.t-alg .cdk::after{content:": " !important}
.t-alg .cdv{color:var(--ct)}
.t-alg .cdv::before{content:'"'}.t-alg .cdv::after{content:'",'}
.t-alg .cdx.two{display:block}
.t-alg .cdx.two .cdi{flex-direction:row}
.t-alg .cdx.two .cdk::after{content:": "}

/* illustrated six: let spacing yield to the overflow guard (identical at level 0) */
.cv .in{padding-top:calc(24px + 26px*var(--cdg));padding-bottom:calc(20px + 28px*var(--cdg))}
.t-sak .in{padding-top:calc(22px + 26px*var(--cdg));padding-bottom:calc(18px + 28px*var(--cdg))}
.cv .md{padding:calc(10px*var(--cdg)) 0 calc(16px*var(--cdg))}
.cv .onr{margin-top:calc(22px*var(--cdg))}
.cv .cb{margin-top:calc(24px*var(--cdg));padding-top:calc(17px*var(--cdg));padding-bottom:calc(17px*var(--cdg))}
.t-sak .cb{margin-top:calc(26px*var(--cdg));padding-top:calc(13px*var(--cdg));padding-bottom:calc(13px*var(--cdg))}
.cv .ppl{margin-top:calc(26px*var(--cdg))}
.t-sak .ppl{margin-top:calc(22px*var(--cdg))}
.cv .dr{margin-top:calc(24px*var(--cdg))}

/* v3 fixes */
.t-term .cdx .cdi{gap:8px!important}
.t-bp .cdx .cdi{gap:10px!important}
.t-ros .cdx .cdi{gap:16px!important}

`;document.head.appendChild(s);})();
