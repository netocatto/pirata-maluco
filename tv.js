(function () {
  var R = PIRATA, $ = function (i) { return document.getElementById(i); }, AUSENTE = 15000, LENTO = 35000, VEL = window.__veloz || 1, CH = 'pm_tv';
  var E = { et: 'sala', modo: 'resta', q: 24, ins: false, js: [], P: null, em: 0 }, desde = Date.now(), some = {}, saindo = false, T, C = Cena($('cena'), 24, true);       // js = { u, b, nm, w vitórias, on, joga }
  var entrando = null, alvo = 0, anda = 0, auto = null, vistoN = -1, caindo = null, zoom = 0, ultR = 0, ultB = 0, voltam = 0, lentoN = -1;
  function guarda() { E.em = Date.now(); E.cod = T.cod; try { sessionStorage.setItem(CH, JSON.stringify(E)); } catch (e) { } }
  function acha(u) { return E.js.filter(function (j) { return j.u === u; })[0]; }
  function nome(u) { var j = acha(u); return j ? j.nm : '?'; }
  function ativos() { return E.js.filter(function (j) { return j.on; }); }
  function adm() { return ativos()[0] || E.js[0]; }
  function lento() { var f = E.P && E.P.f; return E.et === 'jogo' && (f === 'escolhe' || f === 'puxa') && Date.now() - desde > LENTO / VEL; }
  function visao(j) {
    var P = E.P, a = adm() === j, v = { req: j.req, e: E.et, adm: a ? 1 : 0, on: ativos().length, quem: adm() ? adm().nm : '', b: j.b, som: SOM.on ? 1 : 0, modo: E.modo, q: E.q, ins: (P ? P.ins : E.ins) ? 1 : 0 }; if (E.et === 'sala' || !P) return v;
    v.joga = j.joga ? 1 : 0; v.f = P.f; v.n = P.n; v.vez = nome(R.da_vez(P)); v.fora = P.fora.indexOf(j.u) >= 0 ? 1 : 0;
    if (E.et === 'fim') { v.ganhou = P.fim.ganhou ? nome(P.fim.ganhou) : ''; v.perdeu = P.fim.perdeu ? nome(P.fim.perdeu) : ''; v.eu = P.fim.ganhou === j.u ? 1 : P.fim.perdeu === j.u ? -1 : 0; return v; }
    v.minha = R.da_vez(P) === j.u ? 1 : 0; if (v.minha && !auto && (P.f === 'escolhe' || P.f === 'puxa')) { v.esp = P.esp.join(''); v.sel = P.sel; } if (auto) v.auto = 1;
    var l = P.ids.filter(function (u) { return P.fora.indexOf(u) < 0; }), i = l.indexOf(R.da_vez(P)); if (l[(i + 1) % l.length] === j.u && !v.minha) v.prox = 1; if (a && lento() && !auto) v.lento = 1; return v;
  }
  function manda() { E.js.forEach(function (j) { if (j.on) T.envia(j.u, visao(j)); }); }
  function mudou() { if (E.P && E.P.n !== vistoN) desde = Date.now(); if (E.P && E.P.fim && E.et === 'jogo') { E.et = 'fim'; var g = E.P.fim.ganhou && acha(E.P.fim.ganhou); if (g) g.w++; } guarda(); desenha(); manda(); }

  function entra(u, b) {
    var j = acha(u), nm = Sessao.limpaNome(b.nm) || 'Jogador', oc = E.js.filter(function (x) { return x.u !== u; }), erro = '';
    if (!j && E.js.length >= R.MAX) erro = 'A sala já tem ' + R.MAX + ' pessoas.'; else if (oc.some(function (x) { return x.nm.toLowerCase() === nm.toLowerCase(); })) erro = 'Já tem alguém com o nome ' + nm + '. Escolha outro.';
    if (erro) return T.envia(u, { req: b.req, erro: erro }, true);
    var livre = function (x) { return !oc.some(function (o) { return o.b === x; }); }, bo = ELENCO.map(function (x) { return x[0]; }); if (!livre(b.b) || bo.indexOf(b.b) < 0) b.b = bo.filter(livre)[0];
    if (!j) { j = { u: u, w: 0, joga: false }; E.js.push(j); } j.b = b.b; j.nm = nm; j.req = b.req; j.on = true; clearTimeout(some[u]); Sessao.ordem(u); E.js.sort(function (a, c) { return Sessao.ordem(a.u) - Sessao.ordem(c.u); }); mudou();
  }
  function sala() { E.js = ativos(); E.js.forEach(function (j) { j.joga = false; }); E.et = 'sala'; E.P = null; auto = null; }
  function comeca() { E.js = ativos(); if (E.js.length < R.MIN) return; E.js.forEach(function (j) { j.joga = true; }); E.P = R.nova(E.js.map(function (j) { return j.u; }), E.modo, E.q, E.ins); E.et = 'jogo'; auto = null; vistoN = -1; }
  function menu() { if (saindo) return; saindo = true; try { sessionStorage.removeItem(CH); } catch (e) { } T.fecha().then(function () { location.href = '../'; }); }
  function msg(u, b) {
    if (b.a === 'entra') return entra(u, b); var j = acha(u), P = E.P, a = j && adm() === j, vale = P && E.et === 'jogo' && b.n === P.n && !auto && R.da_vez(P) === u; if (!j) return;       // n = número da jogada: toque repetido ou atrasado não vale
    if (b.a === 'p') { if (vale && P.f === 'puxa') { alvo = Math.max(0, Math.min(1, +b.v || 0)); if (alvo > .02) desde = Date.now(); } return; }
    if (b.a === 'esc') { if (!vale || !R.escolhe(P, u, +b.i)) return; SOM.sfx('marca'); desde = Date.now(); }
    else if (b.a === 'pega') { if (!vale) return; if (R.livre(P, +b.i)) P.sel = +b.i; if (!R.pega(P, u)) return; } else if (b.a === 'solta') { if (!vale || alvo > .25 || !R.solta(P, u)) return; } else if (b.a === 'tira') { if (!vale || !R.tira(P, u)) return; alvo = 1; }
    else if (!a) return; else if (b.a === 'porele') { if (!lento() || b.n !== P.n || auto) return; sozinho(); }
    else if (b.a === 'comeca' && E.et !== 'jogo') comeca(); else if (b.a === 'modo' && E.et !== 'jogo') E.modo = b.v === 'rapida' ? 'rapida' : 'resta'; else if (b.a === 'jeito' && E.et !== 'jogo') { E.ins = b.v === 'enfia'; if (E.et === 'fim') sala(); desenha.et = ''; } else if (b.a === 'qtd' && E.et !== 'jogo' && R.QTD.indexOf(+b.v) >= 0) { E.q = +b.v; if (E.et === 'fim') sala(); } else if (b.a === 'para') sala(); else if (b.a === 'som') SOM.troca(!SOM.on); else if (b.a === 'menu') return menu(); else return; mudou();
  }
  // quem some da sala de espera sai da lista; no meio da partida a TV puxa por ele
  function presenca(u, sim) { var j = acha(u); if (!j) return; clearTimeout(some[u]); if (!sim) some[u] = setTimeout(function () { j.on = false; if (E.et !== 'jogo') E.js = ativos(); mudou(); }, 4000); }
  function sozinho() { var P = E.P, u = R.da_vez(P); if (P.f === 'escolhe') { R.escolhe(P, u, R.qualquer(P)); R.pega(P, u); } auto = { t: Date.now() + 700 / VEL }; alvo = Math.max(alvo, 0); }
  // o ritmo: uma pausa de verdade entre uma pessoa e a outra
  var DUR = { anuncia: 4200, ufa: 3600, pulou: 8200, repoe: 4300 };
  setInterval(function () {
    aviso(); if (!T.cod || E.et !== 'jogo') return; var P = E.P, d = (Date.now() - desde) * VEL, f = P.f, j = acha(R.da_vez(P));
    if (f === 'anuncia') { if (d > 2700 && $('vez').className.indexOf('grande') >= 0) $('vez').className = 'papel'; if (d > DUR.anuncia) { R.pronto(P); mudou(); } return; }
    if (f === 'tensao') { if (d > 1900 + 1500 * R.tensao(P)) { R.resolve(P); mudou(); } return; }
    if (DUR[f]) { if (d > DUR[f]) { R.segue(P); mudou(); } return; }
    if (auto) { if (Date.now() > auto.t) { alvo = Math.min(1, alvo + .035 * VEL); if (alvo >= 1) { R.tira(P, R.da_vez(P)); auto = null; mudou(); } } return; }
    if (j && !j.on && Date.now() - desde > AUSENTE / VEL && ativos().length) { sozinho(); return mudou(); } if (lento() && lentoN !== P.n) { lentoN = P.n; manda(); }
  }, 100);

  // ---------- animação: a espada segue o dedo e o pirata treme junto
  var antes = performance.now(), mexe = 0, pulando = 0; function quadro(t) {
    requestAnimationFrame(quadro); var dt = Math.min(.1, (t - antes) / 1000) * VEL; antes = t; if (E.et !== 'jogo') { return; } var P = E.P, f = P.f, n = R.tensao(P), a = 0, z = 0;
    if (f === 'puxa') {
      var v0 = anda; anda += (alvo - anda) * Math.min(1, dt * 8); var vel = Math.abs(anda - v0) / Math.max(dt, .001); mexe += ((vel > .03 ? 1 : 0) - mexe) * Math.min(1, dt * 5); C.poe(P.sel, P.ins ? 1 - anda * .9 : anda * .9); a = anda > .015 ? (2 + 7 * anda + 5 * n) * (.35 + .65 * mexe) : 0; z = anda;
      C.cara(anda > .05 ? 's' : 'n'); if (vel > .03 && t - ultR > 110) { ultR = t; SOM.range(anda); }
    } else if (f === 'tensao') { var d = (Date.now() - desde) * VEL; anda += (1 - anda) * Math.min(1, dt * 8); C.poe(P.sel, (P.ins ? 1 - anda * .9 : anda * .9) + Math.sin(t / 45) * .004); C.cara('s'); a = d < 500 ? 1 : 8 + 8 * n; z = 1.35; }
    if ((f === 'puxa' && anda > .02) || f === 'tensao' || (f === 'escolhe' && n > .5)) { var pausa = (f === 'tensao' ? 520 : 980 - 380 * n) / VEL; if (t - ultB > pausa) { ultB = t; SOM.coracao(f === 'tensao' ? 1 : .35 + .55 * n); } }
    if (a) C.treme((Math.random() - .5) * 2 * a, (Math.random() - .5) * a, (Math.random() - .5) * a * .22); else if (quadro.a) C.treme(0, 0, 0); quadro.a = a;
    zoom += (z - zoom) * Math.min(1, dt * 2.2); $('palco').style.transform = zoom > .004 ? 'scale(' + (1 + zoom * .11).toFixed(4) + ')' : ''; $('sombra').style.opacity = (.22 + .3 * n + .42 * Math.min(1, zoom)).toFixed(3);
    if (caindo) { var c = caindo, k = (c.t += dt) / 1.15, e = C.d[c.i], lx = e.g1[0] - e.g0[0]; if (k < .16) C.poe(c.i, .9 + .1 * k / .16); else { k -= .16; C.poe(c.i, 1, { x: (lx >= 0 ? 1 : -1) * 620 * k, y: -380 * k + 1500 * k * k, r: (lx >= 0 ? 1 : -1) * 320 * k }); if (k > .84) { C.tem(c.i, false); C.poe(c.i, 0); caindo = null; SOM.sfx('cai'); } } }
    if (entrando) { var w = entrando, k2 = (w.t += dt) / .22; C.poe(w.i, .1 * Math.max(0, 1 - k2)); if (k2 >= 1) { entrando = null; SOM.sfx('enfia'); } }       // enfiar: a espada termina de entrar
    if (voltam && E.P && E.P.ins) { var q2 = Math.floor(((Date.now() - desde) * VEL - 900) / 85); while (voltam <= C.n && voltam <= q2) { C.tem(C.n - voltam, false); if (voltam % 2) SOM.sfx('shing'); voltam++; } if (voltam > C.n) voltam = 0; }       // enfiar: as espadas saem do barril
    else if (voltam) { var q = Math.floor(((Date.now() - desde) * VEL - 900) / 85); while (voltam <= C.n && voltam <= q) { C.poe(voltam - 1, 0); C.tem(voltam - 1, true); if (voltam % 2) SOM.sfx('enfia'); voltam++; } if (voltam > C.n) voltam = 0; }
  }
  requestAnimationFrame(quadro);
  function pula() {       // salto: o pirata sai pelo alto, o chapéu vai atrás
    C.pirata(false); var at = document.querySelector('.atras'), D = CENA_D, x, i, id = ++pulando, L = document.createElement('div'); L.className = 'cam'; L.innerHTML = Cena.img('pulo', D.pulo) + Cena.img('chapeu', D.chapeu); at.appendChild(L); var p = L.children[0], c = L.children[1], t0 = performance.now();
    (function vai(t) {       // agacha, sai voando esticado, gira balançando; o chapéu escapa e voa mais alto
      var s = (t - t0) / 1000 * VEL; if (id !== pulando || s > 2.6) { L.remove(); return; } var k = Math.min(1, s / .16), u = Math.max(0, s - .16), e = Math.max(0, 1 - u * 4), y, sx, sy, r;
      if (s < .16) { y = 38 + 7 * k; sx = 1.08 * (1 + .1 * k); sy = 1.08 * (1 - .14 * k); r = 0; } else { y = 45 - 220 * u + 70 * u * u; sx = 1.08 * (1 - .08 * e); sy = 1.08 * (1 + .18 * e); r = Math.sin(u * 7) * 14 + u * 35; }
      p.style.transform = 'translate(' + (u * 18).toFixed(2) + '%,' + y.toFixed(2) + '%) rotate(' + r.toFixed(1) + 'deg) scale(' + sx.toFixed(3) + ',' + sy.toFixed(3) + ')';
      var w = Math.max(0, u - .04); c.style.transform = 'translate(' + (-w * 60).toFixed(1) + '%,' + (20 - 760 * w + 300 * w * w).toFixed(1) + '%) scale(1.15) rotate(' + (-w * 260 + Math.sin(w * 12) * 20).toFixed(1) + 'deg)'; requestAnimationFrame(vai); })(t0);
    var F = document.createElement('div'); F.className = 'cam'; x = ''; for (i = 0; i < 12; i++) { var an = Math.PI * (i / 11), q = 10 + Math.random() * 9; x += '<b class="fum" style="left:50%;top:46%;--x:' + (Math.cos(an) * q * 1.5).toFixed(1) + 'rem;--y:' + (-Math.sin(an) * q).toFixed(1) + 'rem"></b>'; } for (i = 0; i < 16; i++) x += '<b class="las" style="left:50%;top:46%;--x:' + ((Math.random() - .5) * 70).toFixed(1) + 'rem;--y:' + (-12 - Math.random() * 26).toFixed(1) + 'rem;--r:' + Math.round((Math.random() - .5) * 1400) + 'deg"></b>'; F.innerHTML = x; $('cena').appendChild(F); setTimeout(function () { F.remove(); }, 1500);
  }

  // ---------- desenho
  function poeTudo() { var P = E.P, i, f = P && P.f, mira = P && P.ins && (f === 'escolhe' || f === 'puxa' || f === 'tensao'); for (i = 0; i < C.n; i++) { if (caindo && caindo.i === i) continue; var s = P && i === P.sel; C.poe(i, s && P.ins ? (f === 'tensao' ? .1 : mira ? 1 : 0) : s && f === 'tensao' ? .9 : 0); C.tem(i, !P ? !E.ins : !!P.esp[i] || !!(s && mira)); } }       // no modo de enfiar, a espada escolhida espera na boca do buraco
  function estouro(h, fim) { var e = $('estouro'); if (estouro.h === h) return; estouro.h = h; e.innerHTML = h; e.hidden = !h; e.className = fim ? 'fim' : ''; }
  function cabe(t) { var n = t.length; $('vz2').textContent = t; $('vz2').style.fontSize = n > 11 ? '2.7rem' : n > 8 ? '3.3rem' : n > 6 ? '4.1rem' : ''; }
  function desenha() {
    var P = E.P, jogo = E.et === 'jogo', fim = E.et === 'fim', a = adm(), f = P && P.f, nv = P ? R.tensao(P) : 0, qt = P ? P.q : E.q; if (C.n !== qt) { pulando++; caindo = null; C = Cena($('cena'), qt, true); desenha.et = ''; vistoN = -1; } $('entra').hidden = E.et !== 'sala'; $('vez').hidden = $('gente').hidden = $('resta').hidden = $('canto').hidden = !jogo; $('menu').hidden = jogo;
    SOM.clima(!jogo ? 'sala' : f === 'tensao' ? 'tensao' : f === 'pulou' ? 'pulou' : f === 'puxa' ? 'puxa' : 'jogo', nv);
    if (!jogo) { if (desenha.et !== E.et) { pulando++; caindo = null; voltam = 0; zoom = 0; $('palco').style.transform = ''; $('sombra').style.opacity = .25; C.treme(0, 0, 0); C.marca(-1); if (!fim) { C.pirata(true); C.cara('n'); P = null; var g = E.P; E.P = null; poeTudo(); E.P = g; P = g; } } }
    else if (P.n !== vistoN) {
      var novo = vistoN >= 0; vistoN = P.n; if (f !== 'puxa' && f !== 'tensao') { alvo = anda = 0; } if (f === 'puxa') { alvo = anda = 0; SOM.sfx('pega'); } if (f !== 'ufa') caindo = null; entrando = null; if (f !== 'pulou') { pulando++; C.pirata(true); }
      if (f === 'repoe') { for (var i = 0; i < C.n; i++) { C.poe(i, 0); C.tem(i, P.ins); } voltam = 1; }       // puxar: as espadas voltam uma a uma; enfiar: saem uma a uma else { voltam = 0; if (f === 'ufa' && !P.ins) caindo = { i: P.sel, t: 0 }; if ((f === 'ufa' || f === 'pulou') && P.ins) entrando = { i: P.sel, t: 0 }; poeTudo(); if (f === 'ufa') C.tem(P.sel, true); if (entrando) C.poe(P.sel, .1); }
      if (f === 'ufa') { if (!P.ins) SOM.sfx('shing'); SOM.sfx('ufa'); C.cara('u'); } else if (f === 'pulou') { SOM.sfx('pulou'); pula(); setTimeout(function () { if (E.P === P && P.f === 'pulou') SOM.sfx('volta'); }, 1500 / VEL); } else if (f !== 'tensao') C.cara('n');
      if (f === 'anuncia') { $('vez').className = 'papel grande'; SOM.sfx('vez'); } else $('vez').className = 'papel';
    }
    if (jogo && P.ins && f === 'escolhe' && desenha.sel !== P.sel) poeTudo(); desenha.sel = jogo ? P.sel : -2;
    C.marca(jogo && f === 'escolhe' ? P.sel : -1); desenha.et = E.et;
    if (jogo) {
      var v = R.da_vez(P); $('vz1').textContent = f === 'ufa' ? 'Ufa!' : f === 'repoe' ? (P.ins ? 'Outro buraco' : 'Outra espada') : 'Vez de'; cabe(f === 'repoe' ? (P.ins ? 'sorteado' : 'sorteada') : nome(v));
      $('vz3').textContent = (P.ins ? { anuncia: 'Prepare-se!', escolhe: P.sel < 0 ? 'Escolhendo um buraco…' : 'Vai ser esse?', puxa: 'Enfiando…', tensao: 'Será que é esse?', ufa: 'Não era esse.', pulou: '', repoe: 'Ninguém sabe qual é.' } : { anuncia: 'Prepare-se!', escolhe: P.sel < 0 ? 'Escolhendo uma espada…' : 'Vai ser essa?', puxa: 'Puxando…', tensao: 'Será que é essa?', ufa: 'Não era essa.', pulou: '', repoe: 'Ninguém sabe qual é.' })[f];
      var r = R.restam(P); $('resta').innerHTML = '<b>' + r + '</b><span>' + (P.ins ? (r === 1 ? 'buraco livre' : 'buracos livres') : r === 1 ? 'espada no barril' : 'espadas no barril') + '</span>';
      $('gente').innerHTML = P.ids.map(function (u) { var j = acha(u), o = P.fora.indexOf(u) >= 0; return '<li class="' + (u === v && f !== 'repoe' ? 'vez' : '') + (o ? ' fora' : '') + (j && !j.on ? ' off' : '') + (P.ids.length > 8 ? ' m' : '') + '">' + rosto(j ? j.b : '') + '<span>' + esc(nome(u)) + '</span></li>'; }).join('');
      if (f === 'pulou') { var viv = R.vivos(P).length - 1, resta = P.modo === 'resta' && viv > 1; setTimeout(function () { if (E.P === P && P.f === 'pulou') estouro('<div><h2>O pirata pulou!</h2><p>' + esc(nome(v)) + (P.ins ? ' enfiou no buraco errado' : ' puxou a espada errada') + (P.modo === 'rapida' ? ' e perdeu.' : ' e está fora.') + '</p><p class="k">' + (resta ? 'Ainda restam ' + viv + (P.ins ? '. O barril vai ser esvaziado.' : '. As espadas vão voltar para o barril.') : '') + '</p></div><img class="boneco" alt="" src="img/pulo.webp?v=3">'); }, 1250 / VEL); } else estouro('');
    } else if (fim) { var g = P.fim.ganhou; if (estouro.fim !== P) { estouro.fim = P; if (g) SOM.sfx('ganhou'); } estouro('<div>' + rosto((acha(g || P.fim.perdeu) || {}).b) + '<h2>' + esc(nome(g || P.fim.perdeu)) + (g ? ' venceu!' : ' perdeu!') + '</h2><p>' + (g ? 'O único que não soltou o pirata.' : 'Soltou o pirata. Todos os outros se salvaram.') + '</p><p class="k">' + esc(a ? a.nm + ' escolhe no celular se tem outra partida.' : '') + '</p></div><img class="boneco" alt="" src="img/pulo.webp?v=3">', true); }
    else {
      estouro(''); var n = E.js.length; $('txt').textContent = !n ? 'Aponte a câmera do celular para o código.' : n < R.MIN ? 'Falta pelo menos mais uma pessoa.' : (E.ins ? E.q + ' buracos no barril para enfiar espadas. ' : E.q + ' espadas no barril. ') + a.nm + ' começa pelo celular.';
      $('turma').innerHTML = E.js.map(function (j) { return '<div>' + rosto(j.b) + '<span>' + esc(j.nm) + (j.w ? ' <small>' + j.w + (j.w > 1 ? ' vitórias' : ' vitória') + '</small>' : '') + '</span></div>'; }).join('');
    } aviso();
  }
  function aviso() { var m = SOM.mudo(), l = $('liga'); if (l.hidden !== m) return; l.hidden = !m; if (m) l.focus(); else if (!$('menu').hidden) $('menu').focus(); }
  T = Rede.TV({ msg: msg, presenca: presenca, sala: function (c) {
    var v = null, s = Sessao.curto(c), u = new URL('celular.html?sala=' + c, location.href).href, q = qrcode(0, 'M'); q.addData(u); q.make(); $('qr').innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); $('cod').textContent = $('cod2').textContent = s;
    try { v = JSON.parse(sessionStorage.getItem(CH)); } catch (e) { } if (v && v.cod === c && Date.now() - v.em < 2 * 3600e3) { E = v; E.q = E.q || 24; if (E.P) E.P.q = E.P.q || 24; E.js.forEach(function (j) { presenca(j.u, false); }); } desde = Date.now(); window.__joinURL = u; desenha();
  } });
  // a TV pode ter guardado uma página antiga: na sala de espera, confere a versão publicada e recarrega uma vez
  var VERSAO = '7'; function confere() { var x = new XMLHttpRequest(); x.open('GET', 'versao.txt?' + Date.now()); x.onload = function () { var n = x.responseText.trim(); if (x.status !== 200 || !/^\d+$/.test(n) || +n <= +VERSAO || E.et !== 'sala' || new URLSearchParams(location.search).get('v') === n) return; location.replace('?v=' + n); }; x.send(); } confere(); setInterval(function () { if (E.et === 'sala') confere(); }, 60000);
  // tela cheia: clique, tecla F ou seta do controle até o botão e OK
  (function () {
    var d = document, r, pede, sai; try { if (window.top !== window && window.top.document) d = window.top.document; } catch (e) { }       // aberto pelo menu em tela cheia: vale a página de fora
    r = d.documentElement; var b = $('cheia'); pede = r.requestFullscreen || r.webkitRequestFullscreen; sai = d.exitFullscreen || d.webkitExitFullscreen; if (!pede || !sai) return; b.hidden = false;
    function ta() { return d.fullscreenElement || d.webkitFullscreenElement; } function troca() { try { var p = ta() ? sai.call(d) : pede.call(r); if (p && p.catch) p.catch(function () { }); } catch (e) { } }
    function muda() { var x = !!ta(); b.className = x ? 'on' : ''; b.title = x ? 'Sair da tela cheia' : 'Tela cheia'; b.setAttribute('aria-label', b.title); }
    b.onclick = function () { troca(); b.blur(); if (!$('menu').hidden) $('menu').focus(); }; ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (n) { d.addEventListener(n, muda); addEventListener('pagehide', function () { d.removeEventListener(n, muda); }); }); muda();
    addEventListener('keydown', function (e) { if (e.key === 'f' || e.key === 'F') return e.ctrlKey || e.metaKey || e.altKey ? 0 : troca(); if (!/^Arrow/.test(e.key) || !$('liga').hidden) return; e.preventDefault(); if (document.activeElement === b) { b.blur(); if (!$('menu').hidden) $('menu').focus(); } else b.focus(); });
  })();
  ['pulo', 'chapeu'].forEach(function (n) { new Image().src = 'img/' + n + '.webp?v=3'; });
  window.__pm = { E: function () { return E; }, T: T, C: function () { return C; }, muda: mudou, alvo: function () { return [alvo, anda]; } }; $('menu').onclick = menu; $('liga').onclick = function () { setTimeout(aviso, 300); }; $('menu').focus(); desenha();
  T.abre().catch(function (e) { $('txt').textContent = 'Não consegui abrir a sala. Confira a internet e recarregue a página.'; console.warn(e); });
})();
