/* Aure · Pedido fácil — assistente de pedido passo a passo.
   Usa o mesmo motor de preços, sacola, dados e pagamento do site (window.AURE_ENG). */
(function(){
  var E = window.AURE_ENG; if (!E) return;
  var st = E.st, D = E.D;
  var $ = function(s, r){ return (r||document).querySelector(s); };
  var brl = function(v){ return 'R$ ' + v.toFixed(2).replace('.', ','); };
  var esc = function(t){ return String(t==null?'':t).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); };

  /* ---------- estilo ---------- */
  var css = `
  .wz-on{overflow:hidden!important}
  .wz-bag{position:relative}
  .wz-bag svg{width:22px;height:22px}
  .wz-bag i{position:absolute;top:-4px;right:-4px;min-width:22px;height:22px;border-radius:999px;background:linear-gradient(150deg,#F6DCB4,#C9935A);color:#3a0812;font:700 12.5px/22px Jost;font-style:normal;text-align:center;padding:0 6px;box-shadow:0 3px 8px rgba(0,0,0,.4)}
  .wz-bag.pulo{animation:wzPulo .5s ease}
  @keyframes wzPulo{0%{transform:scale(1)}40%{transform:scale(1.22)}100%{transform:scale(1)}}
  #wz-sheet{position:absolute;inset:0;z-index:5;display:none;flex-direction:column;justify-content:flex-end;background:rgba(10,1,4,.6);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px)}
  #wz-sheet.on{display:flex}
  #wz-sheet .sh{max-height:82%;overflow:auto;background:linear-gradient(180deg,#4a0c18,#2a060c);border-top:1px solid rgba(201,147,90,.4);border-radius:30px 30px 0 0;padding:12px 18px calc(18px + env(safe-area-inset-bottom));animation:wzSobe .35s cubic-bezier(.2,.8,.2,1)}
  @keyframes wzSobe{from{transform:translateY(40px);opacity:0}to{transform:none;opacity:1}}
  #wz-sheet .puxa{width:44px;height:5px;border-radius:5px;background:rgba(233,197,154,.35);margin:0 auto 14px}
  #wz-sheet .in2{max-width:620px;margin:0 auto}
  #wz-sheet .bts{display:flex;flex-direction:column;gap:10px;margin-top:18px}
  .wz-tem{display:inline-block;margin-top:8px;font:500 13px Jost;color:#3a0812;background:linear-gradient(150deg,#F6DCB4,#C9935A);border-radius:999px;padding:3px 11px}
  .wz-tem.lt{background:none;border:1px solid rgba(201,147,90,.5);color:#E9C59A}
  #wz{--ouro:#E9C59A;--ouro2:#C9935A;--cr:#F6EADD;--sv:#D9C2B4;--ln:rgba(201,147,90,.32);position:fixed;inset:0;z-index:9000;display:none;flex-direction:column;background:radial-gradient(130% 60% at 50% 0%,#5e1220 0%,#3a0812 48%,#1f0408 100%);color:var(--cr);font-family:Jost,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
  #wz.on{display:flex;animation:wzIn .45s cubic-bezier(.2,.8,.2,1)}
  @keyframes wzIn{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}
  @keyframes wzPasso{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
  #wz *{box-sizing:border-box}
  .wz-top{flex:none;display:flex;align-items:center;gap:10px;padding:14px 16px 12px}
  .wz-top button{flex:none;height:46px;min-width:46px;border-radius:999px;border:1px solid var(--ln);background:rgba(255,255,255,.04);color:var(--cr);font:500 16px Jost;padding:0 16px;cursor:pointer;display:flex;align-items:center;gap:6px}
  .wz-top button:disabled{visibility:hidden}
  .wz-tt{flex:1;text-align:center}
  .wz-tt b{display:block;font:400 22px/1 Cinzel;letter-spacing:.16em;padding-left:.16em;background:linear-gradient(100deg,#C9935A,#F6DCB4 45%,#E9C59A 60%,#B8834F);-webkit-background-clip:text;background-clip:text;color:transparent}
  .wz-tt small{display:block;margin-top:7px;font:400 12.5px Jost;letter-spacing:.22em;text-transform:uppercase;color:var(--ouro2)}
  .wz-bar{flex:none;height:2px;margin:0 22px;background:rgba(201,147,90,.18);border-radius:2px}
  .wz-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#C9935A,#F6DCB4);border-radius:2px;transition:width .5s ease;box-shadow:0 0 12px rgba(246,220,180,.6)}
  .wz-body{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}
  .wz-in{max-width:620px;margin:0 auto;padding:26px 18px 34px;animation:wzPasso .4s ease}
  .wz-k{font:500 12.5px Jost;letter-spacing:.3em;text-transform:uppercase;color:var(--ouro2);margin:0 0 10px}
  .wz-h{font:500 36px/1.12 "Cormorant Garamond",Georgia,serif;color:#FBEFE3;margin:0 0 10px;letter-spacing:.005em}
  .wz-h em{font-style:italic;color:var(--ouro)}
  .wz-p{font:300 18px/1.5 Jost;color:var(--sv);margin:0 0 24px}
  .wz-g{display:grid;gap:14px}
  .wz-g.dois{grid-template-columns:1fr 1fr}
  .wz-op{position:relative;width:100%;display:flex;align-items:center;gap:16px;text-align:left;border:1px solid var(--ln);background:linear-gradient(160deg,rgba(255,255,255,.06),rgba(255,255,255,.015));border-radius:26px;padding:16px;cursor:pointer;font:inherit;color:inherit;transition:transform .18s,border-color .2s,background .2s,box-shadow .2s;min-height:86px}
  .wz-op:active{transform:scale(.985)}
  .wz-op.on{border-color:var(--ouro);background:linear-gradient(160deg,rgba(233,197,154,.16),rgba(233,197,154,.04));box-shadow:0 0 0 1px var(--ouro),0 14px 34px rgba(0,0,0,.35)}
  .wz-op.on::after{content:"✓";position:absolute;top:12px;right:14px;width:30px;height:30px;border-radius:50%;background:linear-gradient(150deg,#F6DCB4,#C9935A);color:#3a0812;font:700 16px/30px Jost;text-align:center}
  .wz-op img{flex:none;width:100px;height:100px;object-fit:cover;border-radius:20px;box-shadow:0 10px 24px rgba(0,0,0,.4)}
  .wz-op .ic{flex:none;width:64px;height:64px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:1px solid var(--ln);color:var(--ouro);font:400 26px Cinzel}
  .wz-op .sw{flex:none;width:60px;height:60px;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(255,255,255,.15),0 8px 18px rgba(0,0,0,.4)}
  .wz-op b{display:block;font:500 25px/1.15 "Cormorant Garamond",Georgia,serif;color:#FBEFE3;padding-right:30px}
  .wz-op small{display:block;margin-top:6px;font:300 16px/1.4 Jost;color:var(--sv)}
  .wz-op em{display:inline-block;margin-top:9px;font:500 15px Jost;font-style:normal;color:var(--ouro);border:1px solid var(--ln);border-radius:999px;padding:4px 13px}
  .wz-op.tg{padding-top:24px}
  .wz-op .tag{position:absolute;top:-11px;left:18px;font:500 11.5px Jost;letter-spacing:.2em;background:linear-gradient(150deg,#F6DCB4,#C9935A);color:#3a0812;border-radius:999px;padding:5px 13px}
  .wz-num{flex-direction:column;justify-content:center;text-align:center;gap:4px;min-height:128px}
  .wz-num b{font:500 50px/1 "Cormorant Garamond",Georgia,serif;padding:0;color:var(--ouro)}
  .wz-num small{margin:0}
  .wz-st{display:flex;align-items:center;justify-content:center;gap:22px;margin:20px 0 4px}
  .wz-st button{width:64px;height:64px;border-radius:50%;border:1px solid var(--ln);background:rgba(255,255,255,.05);font:400 30px Jost;color:var(--ouro);cursor:pointer}
  .wz-st button:disabled{opacity:.3}
  .wz-st b{font:500 46px "Cormorant Garamond",serif;min-width:70px;text-align:center}
  .wz-cnt{position:sticky;top:0;z-index:2;margin:-6px -18px 16px;padding:12px 18px;background:rgba(42,6,12,.94);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);font:400 17px Jost;color:var(--cr);display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--ln)}
  .wz-cnt span{font:500 14.5px Jost;border-radius:999px;padding:6px 14px;border:1px solid var(--ln);color:var(--ouro)}
  .wz-cnt span.ok{background:linear-gradient(150deg,#F6DCB4,#C9935A);border-color:transparent;color:#3a0812}
  /* sabores com foto */
  .wz-sab{display:flex;flex-direction:row;gap:16px;align-items:center;border:1px solid var(--ln);background:linear-gradient(160deg,rgba(255,255,255,.06),rgba(255,255,255,.015));border-radius:26px;padding:12px;transition:border-color .2s,background .2s;text-align:left;width:100%;font:inherit;color:inherit}
  button.wz-sab{cursor:pointer}
  .wz-sab.on{border-color:var(--ouro);background:linear-gradient(160deg,rgba(233,197,154,.14),rgba(233,197,154,.03))}
  .wz-ft{position:relative;flex:none;width:124px;height:124px;border-radius:17px;padding:5px;background:linear-gradient(160deg,#F6DCB4,#C9935A 55%,#9c6a3a);box-shadow:0 12px 26px rgba(0,0,0,.45)}
  .wz-ft::before{content:'';position:absolute;inset:5px;border-radius:12px;background:radial-gradient(circle at 30% 25%,#6e1626,#3a0812 60%,#24050b)}
  .wz-ft img{position:absolute;inset:5px;width:calc(100% - 10px);height:calc(100% - 10px);object-fit:cover;border-radius:12px;padding:0}
  .wz-ft:has(img) .gr{display:none}
  .wz-ft .leg{position:absolute;right:8px;bottom:7px;font:400 11px Jost;letter-spacing:.08em;color:#FBEFE3;background:rgba(26,4,8,.6);border-radius:999px;padding:3px 9px}
  .wz-ft img+.leg{display:inline-block}.wz-ft .leg{display:none}
  .wz-sab .lin{flex:1;min-width:0;display:flex;flex-direction:column;gap:12px}
  .wz-ft .gr{position:absolute;inset:5px;display:flex;flex-direction:row;flex-wrap:wrap;align-content:center;align-items:center;justify-content:center;gap:9px}
  .wz-ft .gr i{width:22px;height:22px;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(255,255,255,.18),0 3px 8px rgba(0,0,0,.45)}
  .wz-ft .sem{position:absolute;left:0;right:0;bottom:7px;text-align:center;font:400 9.5px Jost;letter-spacing:.14em;text-transform:uppercase;color:rgba(246,234,221,.55)}
  .wz-sab .n{flex:1;display:flex;flex-direction:column;justify-content:center;min-width:0}
  .wz-sab .n b{display:block;font:500 25px/1.1 "Cormorant Garamond",Georgia,serif;color:#FBEFE3}
  .wz-ings{display:flex;flex-wrap:wrap;gap:5px 10px;margin-top:7px}
  .wz-ings span{display:inline-flex;align-items:center;gap:6px;font:300 14.5px Jost;color:var(--sv)}
  .wz-ings i{width:9px;height:9px;border-radius:50%;flex:none}
  .wz-sab .ctl{display:flex;align-items:center;gap:10px}
  .wz-sab .ctl button{width:46px;height:46px;border-radius:50%;border:1px solid var(--ln);background:rgba(255,255,255,.05);font:400 24px Jost;color:var(--ouro);cursor:pointer}
  .wz-sab .ctl button.mais{background:linear-gradient(150deg,#F6DCB4,#C9935A);border:0;color:#3a0812}
  .wz-sab .ctl button:disabled{opacity:.25}
  .wz-sab .ctl b{min-width:26px;text-align:center;font:500 26px "Cormorant Garamond",serif;color:#FBEFE3}
  .wz-chips{display:flex;flex-wrap:wrap;gap:10px}
  .wz-chip{display:inline-flex;align-items:center;gap:9px;border:1px solid var(--ln);background:rgba(255,255,255,.04);border-radius:999px;padding:13px 20px;font:400 18px Jost;color:var(--cr);cursor:pointer}
  .wz-chip i{width:12px;height:12px;border-radius:50%}
  .wz-chip.on{background:linear-gradient(150deg,#F6DCB4,#C9935A);border-color:transparent;color:#3a0812;font-weight:500}
  .wz-chip:disabled{opacity:.3}
  .wz-card{border:1px solid var(--ln);background:linear-gradient(160deg,rgba(255,255,255,.07),rgba(255,255,255,.02));border-radius:30px;overflow:hidden;box-shadow:0 24px 50px rgba(0,0,0,.35)}
  .wz-card>img{display:block;width:100%;height:200px;object-fit:cover}
  .wz-card .c{padding:20px 22px 22px}
  .wz-ln{display:flex;gap:12px;padding:13px 0;border-bottom:1px solid rgba(201,147,90,.18);font:300 18px/1.4 Jost}
  .wz-ln:last-of-type{border:0}
  .wz-ln span{flex:none;width:100px;font-size:13px;letter-spacing:.18em;text-transform:uppercase;color:var(--ouro2);padding-top:4px}
  .wz-ln b{font-weight:400;color:#FBEFE3}
  .wz-preco{margin-top:8px;padding:16px 20px;border-radius:22px;background:rgba(233,197,154,.09);border:1px solid var(--ln);display:flex;justify-content:space-between;align-items:center;font:300 17px Jost;color:var(--sv)}
  .wz-preco b{font:500 36px "Cormorant Garamond",serif;color:var(--ouro)}
  .wz-it{display:flex;align-items:center;gap:12px;border:1px solid var(--ln);background:linear-gradient(160deg,rgba(255,255,255,.06),rgba(255,255,255,.015));border-radius:24px;padding:16px 14px 16px 18px}
  .wz-it .n{flex:1}.wz-it .n b{display:block;font:500 22px "Cormorant Garamond",serif;color:#FBEFE3}.wz-it .n small{display:block;margin-top:4px;font:300 15px/1.4 Jost;color:var(--sv)}
  .wz-it .v{font:500 22px "Cormorant Garamond",serif;color:var(--ouro);white-space:nowrap}
  .wz-it .x{width:42px;height:42px;border-radius:50%;border:1px solid var(--ln);background:none;color:var(--sv);font:400 16px Jost;cursor:pointer}
  .wz-tot{display:flex;justify-content:space-between;align-items:center;padding:20px 6px 4px;font:300 15px Jost;letter-spacing:.24em;text-transform:uppercase;color:var(--ouro2)}
  .wz-tot b{font:500 38px "Cormorant Garamond",serif;letter-spacing:0;color:var(--ouro)}
  .wz-bt{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:64px;border:0;border-radius:999px;font:500 19px Jost;letter-spacing:.02em;cursor:pointer;padding:0 24px;text-decoration:none}
  .wz-bt.pri{background:linear-gradient(150deg,#F6DCB4 0%,#E2B985 45%,#C08A52 100%);color:#3a0812;box-shadow:0 14px 30px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.5)}
  .wz-bt.sec{background:none;color:var(--ouro);border:1px solid var(--ln)}
  .wz-bt:disabled{opacity:.32;box-shadow:none}
  .wz-foot{flex:none;background:rgba(26,4,8,.92);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-top:1px solid rgba(201,147,90,.2);padding:12px 18px calc(12px + env(safe-area-inset-bottom))}
  .wz-foot .in{max-width:620px;margin:0 auto;display:flex;flex-direction:column;gap:9px}
  .wz-foot .px{display:flex;justify-content:space-between;align-items:baseline;font:300 15px Jost;color:var(--sv)}
  .wz-foot .px b{font:500 28px "Cormorant Garamond",serif;color:var(--ouro)}
  .wz-foot .aviso{font:400 15px Jost;color:var(--ouro);text-align:center}
  #wz label{display:block;font:400 13px Jost;letter-spacing:.2em;text-transform:uppercase;color:var(--ouro2);margin:0 0 20px}
  #wz label small{font-weight:300;letter-spacing:0;text-transform:none;color:var(--sv)}
  #wz select,#wz input[type=text],#wz input:not([type]),#wz input[type=tel],#wz input[type=time]{display:block;width:100%;margin-top:10px;height:62px;border-radius:20px;border:1px solid var(--ln);background:rgba(255,255,255,.05);padding:0 20px;font:400 20px Jost;letter-spacing:0;text-transform:none;color:#FBEFE3;outline:none;-webkit-appearance:none;appearance:none;color-scheme:dark}
  #wz input::placeholder{color:rgba(217,194,180,.5)}
  #wz input:focus{border-color:var(--ouro);box-shadow:0 0 0 3px rgba(233,197,154,.15)}#wz select{padding-right:48px;background:rgba(255,255,255,.05) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='9'%3E%3Cpath d='M1 1l6 6 6-6' stroke='%23E9C59A' stroke-width='1.8' fill='none'/%3E%3C/svg%3E") no-repeat right 20px center}#wz select option{color:#2a0f14;background:#FFF6EC}#wz select:focus{border-color:var(--ouro);box-shadow:0 0 0 3px rgba(233,197,154,.15)}#wz #f-cid-av{display:block;font:300 15px Jost;margin:-8px 0 16px}
  .wz-dias{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
  .wz-dia{border:1px solid var(--ln);background:rgba(255,255,255,.04);border-radius:22px;padding:13px 6px;text-align:center;cursor:pointer;font:inherit;color:var(--cr)}
  .wz-dia small{display:block;font:400 12.5px Jost;letter-spacing:.18em;text-transform:uppercase;color:var(--ouro2)}
  .wz-dia b{display:block;font:500 28px/1.1 "Cormorant Garamond",serif;margin-top:3px}
  .wz-dia.on{background:linear-gradient(150deg,#F6DCB4,#C9935A);border-color:transparent;color:#3a0812}.wz-dia.on small{color:#5e1220}
  .wz-sub{font:400 13px Jost;letter-spacing:.24em;color:var(--ouro2);margin:28px 0 12px}
  #wz .pagw{color:var(--cr)}
  #wz .pagw .pg-st{font:400 21px "Cormorant Garamond",serif;color:#FBEFE3;display:flex;align-items:center;gap:12px;margin:20px 0 12px}
  #wz .pagw .pg-n{width:30px;height:30px;border-radius:50%;border:1px solid var(--ouro);color:var(--ouro);display:inline-flex;align-items:center;justify-content:center;font:400 14px Jost}
  #wz .pagw .pg-g{display:grid;grid-template-columns:1fr 1fr;gap:12px}
  #wz .pagw .pg-g button{border:1px solid var(--ln);background:rgba(255,255,255,.04);border-radius:24px;padding:18px 12px;font:inherit;color:var(--cr);cursor:pointer;text-align:center;display:flex;flex-direction:column;align-items:center;gap:5px}
  #wz .pagw .pg-g button svg{width:28px;height:28px;color:var(--ouro)}
  #wz .pagw .pg-g button b{font:500 22px "Cormorant Garamond",serif;color:#FBEFE3}
  #wz .pagw .pg-g button em{font:500 15px Jost;font-style:normal;color:var(--ouro)}
  #wz .pagw .pg-g button small{font:300 14px/1.35 Jost;color:var(--sv)}
  #wz .pagw .pg-g button.on{border-color:var(--ouro);background:rgba(233,197,154,.12);box-shadow:0 0 0 1px var(--ouro)}
  #wz .pagw .pg-res{margin-top:14px;font:300 16.5px/1.5 Jost;color:var(--cr);background:rgba(233,197,154,.08);border:1px solid var(--ln);border-radius:20px;padding:14px 16px}
  #wz .pagw .pg-res:empty{display:none}
  #wz .pagw .pg-res small,#wz .pagw .pg-res *{opacity:1!important}
  #wz .pagw .pg-res small{color:var(--sv)}
  #wz .pagw .pg-res b{color:var(--ouro)}
  #wz #pedir{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:66px;margin-top:24px;border-radius:999px;background:linear-gradient(150deg,#F6DCB4 0%,#E2B985 45%,#C08A52 100%);color:#3a0812;font:500 19px Jost;letter-spacing:.02em;text-decoration:none;box-shadow:0 14px 30px rgba(0,0,0,.4);transform:none!important}
  .wz-ab{position:fixed;left:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:800;display:flex;align-items:center;gap:10px;border:0;border-radius:999px;padding:0 26px;height:60px;background:linear-gradient(150deg,#F6DCB4 0%,#E2B985 45%,#C08A52 100%);color:#3a0812;font:500 18px Jost;box-shadow:0 14px 34px rgba(0,0,0,.5);cursor:pointer;white-space:nowrap;transition:opacity .3s,transform .3s}
  .wz-ab.esc{opacity:0;pointer-events:none;transform:translateY(20px)}
  .wz-lanc{max-width:620px;margin:10px auto 0;text-align:center}
  .wz-lanc .wz-bt{max-width:420px;margin:18px auto 0}
  .wz-lanc p{font:300 18px/1.5 Jost;opacity:.85}
  @media (max-width:380px){.wz-op img{width:82px;height:82px}.wz-h{font-size:32px}}
  `;
  var sEl = document.createElement('style'); sEl.textContent = css; document.head.appendChild(sEl);

  /* ---------- estrutura ---------- */
  var wz = document.createElement('div'); wz.id = 'wz'; wz.setAttribute('role','dialog'); wz.setAttribute('aria-modal','true'); wz.setAttribute('data-lenis-prevent','');
  wz.innerHTML = '<div class="wz-top"><button type="button" data-wa="voltar" aria-label="Voltar">‹ Voltar</button><div class="wz-tt"><b>AURE</b><small id="wz-etapa"></small></div><button type="button" class="wz-bag" data-wa="verSac" id="wz-bagbt" aria-label="Ver minha sacola"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></svg><i id="wz-qtd">0</i></button><button type="button" data-wa="fechar" aria-label="Fechar">✕</button></div>'
    + '<div class="wz-bar"><i id="wz-prog"></i></div><div class="wz-body" id="wz-body"><div class="wz-in" id="wz-in"></div></div><div class="wz-foot" id="wz-foot"><div class="in" id="wz-fin"></div></div><div id="wz-hold" hidden></div><div id="wz-sheet" role="dialog" aria-label="Sua sacola"><div class="sh"><div class="puxa"></div><div class="in2" id="wz-shin"></div></div></div>';
  document.body.appendChild(wz);
  var body = $('#wz-body'), inn = $('#wz-in'), fin = $('#wz-fin'), hold = $('#wz-hold');

  /* campos do formulário original que o assistente usa (voltam ao lugar ao fechar) */
  var EMP = {};
  function emp(chave, el){ if (!el) return null; if (!EMP[chave]) EMP[chave] = {el:el, pai:el.parentNode, prox:el.nextSibling}; return EMP[chave].el; }
  emp('nome', $('#f-nome') && $('#f-nome').closest('label'));
  emp('tel', $('#f-tel') && $('#f-tel').closest('label'));
  emp('hora', $('#f-hora') && $('#f-hora').closest('label'));
  emp('cid', $('#f-cid') && $('#f-cid').closest('label'));
  emp('cidav', $('#f-cid-av'));
  emp('cart', $('#l-cart'));
  emp('pag', $('.pagw'));
  emp('pedir', $('#pedir'));
  function guarda(){ Object.keys(EMP).forEach(function(k){ hold.appendChild(EMP[k].el); }); }
  function devolve(){ Object.keys(EMP).forEach(function(k){ var o = EMP[k]; if (o.prox && o.prox.parentNode === o.pai) o.pai.insertBefore(o.el, o.prox); else o.pai.appendChild(o.el); }); }
  function poe(id, chave){ var a = $('#'+id, inn); if (a && EMP[chave]) a.appendChild(EMP[chave].el); }
  function dispara(el){ ['input','change'].forEach(function(t){ el.dispatchEvent(new Event(t, {bubbles:true})); }); }

  /* ---------- dados auxiliares ---------- */
  var FMT = {
    q:{nome:'Quadradinhos', img:'q-glow.jpg', txt:'Pedacinhos de cerca de 17 g, em caixas com 4, 6 ou 10'},
    b:{nome:'Barrinhas', img:'b-fila.jpg', txt:'Barrinhas de cerca de 20 g, em caixas com 4, 6 ou 10'},
    t:{nome:'Barra de 115 g', img:'tab-marm.jpg', txt:'Barra inteira, em caixa presente'}
  };
  var CH = [
    {c:'40', nome:'Meio amargo 40%', txt:'Equilibrado e cremoso', cor:'radial-gradient(circle at 35% 30%,#8a5236,#4a2414)'},
    {c:'75', nome:'Amargo 75%', txt:'Intenso e menos doce', cor:'radial-gradient(circle at 35% 30%,#4d2618,#1d0b06)'},
    {c:'br', nome:'Branco', txt:'Suave e bem cremoso', cor:'radial-gradient(circle at 35% 30%,#fffaf0,#ecd9b8)'}
  ];
  var CHN = {'40':'Meio amargo 40%','75':'Amargo 75%','br':'Branco'};
  var SAB = D.s.filter(function(x){ return x[0] !== 'Sortida'; });
  var GRAOS = Object.keys(E.MIX.graos);
  var SVG = function(d){ return '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">'+d+'</svg>'; };
  var IC = {
    presente: SVG('<rect x="3.5" y="9" width="17" height="11.5" rx="1.5"/><path d="M2.8 9h18.4v-3H2.8zM12 6v14.5M12 6c-1.6-3.2-5.6-3.2-5.6-.8 0 1.3 2.4.8 5.6.8zm0 0c1.6-3.2 5.6-3.2 5.6-.8 0 1.3-2.4.8-5.6.8z"/>'),
    natal: SVG('<path d="M12 2.5l1.6 3.3 3.6.5-2.6 2.5.6 3.6L12 10.7l-3.2 1.7.6-3.6-2.6-2.5 3.6-.5zM12 13v8.5M7 21.5h10M8 16.5h8"/>'),
    sortida: SVG('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>'),
    escolho: SVG('<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><path d="M14.5 16.5l2 2 3.5-4"/>'),
    graos: SVG('<path d="M12 4c4 0 6.5 3.4 6.5 7.6S15.6 20 12 20s-6.5-4.2-6.5-8.4S8 4 12 4z"/><path d="M12 4c-1.5 3-1.5 13 0 16"/>'),
    barra: SVG('<rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M5 9.2h14M5 14.8h14M12 3.5v17"/>'),
    caixa: SVG('<path d="M3.5 8.5L12 4l8.5 4.5v8L12 21l-8.5-4.5z"/><path d="M3.5 8.5L12 13l8.5-4.5M12 13v8"/>')
  };
  var COR = {'castanha de caju':'#E2BC85','amêndoa':'#C98E5E','uva-passa':'#7a4469','avelã':'#A06638','nozes':'#8a6444','coco':'#F1E8D8','damasco':'#EE9B4A','blueberry':'#5566b0','castanha-do-pará':'#B07C4F','goji berry':'#D9533F','pistache':'#9DBB62','amendoim':'#D7A86E'};
  function ings(desc){ return String(desc||'').split(/,\s*|\s+e\s+/).map(function(x){ return x.trim(); }).filter(Boolean); }
  function slug(x){ return x.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-'); }
  /* foto real de cada sabor: basta enviar o arquivo sabor-<nome>.jpg (ex.: sabor-classica.jpg) */
  /* foto por formato: -q quadradinho, -t barra, -m barrinha. Sabor sem foto no formato fica sem imagem. */
  var FOTOS = {q:['classica','avela','tropical','noir','pistache','dourada'], t:['classica','avela']};
  function fotoSrc(nome){
    var s = slug(nome);
    if (st.f==='q' || st.f==='t') return FOTOS[st.f].indexOf(s) >= 0 ? 'sabor-'+s+'-'+st.f+'.jpg' : null;
    return 'sabor-'+s+'-m.jpg';
  }
  function foto(nome, desc){
    var gs = ings(desc), src = fotoSrc(nome);
    return '<span class="wz-ft"><span class="gr">'+gs.map(function(g){ return '<i style="background:'+(COR[g.toLowerCase()]||'#C9935A')+'"></i>'; }).join('')+'</span>'
      + (src ? '<img src="'+src+'" alt="Chocolate sabor '+esc(nome)+'" loading="lazy" onerror="this.remove()">' : '') + '</span>';
  }
  function listaIngs(desc){ return '<span class="wz-ings">'+ings(desc).map(function(g){ return '<span><i style="background:'+(COR[g.toLowerCase()]||'#C9935A')+'"></i>'+esc(g.charAt(0).toUpperCase()+g.slice(1))+'</span>'; }).join('')+'</span>'; }
  function minPreco(f, q){ var m = 1e9; Object.keys(D.p).forEach(function(k){ var p = k.split('|'); if (p[1]===f+q && D.p[k] < m) m = D.p[k]; }); return m < 1e9 ? m : null; }
  function totQ(){ return E.totQ(); }
  function umaBarra(){ return st.f==='t' && st.q===1; }
  function dupla(){ return st.f==='t' && st.q===2; }

  /* ---------- navegação ---------- */
  var W = {p:'fmt', hist:[], grupo:null};
  var FLUXO = ['fmt','qtd','choc','sab','rev','sac','dados','data','pres','pag'];
  var NOMES = {fechado:'Fechado hoje', fmt:'O que você quer', prontas:'Caixas prontas', qtd:'Quantidade', choc:'Chocolate', choc2:'Chocolate', sab:'Sabor', sq:'Sabores', gr:'Grãos', rev:'Confira', sac:'Sua sacola', dados:'Seus dados', data:'Retirada', pres:'Presente', pag:'Pagamento'};
  var POS = {fechado:0, fmt:0, prontas:0, qtd:1, choc:2, choc2:2, sab:3, sq:3, gr:3, rev:4, sac:5, dados:6, data:7, pres:8, pag:9};
  function ir(p){ W.hist.push(W.p); W.p = p; desenha(true); }
  function voltar(){ if (!W.hist.length) return fechar(); W.p = W.hist.pop(); desenha(true); }
  function abrir(p, limpa){
    if (limpa !== false){ W.hist = []; }
    W.p = p || (E.SAC.length && E.getADD() ? 'sac' : 'fmt');
    if (window.AURE_FECHADO_HOJE && window.AURE_FECHADO_HOJE()){ W.hist = []; W.p = 'fechado'; }
    wz.classList.add('on'); document.documentElement.classList.add('wz-on'); document.body.classList.add('wz-on');
    if (window.__lenis) window.__lenis.stop();
    desenha(true);
  }
  function fechar(){ guarda(); devolve(); wz.classList.remove('on'); document.documentElement.classList.remove('wz-on'); document.body.classList.remove('wz-on'); if (window.__lenis) window.__lenis.start(); E.render(false); }
  window.AURE_PEDIDO_FACIL = abrir;

  /* ---------- telas ---------- */
  function op(attrs, on, conteudo){ return '<button type="button" class="wz-op'+(on?' on':'')+'" '+attrs+'>'+conteudo+'</button>'; }
  var T = {};
  T.fmt = function(){
    var h = '<p class="wz-k">Monte sua caixa</p><h1 class="wz-h">O que você quer <em>pedir?</em></h1><p class="wz-p">Toque em uma opção para começar.</p><div class="wz-g">';
    ['q','b','t'].forEach(function(f){ var F = FMT[f]; h += op('data-wa="fmt" data-wv="'+f+'"', false, '<img src="'+F.img+'" alt=""><div><b>'+F.nome+'</b><small>'+F.txt+'</small></div>'); });
    h += op('data-wa="prontas" data-wv="pres"', false, '<span class="ic">'+IC.presente+'</span><div><b>Caixas prontas para presente</b><small>Já montadas, é só escolher</small></div>');
    if (E.PRONTAS.some(function(p){ return p.g==='natal'; })) h += op('data-wa="prontas" data-wv="natal"', false, '<span class="ic">'+IC.natal+'</span><div><b>Edição de Natal</b><small>Caixas especiais da época</small></div>');
    return h + '</div>';
  };
  T.prontas = function(){
    var h = '<p class="wz-k">'+(W.grupo==='natal'?'Edição especial':'Para presentear')+'</p><h1 class="wz-h">'+(W.grupo==='natal'?'Edição de <em>Natal</em>':'Caixas <em>prontas</em>')+'</h1><p class="wz-p">Toque na caixa que você quer.</p><div class="wz-g">';
    E.PRONTAS.forEach(function(p, i){ if (p.g !== W.grupo) return; var v = E.precoDe(p.st);
      h += op('data-wa="pronta" data-wv="'+i+'"', false, '<img src="'+FMT[p.st.f].img+'" alt=""><div><b>'+esc(p.nome)+'</b><small>'+esc(p.desc)+'</small><em>'+(v?brl(v):'Valor a confirmar')+'</em></div>'); });
    return h + '</div>';
  };
  T.qtd = function(){
    var h = '<p class="wz-k">'+FMT[st.f].nome+'</p><h1 class="wz-h">Quantos <em>chocolates?</em></h1><p class="wz-p">Escolha o tamanho da caixa.</p>';
    if (st.f==='t'){
      h += '<div class="wz-g">' + op('data-wa="qtd" data-wv="1"', st.q===1, '<span class="ic">'+IC.barra+'</span><div><b>1 barra</b><small>Em caixa individual</small>'+(minPreco('t',1)?'<em>a partir de '+brl(minPreco('t',1))+'</em>':'')+'</div>')
        + op('data-wa="qtd" data-wv="2"', st.q===2, '<span class="ic">'+IC.caixa+'</span><div><b>Caixa com 2 barras</b><small>Ótima para presentear</small>'+(minPreco('t',2)?'<em>a partir de '+brl(minPreco('t',2))+'</em>':'')+'</div>') + '</div>';
      return h;
    }
    h += '<div class="wz-g dois">';
    [4,6,10].forEach(function(n){ var m = minPreco(st.f, n); h += op('data-wa="qtd" data-wv="'+n+'"', st.q===n, '<b>'+n+'</b><small>'+(m?'a partir de '+brl(m):'')+'</small>').replace('class="wz-op','class="wz-op wz-num'); });
    h += op('data-wa="qtdmais"', st.q==='+', '<b>+10</b><small>Valor combinado pelo WhatsApp</small>').replace('class="wz-op','class="wz-op wz-num') + '</div>';
    if (st.q==='+') h += '<div class="wz-st"><button type="button" data-wa="n" data-wv="-1" '+(st.n<=11?'disabled':'')+' aria-label="Menos">−</button><b>'+st.n+'</b><button type="button" data-wa="n" data-wv="1" aria-label="Mais">+</button></div>';
    return h;
  };
  T.choc = function(){
    var h = '<p class="wz-k">O chocolate</p><h1 class="wz-h">Qual <em>chocolate?</em></h1><p class="wz-p">'+(dupla()?'Escolha o chocolate das barras.':'Toque no seu preferido.')+'</p><div class="wz-g">';
    CH.forEach(function(c){ h += op('data-wa="choc" data-wv="'+c.c+'"', st.c===c.c, '<span class="sw" style="background:'+c.cor+'"></span><div><b>'+c.nome+'</b><small>'+c.txt+'</small></div>'); });
    if (!umaBarra()) h += op('data-wa="choc" data-wv="mx"', st.c==='mx', '<span class="sw" style="background:linear-gradient(90deg,#5b3422 50%,#f3e6cf 50%)"></span><div><b>Dois chocolates</b><small>'+(dupla()?'Uma barra de cada chocolate':'Metade da caixa de cada')+'</small></div>');
    return h + '</div>';
  };
  T.choc2 = function(){
    var h = '<p class="wz-k">O chocolate</p><h1 class="wz-h">Quais <em>dois</em> chocolates?</h1><p class="wz-p">'+(dupla()?'O primeiro que você tocar é a barra 1, o segundo é a barra 2.':'Toque em dois. Metade da caixa será de cada um.')+'</p><div class="wz-g">';
    CH.forEach(function(c){ var i = st.c2.indexOf(c.c); h += op('data-wa="c2" data-wv="'+c.c+'"', i>-1, '<span class="sw" style="background:'+c.cor+'"></span><div><b>'+c.nome+'</b><small>'+(i>-1 && dupla() ? 'Barra '+(i+1) : c.txt)+'</small></div>'); });
    return h + '</div>';
  };
  T.sab = function(){
    var h = '<p class="wz-k">O sabor</p><h1 class="wz-h">E o <em>sabor?</em></h1><p class="wz-p">Cada sabor leva grãos e frutas selecionados.</p><div class="wz-g">';
    if (!(st.f==='t')) h += op('data-wa="sab" data-wv="Sortida"', st.s==='Sortida', '<span class="tag">MAIS FÁCIL</span><span class="ic">'+IC.sortida+'</span><div><b>Sortida</b><small>Um chocolate de cada sabor da casa. Você não precisa escolher nada.</small></div>').replace('class="wz-op','class="wz-op tg');
    h += op('data-wa="sab" data-wv="Do seu jeito"', st.s==='Do seu jeito', '<span class="ic">'+IC.escolho+'</span><div><b>'+(umaBarra()?'Escolher o sabor':'Eu escolho os sabores')+'</b><small>'+(umaBarra()?'Veja os sabores da casa':'Escolha quais sabores e quantos de cada')+'</small></div>');
    h += op('data-wa="sab" data-wv="Monte o seu"', st.s==='Monte o seu', '<span class="ic">'+IC.graos+'</span><div><b>Montar com meus grãos</b><small>Você escolhe até 4 grãos ou frutas</small></div>');
    return h + '</div>';
  };
  T.sq = function(){
    var tq = totQ(), sm = E.somaSq(), falta = tq - sm;
    var h = '<p class="wz-k">Os sabores</p><h1 class="wz-h">'+(tq===1?'Qual <em>sabor?</em>':'Escolha os <em>sabores</em>')+'</h1>';
    if (tq===1){
      h += '<p class="wz-p">Toque no sabor da sua barra. As fotos mostram cada sabor.</p><div class="wz-g">';
      SAB.forEach(function(s){ h += '<button type="button" class="wz-sab'+((st.sq[s[0]]||0)>0?' on':'')+'" data-wa="sq1" data-wv="'+esc(s[0])+'">'+foto(s[0], s[1])+'<span class="lin"><span class="n"><b>'+esc(s[0])+'</b>'+listaIngs(s[1])+(naSacola(s[0])?'<span class="wz-tem lt">Na sacola: '+naSacola(s[0])+'</span>':'')+'</span></span></button>'; });
      return h + '</div>';
    }
    h += '<p class="wz-p">Use o <b>+</b> para colocar sabores na sua caixa de '+tq+'. As fotos mostram cada sabor.</p>';
    h += '<div class="wz-cnt">'+sm+' de '+tq+' escolhidos<span class="'+(falta?'':'ok')+'">'+(falta ? 'Faltam '+falta : 'Pronto ✓')+'</span></div><div class="wz-g">';
    SAB.forEach(function(s){ var n = st.sq[s[0]]||0;
      h += '<div class="wz-sab'+(n?' on':'')+'">'+foto(s[0], s[1])+'<div class="lin"><div class="n"><b>'+esc(s[0])+'</b>'+listaIngs(s[1])+(naSacola(s[0])?'<span class="wz-tem lt">Na sacola: '+naSacola(s[0])+'</span>':'')+'</div><div class="ctl"><button type="button" data-wa="sqd" data-wv="-1" data-wk="'+esc(s[0])+'" '+(n?'':'disabled')+' aria-label="Menos '+esc(s[0])+'">−</button><b>'+n+'</b><button type="button" class="mais" data-wa="sqd" data-wv="1" data-wk="'+esc(s[0])+'" '+(falta?'':'disabled')+' aria-label="Mais '+esc(s[0])+'">+</button></div></div></div>'; });
    return h + '</div>';
  };
  T.gr = function(){
    var h = '<p class="wz-k">Monte o seu</p><h1 class="wz-h">Escolha seus <em>grãos</em></h1><p class="wz-p">Toque em até 4. Eles vão misturados em todos os chocolates da caixa.</p>';
    h += '<div class="wz-cnt">'+st.mix.length+' de 4<span class="'+(st.mix.length?'ok':'')+'">'+(st.mix.length?'Pode continuar ✓':'Escolha pelo menos 1')+'</span></div><div class="wz-chips">';
    GRAOS.forEach(function(g){ var on = st.mix.indexOf(g)>-1; h += '<button type="button" class="wz-chip'+(on?' on':'')+'" data-wa="gr" data-wv="'+esc(g)+'" '+(!on && st.mix.length>=4?'disabled':'')+'><i style="background:'+(COR[g.toLowerCase()]||'#C9935A')+'"></i>'+esc(g)+'</button>'; });
    return h + '</div>';
  };
  function descSabor(){
    if (st.s==='Sortida') return 'Sortida (um de cada sabor)';
    if (st.s==='Monte o seu') return 'Grãos: '+st.mix.join(', ');
    if (st.s==='Meio a meio') return st.s2.join(' e ');
    return Object.keys(st.sq).filter(function(k){ return st.sq[k]>0; }).map(function(k){ return totQ()===1 ? k : st.sq[k]+' '+k; }).join(', ');
  }
  function descChoc(){ return st.c==='mx' ? st.c2.map(function(c){ return CHN[c]; }).join(' e ') : CHN[st.c]; }
  function descTam(){ return st.f==='t' ? (st.q===1 ? '1 barra de 115 g' : 'Caixa com 2 barras de 115 g') : 'Caixa com '+totQ()+' '+FMT[st.f].nome.toLowerCase(); }
  T.rev = function(){
    var p = E.preco();
    return '<p class="wz-k">Quase lá</p><h1 class="wz-h">Confira sua <em>caixa</em></h1><p class="wz-p">Se estiver tudo certo, coloque na sacola.</p>'
      + '<div class="wz-card"><img src="'+FMT[st.f].img+'" alt=""><div class="c">'
      + '<div class="wz-ln"><span>Caixa</span><b>'+esc(descTam())+'</b></div>'
      + '<div class="wz-ln"><span>Chocolate</span><b>'+esc(descChoc())+'</b></div>'
      + '<div class="wz-ln"><span>Sabor</span><b>'+esc(descSabor())+'</b></div>'
      + '<div class="wz-preco"><span>Valor</span><b>'+(p?brl(p):'A confirmar')+'</b></div>'
      + (p?'':'<p class="wz-p" style="margin:12px 0 0;font-size:16px">O valor desta caixa será confirmado pelo WhatsApp.</p>')
      + '</div></div>';
  };
  function listaSac(){
    var its = E.SAC, tot = its.reduce(function(a,i){ return a+(i.p||0); },0), falta = its.some(function(i){ return !i.temP; });
    var h = '<div class="wz-g">';
    its.forEach(function(i, k){ h += '<div class="wz-it"><div class="n"><b>'+esc(i.tam)+'</b><small>'+esc([i.sab, i.ch].filter(Boolean).join(' · '))+'</small></div><div class="v">'+(i.temP?brl(i.p):'a confirmar')+'</div><button type="button" class="x" data-wa="rm" data-wv="'+k+'" aria-label="Tirar da sacola">✕</button></div>'; });
    h += '</div><div class="wz-tot"><span>Total</span><b>'+brl(tot)+(falta?' +':'')+'</b></div>';
    if (falta) h += '<p class="wz-p" style="font-size:15.5px;margin:4px 6px 0">Itens "a confirmar" têm o valor combinado pelo WhatsApp.</p>';
    return h;
  }
  function bolsa(pulo){
    var n = E.SAC.length, bt = $('#wz-bagbt'); if (!bt) return;
    var q = $('#wz-qtd'); q.textContent = n; q.style.display = n ? '' : 'none';
    if (pulo){ bt.classList.remove('pulo'); void bt.offsetWidth; bt.classList.add('pulo'); }
  }
  function abreSac(){
    var sh = $('#wz-sheet');
    if (!E.SAC.length){
      var montando = ['fmt','prontas'].indexOf(W.p) < 0;
      $('#wz-shin').innerHTML = '<p class="wz-k">Sacola</p><h2 class="wz-h" style="font-size:32px">Sua sacola está <em>vazia</em></h2><p class="wz-p">As caixas que você escolher aparecem aqui. Você pode abrir a sacola a qualquer momento para conferir.</p>'
        + '<div class="bts"><button type="button" class="wz-bt pri" data-wa="fechaSac">'+(montando ? 'Continuar escolhendo' : 'Escolher uma caixa')+'</button></div>';
      sh.classList.add('on'); return;
    }
    $('#wz-shin').innerHTML = '<p class="wz-k">Já escolhido</p><h2 class="wz-h" style="font-size:32px">Sua <em>sacola</em></h2>' + listaSac()
      + '<div class="bts"><button type="button" class="wz-bt pri" data-wa="pagar">Ir para o pagamento →</button><button type="button" class="wz-bt sec" data-wa="fechaSac">Continuar escolhendo</button></div>';
    sh.classList.add('on');
  }
  /* quantos de cada sabor já estão na sacola, por formato */
  function naSacola(nome){
    var r = {};
    E.SAC.forEach(function(i){
      var n = 0;
      if (i.sq && i.sq[nome]) n = i.sq[nome];
      else if (i.s === nome) n = (i.q==='+' ? (i.n||0) : i.q) || 0;
      if (n) r[i.f] = (r[i.f]||0) + n;
    });
    var NM = {q:['quadradinho','quadradinhos'], b:['barrinha','barrinhas'], t:['barra','barras']};
    return Object.keys(r).map(function(f){ return r[f]+' '+NM[f][r[f]>1?1:0]; }).join(' e ');
  }
  T.sac = function(){
    var its = E.SAC, tot = its.reduce(function(a,i){ return a+(i.p||0); },0), falta = its.some(function(i){ return !i.temP; });
    if (!its.length) return '<h1 class="wz-h">Sua sacola está <em>vazia</em></h1><p class="wz-p">Vamos escolher sua primeira caixa?</p><button type="button" class="wz-bt pri" data-wa="nova">Escolher uma caixa</button>';
    var h = '<p class="wz-k">Seu pedido</p><h1 class="wz-h">Sua <em>sacola</em></h1><p class="wz-p">'+its.length+(its.length>1?' caixas':' caixa')+'. Quer escolher mais alguma coisa?</p>' + listaSac();
    h += '<div style="margin-top:22px"><button type="button" class="wz-bt sec" data-wa="nova">+ Continuar comprando</button></div>';
    return h;
  };
  T.fechado = function(){ var f = window.AURE_FECHADO_HOJE();
    return '<p class="wz-k">'+esc(f.nome)+'</p><h1 class="wz-h">Hoje estamos <em>fechados.</em></h1><p class="wz-p">Em feriados nacionais não recebemos encomendas. Voltamos a receber pedidos '+esc(f.volta)+'. Obrigada pela compreensão e boas festas!</p>'; };
  T.dados = function(){ return '<p class="wz-k">Seus dados</p><h1 class="wz-h">Quem está <em>pedindo?</em></h1><p class="wz-p">Usamos seu WhatsApp só para falar sobre este pedido. Atendemos somente a Grande Vitória (ES).</p><div id="wz-a1"></div><div id="wz-a2"></div><div id="wz-a7"></div><div id="wz-a8"></div>'; };
  function dias(){
    var r = [], d = new Date(window.AURE_DMIN+'T12:00:00');
    var SEM = ['dom','seg','ter','qua','qui','sex','sáb'];
    for (var i=0; r.length<12 && i<60; i++){ var x = new Date(d); x.setDate(d.getDate()+i); var iso = x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');
      if (window.AURE_FECHADO && window.AURE_FECHADO(iso)) continue;
      r.push({iso:iso, sem:i===0&&false?'':SEM[x.getDay()], dia:String(x.getDate()).padStart(2,'0')+'/'+String(x.getMonth()+1).padStart(2,'0')}); }
    return r;
  }
  T.data = function(){
    var v = $('#f-data').value, h = '<p class="wz-k">Retirada</p><h1 class="wz-h">Quando você vai <em>buscar?</em></h1><p class="wz-p">Fazemos tudo sob encomenda, por isso a retirada é a partir de 3 dias, em horário comercial. Não abrimos aos domingos e feriados.</p><div class="wz-dias">';
    dias().forEach(function(d){ h += '<button type="button" class="wz-dia'+(v===d.iso?' on':'')+'" data-wa="dia" data-wv="'+d.iso+'"><small>'+d.sem+'</small><b>'+d.dia+'</b></button>'; });
    h += '</div><div class="wz-sub">HORÁRIO DA RETIRADA</div><div id="wz-a3"></div>';
    return h;
  };
  T.pres = function(){
    var on = $('#f-pres').checked;
    return '<p class="wz-k">Um toque especial</p><h1 class="wz-h">É para <em>presente?</em></h1><p class="wz-p">Se for, mandamos um cartãozinho com a sua mensagem.</p><div class="wz-g dois">'
      + op('data-wa="pres" data-wv="1"', on, '<b>Sim</b><small>É um presente</small>').replace('class="wz-op','class="wz-op wz-num')
      + op('data-wa="pres" data-wv="0"', W.presOk && !on, '<b>Não</b><small>É para mim</small>').replace('class="wz-op','class="wz-op wz-num')
      + '</div>' + (on ? '<div style="margin-top:22px" id="wz-a4"></div>' : '');
  };
  T.pag = function(){
    var its = E.SAC, tot = its.reduce(function(a,i){ return a+(i.p||0); },0);
    return '<p class="wz-k">Último passo</p><h1 class="wz-h"><em>Pagamento</em></h1><p class="wz-p">'+its.length+(its.length>1?' caixas':' caixa')+' · total de <b style="color:#E9C59A;font-weight:500">'+brl(tot)+'</b>. Retirada em '+($('#f-data').value||'').split('-').reverse().join('/')+(($('#f-hora').value)?' às '+$('#f-hora').value:'')+'.</p><div id="wz-a5"></div><div id="wz-a6"></div>';
  };

  /* ---------- rodapé ---------- */
  function rodape(){
    var p = W.p, h = '';
    var montando = ['qtd','choc','choc2','sab','sq','gr'].indexOf(p) > -1;
    if (montando){ var v = E.preco(); h += '<div class="px"><span>'+esc(descTam())+'</span><b>'+(v?brl(v):(E.incompleto()?'—':'A confirmar'))+'</b></div>'; }
    var pode = true, txt = 'Continuar', ac = 'prox';
    if (p==='fechado') return fin.innerHTML = '', fin.parentNode.style.display = 'none';
    if (p==='fmt' || p==='prontas' || p==='choc' || p==='sab' || p==='pag') return fin.innerHTML = h, fin.parentNode.style.display = h ? '' : 'none';
    if (p==='qtd'){ if (st.q!=='+') return fin.innerHTML = h, fin.parentNode.style.display = ''; }
    if (p==='choc2') pode = st.c2.length===2;
    if (p==='sq') pode = E.somaSq()===totQ();
    if (p==='gr') pode = st.mix.length>0;
    if (p==='rev'){ txt = '✓ Colocar na sacola'; ac = 'add'; }
    if (p==='sac'){ if (!E.SAC.length) return fin.parentNode.style.display = 'none'; txt = 'Ir para o pagamento →'; ac = 'fim'; }
    if (p==='dados'){ var n = ($('#f-nome').value||'').trim(), tv = $('#f-tel').value, telOk = window.AURE_TELOK ? window.AURE_TELOK(tv) : (tv||'').replace(/\D/g,'').length>=10, cv = $('#f-cid') ? $('#f-cid').value : 'x';
      pode = !!n && telOk && !!cv && cv!=='outra';
      if (!pode) h += '<div class="aviso">'+(!n?'Escreva seu nome':!telOk?'Escreva seu celular do Brasil com DDD':cv==='outra'?'No momento, atendemos somente a Grande Vitória':'Escolha a sua cidade')+'</div>'; }
    if (p==='data'){ var dv = $('#f-data').value, hv = $('#f-hora').value, hs = window.AURE_HORAS ? window.AURE_HORAS(dv) : [hv];
      pode = !!dv && !!hv && hs.indexOf(hv)>=0; if (!pode) h += '<div class="aviso">'+(!dv?'Toque em um dia':'Escolha o horário da retirada')+'</div>'; }
    if (p==='pres'){ var on = $('#f-pres').checked; if (!on) return fin.innerHTML = h, fin.parentNode.style.display = h ? '' : 'none'; }
    h += '<button type="button" class="wz-bt pri" data-wa="'+ac+'" '+(pode?'':'disabled')+'>'+txt+'</button>';
    fin.innerHTML = h; fin.parentNode.style.display = '';
  }

  function desenha(topo){
    guarda();
    var p = W.p;
    inn.innerHTML = (T[p] || T.fmt)();
    poe('wz-a1','nome'); poe('wz-a2','tel'); poe('wz-a3','hora'); poe('wz-a4','cart'); poe('wz-a5','pag'); poe('wz-a6','pedir'); poe('wz-a7','cid'); poe('wz-a8','cidav');
    if (p==='pres' && EMP.cart) EMP.cart.el.style.display = '';
    $('#wz-etapa').textContent = p==='fechado' ? 'Fechado hoje' : 'Passo '+(POS[p]+1)+' de 10 · '+NOMES[p];
    $('#wz-prog').style.width = p==='fechado' ? '0%' : ((POS[p]+1)/10*100)+'%';
    $('[data-wa="voltar"]', wz).disabled = !W.hist.length;
    bolsa(false);
    rodape();
    if (topo) body.scrollTop = 0;
    if (p==='dados'){ var f = $('#f-nome'); if (f && !f.value) setTimeout(function(){ try{ f.focus({preventScroll:true}); }catch(x){} }, 350); }
  }

  /* ---------- ações ---------- */
  function ajustaSabores(){
    var lim = totQ(); if (lim==='+' ) return;
    var ks = Object.keys(st.sq).filter(function(k){ return st.sq[k]>0; });
    if (ks.length===1 && st.s==='Do seu jeito') st.sq[ks[0]] = lim;
    while (E.somaSq() > lim){ ks = Object.keys(st.sq).filter(function(k){ return st.sq[k]>0; }); st.sq[ks[ks.length-1]]--; }
  }
  function atualiza(){ E.setADD(false); E.render(false); }
  function depoisSab(){ if (st.s==='Sortida') ir('rev'); else if (st.s==='Monte o seu') ir('gr'); else ir('sq'); }
  wz.addEventListener('click', function(e){
    if (e.target.id === 'wz-sheet') return e.target.classList.remove('on');
    var b = e.target.closest('[data-wa]'); if (!b || b.disabled) return;
    var a = b.dataset.wa, v = b.dataset.wv;
    if (a==='fechar') return fechar();
    if (a==='verSac') return abreSac();
    if (a==='fechaSac') return $('#wz-sheet').classList.remove('on');
    if (a==='pagar'){ $('#wz-sheet').classList.remove('on'); W.hist.push(W.p); W.p = 'dados'; return desenha(true); }
    if (a==='voltar') return voltar();
    if (a==='fmt'){ st.f = v; if (v==='t'){ st.q = 1; if (st.s==='Sortida' || st.s==='Meio a meio') st.s = 'Do seu jeito'; } else if (st.q===1 || st.q===2) st.q = 4; if (st.s==='Meio a meio') st.s = 'Sortida'; atualiza(); return ir('qtd'); }
    if (a==='prontas'){ W.grupo = v; return ir('prontas'); }
    if (a==='pronta'){ E.aplica(E.PRONTAS[+v].st); atualiza(); return ir('rev'); }
    if (a==='qtd'){ st.q = +v; if (st.f==='t' && st.q===1 && st.c==='mx') st.c = '40'; ajustaSabores(); atualiza(); return ir('choc'); }
    if (a==='qtdmais'){ st.q = '+'; atualiza(); return desenha(false); }
    if (a==='n'){ st.n = Math.max(11, st.n + (+v)); atualiza(); return desenha(false); }
    if (a==='choc'){ if (v==='mx') st.c2 = []; st.c = v; atualiza(); return ir(v==='mx' ? 'choc2' : 'sab'); }
    if (a==='c2'){ var j = st.c2.indexOf(v); if (j>-1) st.c2.splice(j,1); else { if (st.c2.length>=2) st.c2.shift(); st.c2.push(v); } atualiza(); return desenha(false); }
    if (a==='sab'){ if (v!==st.s){ st.s = v; if (v==='Do seu jeito') st.sq = {}; if (v==='Monte o seu') st.mix = st.mix || []; } atualiza(); return depoisSab(); }
    if (a==='sq1'){ st.sq = {}; st.sq[v] = 1; atualiza(); return ir('rev'); }
    if (a==='sqd'){ var k = b.dataset.wk, cur = st.sq[k]||0, nv = cur + (+v); if (nv>=0 && (+v<0 || E.somaSq()<totQ())) st.sq[k] = nv; atualiza(); var y = body.scrollTop; desenha(false); body.scrollTop = y; return; }
    if (a==='gr'){ var i = st.mix.indexOf(v); if (i>-1) st.mix.splice(i,1); else if (st.mix.length<4) st.mix.push(v); atualiza(); var y2 = body.scrollTop; desenha(false); body.scrollTop = y2; return; }
    if (a==='prox'){
      if (W.p==='qtd') return ir('choc');
      if (W.p==='choc2') return ir('sab');
      if (W.p==='sq' || W.p==='gr') return ir('rev');
      if (W.p==='dados') return ir('data');
      if (W.p==='data') return ir('pres');
      if (W.p==='pres') return ir('pag');
    }
    if (a==='add'){ if (E.incompleto()) return; E.SAC.push(E.itemAtual()); E.setADD(true); E.render(false); W.hist = []; ir('sac'); return bolsa(true); }
    if (a==='rm'){ E.SAC.splice(+v,1); if (!E.SAC.length) E.setADD(false); E.render(false); var aberta = $('#wz-sheet').classList.contains('on'); desenha(false); if (aberta) abreSac(); return; }
    if (a==='nova'){ st.sq = {}; st.mix = []; W.hist = ['sac']; W.p = 'fmt'; return desenha(true); }
    if (a==='fim'){ return ir('dados'); }
    if (a==='dia'){ var fd = $('#f-data'); fd.value = v; dispara(fd); return desenha(false); }
    if (a==='pres'){ var ck = $('#f-pres'); ck.checked = v==='1'; dispara(ck); W.presOk = true; if (v==='0') return ir('pag'); return desenha(false); }
  });
  wz.addEventListener('input', function(){ if (W.p==='dados' || W.p==='data') rodape(); });
  wz.addEventListener('change', function(){ if (W.p==='dados' || W.p==='data') rodape(); });
  document.addEventListener('keydown', function(e){ if (e.key==='Escape' && wz.classList.contains('on')) fechar(); });

  /* ---------- entradas para o assistente ---------- */
  document.addEventListener('click', function(e){
    if (wz.contains(e.target)) return;
    var a = e.target.closest && e.target.closest('a[href="#monte"], [data-pedido-facil]');
    if (a){ e.preventDefault(); e.stopPropagation(); document.body.classList.remove('menu-aberto'); abrir(); return; }
    var t = e.target.closest && e.target.closest('[data-pronta]');
    if (t){ setTimeout(function(){ W.hist = []; abrir('rev'); }, 0); return; }
    var ab = e.target.closest && e.target.closest('[data-abre]');
    if (ab){ e.preventDefault(); e.stopPropagation(); W.grupo = ab.dataset.abre; W.hist = ['fmt']; abrir('prontas', false); return; }
    var s = e.target.closest && e.target.closest('[data-sabor]');
    if (s){ setTimeout(function(){ W.hist = []; abrir('qtd'); }, 0); }
  }, true);

  /* a seção "Monte sua caixa" vira um convite para o assistente */
  var monte = $('#monte .monte');
  if (monte){
    monte.style.display = 'none';
    var l = document.createElement('div'); l.className = 'wz-lanc';
    l.innerHTML = '<p>Escolha sua caixa em poucos toques: formato, chocolate e sabor. O preço aparece na hora.</p><button type="button" class="wz-bt pri" data-pedido-facil>Fazer meu pedido →</button>';
    monte.parentNode.insertBefore(l, monte.nextSibling);
    var guia = $('#monte .guia'); if (guia) guia.style.display = 'none';
  }
  /* a seção "Sabores" repetia o que o pedido fácil já mostra: sai da página e do menu */
  var secSab = $('#sabores'); if (secSab) secSab.style.display = 'none';
  document.querySelectorAll('a[href="#sabores"]').forEach(function(x){ x.remove(); });
  document.querySelectorAll('.menu a[href="#monte"]').forEach(function(x){ x.textContent = 'Fazer meu pedido'; });
  /* o botão fixo do site passa a abrir o pedido fácil (sem criar outro botão por cima) */
  var zb = $('.zap .btn'); if (zb) zb.innerHTML = 'Fazer meu pedido <span class="seta">→</span>';
})();
