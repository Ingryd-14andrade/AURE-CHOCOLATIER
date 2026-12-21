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
  #wz{position:fixed;inset:0;z-index:9000;display:none;flex-direction:column;background:#FBF4EC;color:#3A0A12;font-family:Jost,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
  #wz.on{display:flex;animation:wzIn .35s ease}
  @keyframes wzIn{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}
  #wz *{box-sizing:border-box}
  .wz-top{flex:none;display:flex;align-items:center;gap:10px;padding:14px 16px 10px;background:linear-gradient(180deg,#5a0f1c,#430a15);color:#F6E7D6}
  .wz-top button{flex:none;height:46px;min-width:46px;border-radius:999px;border:0;background:rgba(255,255,255,.12);color:#F6E7D6;font:600 16px Jost;padding:0 16px;cursor:pointer;display:flex;align-items:center;gap:6px}
  .wz-top button:disabled{visibility:hidden}
  .wz-tt{flex:1;text-align:center}
  .wz-tt b{display:block;font:500 13px Jost;letter-spacing:.32em;color:#E9C59A}
  .wz-tt small{display:block;margin-top:3px;font:500 14px Jost;opacity:.85}
  .wz-bar{flex:none;height:6px;background:#430a15}
  .wz-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#C9935A,#F1D3A0);border-radius:0 6px 6px 0;transition:width .4s ease}
  .wz-body{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}
  .wz-in{max-width:620px;margin:0 auto;padding:22px 18px 30px}
  .wz-h{font:600 29px/1.2 Jost;color:#4A0D17;margin:4px 0 6px}
  .wz-p{font:400 18px/1.45 Jost;color:#6b4a4f;margin:0 0 20px}
  .wz-g{display:grid;gap:14px}
  .wz-g.dois{grid-template-columns:1fr 1fr}
  .wz-op{position:relative;width:100%;display:flex;align-items:center;gap:16px;text-align:left;border:2px solid #EADBCB;background:#fff;border-radius:26px;padding:16px;cursor:pointer;font:inherit;color:inherit;box-shadow:0 6px 18px rgba(74,13,23,.06);transition:transform .15s,border-color .15s,box-shadow .15s;min-height:84px}
  .wz-op:active{transform:scale(.98)}
  .wz-op.on{border-color:#7A1424;box-shadow:0 0 0 4px rgba(122,20,36,.12)}
  .wz-op.on::after{content:"✓";position:absolute;top:12px;right:14px;width:30px;height:30px;border-radius:50%;background:#7A1424;color:#fff;font:700 17px/30px Jost;text-align:center}
  .wz-op img{flex:none;width:96px;height:96px;object-fit:cover;border-radius:18px}
  .wz-op .ic{flex:none;width:64px;height:64px;border-radius:18px;display:flex;align-items:center;justify-content:center;font-size:32px;background:#F6EADF}
  .wz-op .sw{flex:none;width:58px;height:58px;border-radius:50%;box-shadow:inset 0 0 0 2px rgba(0,0,0,.1)}
  .wz-op b{display:block;font:600 21px/1.2 Jost;color:#4A0D17;padding-right:30px}
  .wz-op small{display:block;margin-top:5px;font:400 16px/1.35 Jost;color:#6b4a4f}
  .wz-op em{display:inline-block;margin-top:8px;font:600 15px Jost;font-style:normal;color:#7A1424;background:#F7EBDD;border-radius:999px;padding:4px 12px}
  .wz-op.tg{padding-top:24px}
  .wz-op .tag{position:absolute;top:-11px;left:18px;font:600 12.5px Jost;letter-spacing:.06em;background:#C9935A;color:#fff;border-radius:999px;padding:4px 12px}
  .wz-num{flex-direction:column;justify-content:center;text-align:center;gap:4px;min-height:120px}
  .wz-num b{font:600 44px/1 Jost;padding:0}
  .wz-num small{margin:0}
  .wz-st{display:flex;align-items:center;justify-content:center;gap:22px;margin:18px 0 4px}
  .wz-st button{width:64px;height:64px;border-radius:50%;border:2px solid #EADBCB;background:#fff;font:600 30px Jost;color:#7A1424;cursor:pointer}
  .wz-st button:disabled{opacity:.3}
  .wz-st b{font:600 40px Jost;min-width:70px;text-align:center}
  .wz-cnt{position:sticky;top:0;z-index:2;margin:-6px -18px 16px;padding:12px 18px;background:#FBF4EC;font:600 18px Jost;color:#4A0D17;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #EADBCB}
  .wz-cnt span{font:600 15px Jost;border-radius:999px;padding:6px 14px;background:#F7EBDD;color:#7A1424}
  .wz-cnt span.ok{background:#E6F2DC;color:#2F6B22}
  .wz-sab{display:flex;align-items:center;gap:12px;background:#fff;border:2px solid #EADBCB;border-radius:22px;padding:14px 14px 14px 18px}
  .wz-sab.on{border-color:#7A1424}
  .wz-sab .n{flex:1}
  .wz-sab .n b{display:block;font:600 20px Jost;color:#4A0D17}
  .wz-sab .n small{display:block;margin-top:3px;font:400 15.5px/1.35 Jost;color:#6b4a4f}
  .wz-sab .ctl{flex:none;display:flex;align-items:center;gap:10px}
  .wz-sab .ctl button{width:50px;height:50px;border-radius:50%;border:0;background:#F3E6D8;font:600 26px Jost;color:#7A1424;cursor:pointer}
  .wz-sab .ctl button.mais{background:#7A1424;color:#fff}
  .wz-sab .ctl button:disabled{opacity:.25}
  .wz-sab .ctl b{min-width:26px;text-align:center;font:600 22px Jost}
  .wz-chips{display:flex;flex-wrap:wrap;gap:10px}
  .wz-chip{border:2px solid #EADBCB;background:#fff;border-radius:999px;padding:13px 20px;font:500 18px Jost;color:#3A0A12;cursor:pointer}
  .wz-chip.on{background:#7A1424;border-color:#7A1424;color:#fff}
  .wz-chip:disabled{opacity:.35}
  .wz-card{background:#fff;border-radius:28px;box-shadow:0 10px 30px rgba(74,13,23,.08);overflow:hidden}
  .wz-card img{display:block;width:100%;height:190px;object-fit:cover}
  .wz-card .c{padding:20px 22px 22px}
  .wz-ln{display:flex;gap:12px;padding:12px 0;border-bottom:1px solid #F0E4D8;font:400 18px/1.35 Jost}
  .wz-ln:last-child{border:0}
  .wz-ln span{flex:none;width:104px;color:#8a6b6f}
  .wz-ln b{font-weight:600;color:#3A0A12}
  .wz-preco{margin-top:6px;padding:16px 18px;border-radius:20px;background:#F7EBDD;display:flex;justify-content:space-between;align-items:center;font:500 18px Jost}
  .wz-preco b{font:700 30px Jost;color:#7A1424}
  .wz-it{display:flex;align-items:center;gap:12px;background:#fff;border-radius:22px;padding:16px 16px 16px 18px;box-shadow:0 6px 18px rgba(74,13,23,.06)}
  .wz-it .n{flex:1}.wz-it .n b{display:block;font:600 19px Jost}.wz-it .n small{display:block;margin-top:4px;font:400 15.5px/1.35 Jost;color:#6b4a4f}
  .wz-it .v{font:700 19px Jost;color:#7A1424;white-space:nowrap}
  .wz-it .x{width:44px;height:44px;border-radius:50%;border:0;background:#F3E6D8;color:#7A1424;font:600 17px Jost;cursor:pointer}
  .wz-tot{display:flex;justify-content:space-between;align-items:center;padding:18px 6px 4px;font:500 20px Jost}
  .wz-tot b{font:700 30px Jost;color:#7A1424}
  .wz-bt{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:64px;border:0;border-radius:999px;font:600 20px Jost;cursor:pointer;padding:0 24px;text-decoration:none}
  .wz-bt.pri{background:linear-gradient(150deg,#7A1424,#4A0D17);color:#fff;box-shadow:0 10px 24px rgba(74,13,23,.28)}
  .wz-bt.sec{background:#fff;color:#7A1424;border:2px solid #EADBCB}
  .wz-bt:disabled{opacity:.35;box-shadow:none}
  .wz-foot{flex:none;background:#fff;border-top:1px solid #EADBCB;padding:12px 18px calc(12px + env(safe-area-inset-bottom))}
  .wz-foot .in{max-width:620px;margin:0 auto;display:flex;flex-direction:column;gap:8px}
  .wz-foot .px{display:flex;justify-content:space-between;align-items:center;font:500 16px Jost;color:#6b4a4f}
  .wz-foot .px b{font:700 22px Jost;color:#7A1424}
  .wz-foot .aviso{font:500 15.5px Jost;color:#7A1424;text-align:center}
  /* campos emprestados do formulário original */
  #wz label{display:block;font:600 18px Jost;color:#4A0D17;margin:0 0 18px}
  #wz label small{font-weight:400}
  #wz input[type=text],#wz input:not([type]),#wz input[type=tel],#wz input[type=time]{display:block;width:100%;margin-top:8px;height:62px;border-radius:18px;border:2px solid #EADBCB;background:#fff;padding:0 18px;font:500 20px Jost;color:#3A0A12;outline:none;-webkit-appearance:none;appearance:none}
  #wz input:focus{border-color:#7A1424}
  .wz-dias{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
  .wz-dia{border:2px solid #EADBCB;background:#fff;border-radius:20px;padding:12px 6px;text-align:center;cursor:pointer;font:inherit;color:#3A0A12}
  .wz-dia small{display:block;font:500 14px Jost;color:#8a6b6f;text-transform:capitalize}
  .wz-dia b{display:block;font:600 24px Jost;margin-top:2px}
  .wz-dia.on{background:#7A1424;border-color:#7A1424;color:#fff}.wz-dia.on small{color:#F1D3A0}
  .wz-sub{font:600 14px Jost;letter-spacing:.2em;color:#B8834F;margin:26px 0 12px}
  #wz .pagw{color:#3A0A12}
  #wz .pagw .pg-st{font:600 19px Jost;color:#4A0D17;display:flex;align-items:center;gap:10px;margin:18px 0 12px}
  #wz .pagw .pg-n{width:32px;height:32px;border-radius:50%;background:#7A1424;color:#fff;display:inline-flex;align-items:center;justify-content:center;font:600 16px Jost}
  #wz .pagw .pg-g{display:grid;grid-template-columns:1fr 1fr;gap:12px}
  #wz .pagw .pg-g button{border:2px solid #EADBCB;background:#fff;border-radius:22px;padding:16px 12px;font:inherit;color:#3A0A12;cursor:pointer;text-align:center;display:flex;flex-direction:column;align-items:center;gap:4px}
  #wz .pagw .pg-g button svg{width:30px;height:30px;color:#7A1424}
  #wz .pagw .pg-g button b{font:600 20px Jost}
  #wz .pagw .pg-g button em{font:600 15px Jost;font-style:normal;color:#7A1424}
  #wz .pagw .pg-g button small{font:400 14.5px/1.3 Jost;color:#6b4a4f}
  #wz .pagw .pg-g button.on{border-color:#7A1424;background:#FBF0E6;box-shadow:0 0 0 4px rgba(122,20,36,.12)}
  #wz .pagw .pg-res{margin-top:14px;font:500 17px/1.45 Jost;color:#4A0D17;background:#F7EBDD;border-radius:18px;padding:14px 16px}
  #wz .pagw .pg-res:empty{display:none}
  #wz .pagw .pg-res small,#wz .pagw .pg-res *{opacity:1!important;color:#5a3a3f}
  #wz .pagw .pg-res b{color:#7A1424}
  #wz #pedir{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:66px;margin-top:22px;border-radius:999px;background:linear-gradient(150deg,#7A1424,#4A0D17);color:#fff;font:600 20px Jost;text-decoration:none;box-shadow:0 10px 24px rgba(74,13,23,.28);transform:none!important}
  .wz-ab{position:fixed;left:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:800;display:flex;align-items:center;gap:10px;border:0;border-radius:999px;padding:0 28px;height:62px;background:linear-gradient(150deg,#7A1424,#4A0D17);color:#fff;font:600 19px Jost;box-shadow:0 12px 30px rgba(30,4,10,.45);cursor:pointer;white-space:nowrap;transition:opacity .3s,transform .3s}
  .wz-ab.esc{opacity:0;pointer-events:none;transform:translateY(20px)}
  .wz-lanc{max-width:620px;margin:10px auto 0;text-align:center}
  .wz-lanc .wz-bt{max-width:420px;margin:18px auto 0}
  .wz-lanc p{font:400 18px/1.5 Jost;opacity:.85}
  @media (max-width:380px){.wz-op img{width:78px;height:78px}.wz-h{font-size:26px}}
  `;
  var sEl = document.createElement('style'); sEl.textContent = css; document.head.appendChild(sEl);

  /* ---------- estrutura ---------- */
  var wz = document.createElement('div'); wz.id = 'wz'; wz.setAttribute('role','dialog'); wz.setAttribute('aria-modal','true'); wz.setAttribute('data-lenis-prevent','');
  wz.innerHTML = '<div class="wz-top"><button type="button" data-wa="voltar" aria-label="Voltar">‹ Voltar</button><div class="wz-tt"><b>AURE</b><small id="wz-etapa"></small></div><button type="button" data-wa="fechar" aria-label="Fechar">✕</button></div>'
    + '<div class="wz-bar"><i id="wz-prog"></i></div><div class="wz-body" id="wz-body"><div class="wz-in" id="wz-in"></div></div><div class="wz-foot" id="wz-foot"><div class="in" id="wz-fin"></div></div><div id="wz-hold" hidden></div>';
  document.body.appendChild(wz);
  var body = $('#wz-body'), inn = $('#wz-in'), fin = $('#wz-fin'), hold = $('#wz-hold');

  /* campos do formulário original que o assistente usa (voltam ao lugar ao fechar) */
  var EMP = {};
  function emp(chave, el){ if (!el) return null; if (!EMP[chave]) EMP[chave] = {el:el, pai:el.parentNode, prox:el.nextSibling}; return EMP[chave].el; }
  emp('nome', $('#f-nome') && $('#f-nome').closest('label'));
  emp('tel', $('#f-tel') && $('#f-tel').closest('label'));
  emp('hora', $('#f-hora') && $('#f-hora').closest('label'));
  emp('cart', $('#l-cart'));
  emp('pag', $('.pagw'));
  emp('pedir', $('#pedir'));
  function guarda(){ Object.keys(EMP).forEach(function(k){ hold.appendChild(EMP[k].el); }); }
  function devolve(){ Object.keys(EMP).forEach(function(k){ var o = EMP[k]; if (o.prox && o.prox.parentNode === o.pai) o.pai.insertBefore(o.el, o.prox); else o.pai.appendChild(o.el); }); }
  function poe(id, chave){ var a = $('#'+id, inn); if (a && EMP[chave]) a.appendChild(EMP[chave].el); }
  function dispara(el){ ['input','change'].forEach(function(t){ el.dispatchEvent(new Event(t, {bubbles:true})); }); }

  /* ---------- dados auxiliares ---------- */
  var FMT = {
    q:{nome:'Quadradinhos', img:'q-glow.jpg', txt:'Pedacinhos de cerca de 19 g, em caixas com 4, 6 ou 10'},
    b:{nome:'Barrinhas', img:'b-fila.jpg', txt:'Barrinhas de cerca de 20 g, em caixas com 4, 6 ou 10'},
    t:{nome:'Barra de 55 g', img:'tab-marm.jpg', txt:'Barra inteira, em caixa presente'}
  };
  var CH = [
    {c:'40', nome:'Meio amargo 40%', txt:'Equilibrado e cremoso', cor:'radial-gradient(circle at 35% 30%,#8a5236,#4a2414)'},
    {c:'75', nome:'Amargo 75%', txt:'Intenso e menos doce', cor:'radial-gradient(circle at 35% 30%,#4d2618,#1d0b06)'},
    {c:'br', nome:'Branco', txt:'Suave e bem cremoso', cor:'radial-gradient(circle at 35% 30%,#fffaf0,#ecd9b8)'}
  ];
  var CHN = {'40':'Meio amargo 40%','75':'Amargo 75%','br':'Branco'};
  var SAB = D.s.filter(function(x){ return x[0] !== 'Sortida'; });
  var GRAOS = Object.keys(E.MIX.graos);
  function minPreco(f, q){ var m = 1e9; Object.keys(D.p).forEach(function(k){ var p = k.split('|'); if (p[1]===f+q && D.p[k] < m) m = D.p[k]; }); return m < 1e9 ? m : null; }
  function totQ(){ return E.totQ(); }
  function umaBarra(){ return st.f==='t' && st.q===1; }
  function dupla(){ return st.f==='t' && st.q===2; }

  /* ---------- navegação ---------- */
  var W = {p:'fmt', hist:[], grupo:null};
  var FLUXO = ['fmt','qtd','choc','sab','rev','sac','dados','data','pres','pag'];
  var NOMES = {fmt:'O que você quer', prontas:'Caixas prontas', qtd:'Quantidade', choc:'Chocolate', choc2:'Chocolate', sab:'Sabor', sq:'Sabores', gr:'Grãos', rev:'Confira', sac:'Sua sacola', dados:'Seus dados', data:'Retirada', pres:'Presente', pag:'Pagamento'};
  var POS = {fmt:0, prontas:0, qtd:1, choc:2, choc2:2, sab:3, sq:3, gr:3, rev:4, sac:5, dados:6, data:7, pres:8, pag:9};
  function ir(p){ W.hist.push(W.p); W.p = p; desenha(true); }
  function voltar(){ if (!W.hist.length) return fechar(); W.p = W.hist.pop(); desenha(true); }
  function abrir(p, limpa){
    if (limpa !== false){ W.hist = []; }
    W.p = p || (E.SAC.length && E.getADD() ? 'sac' : 'fmt');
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
    var h = '<h1 class="wz-h">O que você quer pedir?</h1><p class="wz-p">Toque em uma opção.</p><div class="wz-g">';
    ['q','b','t'].forEach(function(f){ var F = FMT[f]; h += op('data-wa="fmt" data-wv="'+f+'"', false, '<img src="'+F.img+'" alt=""><div><b>'+F.nome+'</b><small>'+F.txt+'</small></div>'); });
    h += op('data-wa="prontas" data-wv="pres"', false, '<span class="ic">🎁</span><div><b>Caixas prontas para presente</b><small>Já montadas, é só escolher</small></div>');
    if (E.PRONTAS.some(function(p){ return p.g==='natal'; })) h += op('data-wa="prontas" data-wv="natal"', false, '<span class="ic">🎄</span><div><b>Edição de Natal</b><small>Caixas especiais da época</small></div>');
    return h + '</div>';
  };
  T.prontas = function(){
    var h = '<h1 class="wz-h">'+(W.grupo==='natal'?'Edição de Natal':'Caixas prontas')+'</h1><p class="wz-p">Toque na caixa que você quer.</p><div class="wz-g">';
    E.PRONTAS.forEach(function(p, i){ if (p.g !== W.grupo) return; var v = E.precoDe(p.st);
      h += op('data-wa="pronta" data-wv="'+i+'"', false, '<img src="'+FMT[p.st.f].img+'" alt=""><div><b>'+esc(p.nome)+'</b><small>'+esc(p.desc)+'</small><em>'+(v?brl(v):'Valor a confirmar')+'</em></div>'); });
    return h + '</div>';
  };
  T.qtd = function(){
    var h = '<h1 class="wz-h">Quantos chocolates?</h1><p class="wz-p">'+FMT[st.f].nome+'</p>';
    if (st.f==='t'){
      h += '<div class="wz-g">' + op('data-wa="qtd" data-wv="1"', st.q===1, '<span class="ic">🍫</span><div><b>1 barra</b><small>Em caixa individual</small>'+(minPreco('t',1)?'<em>a partir de '+brl(minPreco('t',1))+'</em>':'')+'</div>')
        + op('data-wa="qtd" data-wv="2"', st.q===2, '<span class="ic">🎁</span><div><b>Caixa com 2 barras</b><small>Ótima para presentear</small>'+(minPreco('t',2)?'<em>a partir de '+brl(minPreco('t',2))+'</em>':'')+'</div>') + '</div>';
      return h;
    }
    h += '<div class="wz-g dois">';
    [4,6,10].forEach(function(n){ var m = minPreco(st.f, n); h += op('data-wa="qtd" data-wv="'+n+'"', st.q===n, '<b>'+n+'</b><small>'+(m?'a partir de '+brl(m):'')+'</small>').replace('class="wz-op','class="wz-op wz-num'); });
    h += op('data-wa="qtdmais"', st.q==='+', '<b>+10</b><small>Valor combinado pelo WhatsApp</small>').replace('class="wz-op','class="wz-op wz-num') + '</div>';
    if (st.q==='+') h += '<div class="wz-st"><button type="button" data-wa="n" data-wv="-1" '+(st.n<=11?'disabled':'')+' aria-label="Menos">−</button><b>'+st.n+'</b><button type="button" data-wa="n" data-wv="1" aria-label="Mais">+</button></div>';
    return h;
  };
  T.choc = function(){
    var h = '<h1 class="wz-h">Qual chocolate?</h1><p class="wz-p">'+(dupla()?'Escolha o chocolate das barras.':'Toque no seu preferido.')+'</p><div class="wz-g">';
    CH.forEach(function(c){ h += op('data-wa="choc" data-wv="'+c.c+'"', st.c===c.c, '<span class="sw" style="background:'+c.cor+'"></span><div><b>'+c.nome+'</b><small>'+c.txt+'</small></div>'); });
    if (!umaBarra()) h += op('data-wa="choc" data-wv="mx"', st.c==='mx', '<span class="sw" style="background:linear-gradient(90deg,#5b3422 50%,#f3e6cf 50%)"></span><div><b>Dois chocolates</b><small>'+(dupla()?'Uma barra de cada chocolate':'Metade da caixa de cada')+'</small></div>');
    return h + '</div>';
  };
  T.choc2 = function(){
    var h = '<h1 class="wz-h">Quais dois chocolates?</h1><p class="wz-p">'+(dupla()?'O primeiro que você tocar é a barra 1, o segundo é a barra 2.':'Toque em dois. Metade da caixa será de cada um.')+'</p><div class="wz-g">';
    CH.forEach(function(c){ var i = st.c2.indexOf(c.c); h += op('data-wa="c2" data-wv="'+c.c+'"', i>-1, '<span class="sw" style="background:'+c.cor+'"></span><div><b>'+c.nome+'</b><small>'+(i>-1 && dupla() ? 'Barra '+(i+1) : c.txt)+'</small></div>'); });
    return h + '</div>';
  };
  T.sab = function(){
    var h = '<h1 class="wz-h">E o sabor?</h1><p class="wz-p">Cada sabor leva grãos e frutas diferentes.</p><div class="wz-g">';
    if (!(st.f==='t')) h += op('data-wa="sab" data-wv="Sortida"', st.s==='Sortida', '<span class="tag">MAIS FÁCIL</span><span class="ic">✨</span><div><b>Sortida</b><small>Um chocolate de cada sabor da casa. Você não precisa escolher nada.</small></div>').replace('class="wz-op','class="wz-op tg');
    h += op('data-wa="sab" data-wv="Do seu jeito"', st.s==='Do seu jeito', '<span class="ic">📝</span><div><b>'+(umaBarra()?'Escolher o sabor':'Eu escolho os sabores')+'</b><small>'+(umaBarra()?'Veja os sabores da casa':'Escolha quais sabores e quantos de cada')+'</small></div>');
    h += op('data-wa="sab" data-wv="Monte o seu"', st.s==='Monte o seu', '<span class="ic">🌰</span><div><b>Montar com meus grãos</b><small>Você escolhe até 4 grãos ou frutas</small></div>');
    return h + '</div>';
  };
  T.sq = function(){
    var tq = totQ(), sm = E.somaSq(), falta = tq - sm;
    var h = '<h1 class="wz-h">'+(tq===1?'Qual sabor?':'Escolha os sabores')+'</h1>';
    if (tq===1){
      h += '<p class="wz-p">Toque no sabor da sua barra.</p><div class="wz-g">';
      SAB.forEach(function(s){ h += op('data-wa="sq1" data-wv="'+esc(s[0])+'"', (st.sq[s[0]]||0)>0, '<div><b>'+esc(s[0])+'</b><small>'+esc(s[1])+'</small></div>'); });
      return h + '</div>';
    }
    h += '<p class="wz-p">Use o <b>+</b> para colocar sabores na sua caixa de '+tq+'.</p>';
    h += '<div class="wz-cnt">'+sm+' de '+tq+' escolhidos<span class="'+(falta?'':'ok')+'">'+(falta ? 'Faltam '+falta : 'Pronto ✓')+'</span></div><div class="wz-g">';
    SAB.forEach(function(s){ var n = st.sq[s[0]]||0;
      h += '<div class="wz-sab'+(n?' on':'')+'"><div class="n"><b>'+esc(s[0])+'</b><small>'+esc(s[1])+'</small></div><div class="ctl"><button type="button" data-wa="sqd" data-wv="-1" data-wk="'+esc(s[0])+'" '+(n?'':'disabled')+' aria-label="Menos '+esc(s[0])+'">−</button><b>'+n+'</b><button type="button" class="mais" data-wa="sqd" data-wv="1" data-wk="'+esc(s[0])+'" '+(falta?'':'disabled')+' aria-label="Mais '+esc(s[0])+'">+</button></div></div>'; });
    return h + '</div>';
  };
  T.gr = function(){
    var h = '<h1 class="wz-h">Escolha seus grãos</h1><p class="wz-p">Toque em até 4. Eles vão misturados em todos os chocolates da caixa.</p>';
    h += '<div class="wz-cnt">'+st.mix.length+' de 4<span class="'+(st.mix.length?'ok':'')+'">'+(st.mix.length?'Pode continuar ✓':'Escolha pelo menos 1')+'</span></div><div class="wz-chips">';
    GRAOS.forEach(function(g){ var on = st.mix.indexOf(g)>-1; h += '<button type="button" class="wz-chip'+(on?' on':'')+'" data-wa="gr" data-wv="'+esc(g)+'" '+(!on && st.mix.length>=4?'disabled':'')+'>'+(on?'✓ ':'')+esc(g)+'</button>'; });
    return h + '</div>';
  };
  function descSabor(){
    if (st.s==='Sortida') return 'Sortida (um de cada sabor)';
    if (st.s==='Monte o seu') return 'Grãos: '+st.mix.join(', ');
    if (st.s==='Meio a meio') return st.s2.join(' e ');
    return Object.keys(st.sq).filter(function(k){ return st.sq[k]>0; }).map(function(k){ return totQ()===1 ? k : st.sq[k]+' '+k; }).join(', ');
  }
  function descChoc(){ return st.c==='mx' ? st.c2.map(function(c){ return CHN[c]; }).join(' e ') : CHN[st.c]; }
  function descTam(){ return st.f==='t' ? (st.q===1 ? '1 barra de 55 g' : 'Caixa com 2 barras de 55 g') : 'Caixa com '+totQ()+' '+FMT[st.f].nome.toLowerCase(); }
  T.rev = function(){
    var p = E.preco();
    return '<h1 class="wz-h">Confira sua caixa</h1><p class="wz-p">Se estiver tudo certo, coloque na sacola.</p>'
      + '<div class="wz-card"><img src="'+FMT[st.f].img+'" alt=""><div class="c">'
      + '<div class="wz-ln"><span>Caixa</span><b>'+esc(descTam())+'</b></div>'
      + '<div class="wz-ln"><span>Chocolate</span><b>'+esc(descChoc())+'</b></div>'
      + '<div class="wz-ln"><span>Sabor</span><b>'+esc(descSabor())+'</b></div>'
      + '<div class="wz-preco"><span>Valor</span><b>'+(p?brl(p):'A confirmar')+'</b></div>'
      + (p?'':'<p class="wz-p" style="margin:12px 0 0;font-size:16px">O valor desta caixa será confirmado pelo WhatsApp.</p>')
      + '</div></div>';
  };
  T.sac = function(){
    var its = E.SAC, tot = its.reduce(function(a,i){ return a+(i.p||0); },0), falta = its.some(function(i){ return !i.temP; });
    if (!its.length) return '<h1 class="wz-h">Sua sacola está vazia</h1><p class="wz-p">Vamos escolher sua primeira caixa?</p><button type="button" class="wz-bt pri" data-wa="nova">Escolher uma caixa</button>';
    var h = '<h1 class="wz-h">Sua sacola</h1><p class="wz-p">'+its.length+(its.length>1?' caixas':' caixa')+'. Quer mais alguma?</p><div class="wz-g">';
    its.forEach(function(i, k){ h += '<div class="wz-it"><div class="n"><b>'+esc(i.tam)+'</b><small>'+esc([i.sab, i.ch].filter(Boolean).join(' · '))+'</small></div><div class="v">'+(i.temP?brl(i.p):'a confirmar')+'</div><button type="button" class="x" data-wa="rm" data-wv="'+k+'" aria-label="Tirar da sacola">✕</button></div>'; });
    h += '</div><div class="wz-tot"><span>Total</span><b>'+brl(tot)+(falta?' +':'')+'</b></div>';
    if (falta) h += '<p class="wz-p" style="font-size:15.5px;margin:4px 6px 0">Itens "a confirmar" têm o valor combinado pelo WhatsApp.</p>';
    h += '<div style="margin-top:22px"><button type="button" class="wz-bt sec" data-wa="nova">+ Quero mais uma caixa</button></div>';
    return h;
  };
  T.dados = function(){ return '<h1 class="wz-h">Quem está pedindo?</h1><p class="wz-p">Usamos seu WhatsApp só para falar sobre este pedido.</p><div id="wz-a1"></div><div id="wz-a2"></div>'; };
  function dias(){
    var r = [], d = new Date(window.AURE_DMIN+'T12:00:00');
    var SEM = ['dom','seg','ter','qua','qui','sex','sáb'];
    for (var i=0; i<12; i++){ var x = new Date(d); x.setDate(d.getDate()+i); var iso = x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');
      r.push({iso:iso, sem:i===0&&false?'':SEM[x.getDay()], dia:String(x.getDate()).padStart(2,'0')+'/'+String(x.getMonth()+1).padStart(2,'0')}); }
    return r;
  }
  T.data = function(){
    var v = $('#f-data').value, h = '<h1 class="wz-h">Quando você vai buscar?</h1><p class="wz-p">Fazemos tudo sob encomenda, por isso a retirada é a partir de 3 dias.</p><div class="wz-dias">';
    dias().forEach(function(d){ h += '<button type="button" class="wz-dia'+(v===d.iso?' on':'')+'" data-wa="dia" data-wv="'+d.iso+'"><small>'+d.sem+'</small><b>'+d.dia+'</b></button>'; });
    h += '</div><div class="wz-sub">HORÁRIO DA RETIRADA</div><div id="wz-a3"></div>';
    return h;
  };
  T.pres = function(){
    var on = $('#f-pres').checked;
    return '<h1 class="wz-h">É para presente?</h1><p class="wz-p">Se for, mandamos um cartãozinho com a sua mensagem.</p><div class="wz-g dois">'
      + op('data-wa="pres" data-wv="1"', on, '<b>Sim</b><small>🎁 É presente</small>').replace('class="wz-op','class="wz-op wz-num')
      + op('data-wa="pres" data-wv="0"', W.presOk && !on, '<b>Não</b><small>É para mim</small>').replace('class="wz-op','class="wz-op wz-num')
      + '</div>' + (on ? '<div style="margin-top:22px" id="wz-a4"></div>' : '');
  };
  T.pag = function(){
    var its = E.SAC, tot = its.reduce(function(a,i){ return a+(i.p||0); },0);
    return '<h1 class="wz-h">Pagamento</h1><p class="wz-p">'+its.length+(its.length>1?' caixas':' caixa')+' · total de <b style="color:#7A1424">'+brl(tot)+'</b>. Retirada em '+($('#f-data').value||'').split('-').reverse().join('/')+(($('#f-hora').value)?' às '+$('#f-hora').value:'')+'.</p><div id="wz-a5"></div><div id="wz-a6"></div>';
  };

  /* ---------- rodapé ---------- */
  function rodape(){
    var p = W.p, h = '';
    var montando = ['qtd','choc','choc2','sab','sq','gr'].indexOf(p) > -1;
    if (montando){ var v = E.preco(); h += '<div class="px"><span>'+esc(descTam())+'</span><b>'+(v?brl(v):(E.incompleto()?'—':'A confirmar'))+'</b></div>'; }
    var pode = true, txt = 'Continuar', ac = 'prox';
    if (p==='fmt' || p==='prontas' || p==='choc' || p==='sab' || p==='pag') return fin.innerHTML = h, fin.parentNode.style.display = h ? '' : 'none';
    if (p==='qtd'){ if (st.q!=='+') return fin.innerHTML = h, fin.parentNode.style.display = ''; }
    if (p==='choc2') pode = st.c2.length===2;
    if (p==='sq') pode = E.somaSq()===totQ();
    if (p==='gr') pode = st.mix.length>0;
    if (p==='rev'){ txt = '✓ Colocar na sacola'; ac = 'add'; }
    if (p==='sac'){ if (!E.SAC.length) return fin.parentNode.style.display = 'none'; txt = 'Finalizar pedido →'; ac = 'fim'; }
    if (p==='dados'){ var n = ($('#f-nome').value||'').trim(), t = ($('#f-tel').value||'').replace(/\D/g,''); pode = !!n && t.length>=10; if (!pode) h += '<div class="aviso">'+(!n?'Escreva seu nome':'Escreva seu WhatsApp com DDD')+'</div>'; }
    if (p==='data'){ pode = !!$('#f-data').value; if (!pode) h += '<div class="aviso">Toque em um dia</div>'; }
    if (p==='pres'){ var on = $('#f-pres').checked; if (!on) return fin.innerHTML = h, fin.parentNode.style.display = h ? '' : 'none'; }
    h += '<button type="button" class="wz-bt pri" data-wa="'+ac+'" '+(pode?'':'disabled')+'>'+txt+'</button>';
    fin.innerHTML = h; fin.parentNode.style.display = '';
  }

  function desenha(topo){
    guarda();
    var p = W.p;
    inn.innerHTML = (T[p] || T.fmt)();
    poe('wz-a1','nome'); poe('wz-a2','tel'); poe('wz-a3','hora'); poe('wz-a4','cart'); poe('wz-a5','pag'); poe('wz-a6','pedir');
    if (p==='pres' && EMP.cart) EMP.cart.el.style.display = '';
    $('#wz-etapa').textContent = 'Passo '+(POS[p]+1)+' de 10 · '+NOMES[p];
    $('#wz-prog').style.width = ((POS[p]+1)/10*100)+'%';
    $('[data-wa="voltar"]', wz).disabled = !W.hist.length;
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
    var b = e.target.closest('[data-wa]'); if (!b || b.disabled) return;
    var a = b.dataset.wa, v = b.dataset.wv;
    if (a==='fechar') return fechar();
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
    if (a==='add'){ if (E.incompleto()) return; E.SAC.push(E.itemAtual()); E.setADD(true); E.render(false); W.hist = []; return ir('sac'); }
    if (a==='rm'){ E.SAC.splice(+v,1); if (!E.SAC.length) E.setADD(false); E.render(false); return desenha(false); }
    if (a==='nova'){ W.hist = ['sac']; W.p = 'fmt'; return desenha(true); }
    if (a==='fim'){ return ir('dados'); }
    if (a==='dia'){ var fd = $('#f-data'); fd.value = v; dispara(fd); return desenha(false); }
    if (a==='pres'){ var ck = $('#f-pres'); ck.checked = v==='1'; dispara(ck); W.presOk = true; if (v==='0') return ir('pag'); return desenha(false); }
  });
  wz.addEventListener('input', function(){ if (W.p==='dados' || W.p==='data') rodape(); });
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
  /* botão fixo "Fazer meu pedido" */
  var ab = document.createElement('button'); ab.type = 'button'; ab.className = 'wz-ab esc'; ab.setAttribute('data-pedido-facil',''); ab.innerHTML = '🛍️ Fazer meu pedido';
  document.body.appendChild(ab);
  function mostraAb(){ ab.classList.toggle('esc', window.scrollY < innerHeight*0.6 || document.body.classList.contains('menu-aberto')); }
  window.addEventListener('scroll', mostraAb, {passive:true}); mostraAb();
})();
