(function () {
  var $ = function (i) { return document.getElementById(i); }, app = $('app'), par = new URLSearchParams(location.search), cod = String(par.get('sala') || '').toUpperCase(), v = null, b, tela = '', troca = false, C1 = null, sel = -1, era = '', F = CENA_D.fone;
  if (!/^J[A-Z0-9]{4}$/.test(cod)) { location.replace('../entrar/'); return; }
  function le(k) { try { return localStorage.getItem(k); } catch (e) { return null; } } function vibra(x) { try { navigator.vibrate && navigator.vibrate(x); } catch (e) { } }
  b = (Sessao.temBoneco() && Sessao.boneco()) || le('pm_b') || ELENCO[Math.floor(Math.random() * ELENCO.length)][0];
  var C = Rede.Celular({ view: function (x) { v = x; if (troca && v.e === 'sala') return; troca = false; b = v.b; mostra(); }, rede: function (t) { if ($('rede')) $('rede').textContent = t; }, fora: function (t) { entrada(t); } });
  C.banco().then(function (db) { Sessao.segue(db, cod); }, function () { });
  function acorda() { try { if (navigator.wakeLock) navigator.wakeLock.request('screen').catch(function () { }); } catch (e) { } } document.addEventListener('visibilitychange', function () { if (!document.hidden) acorda(); });
  function so(q) { app.hidden = q !== 'app'; $('escolhe').hidden = q !== 'escolhe'; $('puxa').hidden = q !== 'puxa'; }

  function entrada(erro) {
    tela = ''; so('app'); app.innerHTML = '<div><form id="f"><h1>Pirata Maluco</h1><label for="nome">Seu nome</label><input id="nome" maxlength="14" autocomplete="off" value="' + esc(Sessao.nome()) + '"><label>Seu boneco</label><div class="bon">' + ELENCO.map(function (e) { return '<button type="button" data-b="' + e[0] + '" aria-label="' + e[1] + '" aria-pressed="' + (e[0] === b) + '">' + rosto(e[0]) + '</button>'; }).join('') + '</div><div id="pe"><p class="erro" id="er" role="status">' + esc(erro || '') + '</p><button class="vai">Entrar</button></div></form></div>';
    $('f').onclick = function (e) { var x = e.target.closest('[data-b]'); if (!x) return; b = x.dataset.b; [].forEach.call(document.querySelectorAll('[data-b]'), function (y) { y.setAttribute('aria-pressed', y === x); }); };
    $('f').onsubmit = function (e) {
      e.preventDefault(); var n = Sessao.limpaNome($('nome').value), bt = document.querySelector('.vai'); if (!n) { $('er').textContent = 'Digite seu nome.'; return $('nome').focus(); } Sessao.nome(n); try { localStorage.setItem('pm_b', b); Sessao.boneco(b); } catch (x) { } bt.disabled = true; $('er').textContent = ''; acorda(); troca = false;
      C.entra(cod, b, n).then(function () { Sessao.lembra(cod); }, function (x) { if ($('er')) { $('er').textContent = x.message; bt.disabled = false; } });
    };
  }
  var CAD = '<svg viewBox="0 0 100 120" aria-hidden="true"><path d="M25 55V36a25 25 0 0 1 50 0v19" fill="none" stroke="#b9bcc4" stroke-width="11"/><rect x="10" y="52" width="80" height="62" rx="12" fill="#d79a35"/><circle cx="50" cy="78" r="9" fill="#3a1d0c"/><path d="M46 80h8l4 20H42z" fill="#3a1d0c"/></svg>';
  function frase() {
    var n = esc(v.vez); if (v.f === 'pulou') return 'O pirata pulou!'; var I = v.ins; if (v.f === 'ufa') return I ? 'Ufa! Não era essa.' : 'Ufa! Não era essa.'; if (v.f === 'repoe') return I ? 'As espadas estão saindo do barril.' : 'As espadas estão voltando para o barril.'; if (v.f === 'tensao') return 'Será que é essa?';
    if (v.f === 'anuncia') return v.minha ? 'Prepare-se, é a sua vez…' : 'Vez de ' + n; if (v.auto) return 'A TV está ' + (I ? 'espetando' : 'puxando') + ' por ' + (v.minha ? 'você' : n) + '.'; return n + (I ? (v.f === 'puxa' ? ' está espetando uma espada…' : ' está escolhendo uma fenda…') : v.f === 'puxa' ? ' está puxando uma espada…' : ' está escolhendo uma espada…');
  }
  function mostra() {
    var jogo = v.e === 'jogo', h, rede = '<p id="rede" role="status">' + esc($('rede') ? $('rede').textContent : '') + '</p>', som = v.adm ? '<button class="leve" data-a="som">' + (v.som ? 'Desligar a música' : 'Ligar a música') + '</button>' : '', chave = v.e + (v.f || '') + (v.minha || '');
    if (chave !== era) { era = chave; if (jogo && v.joga && v.f === 'anuncia' && v.minha) vibra([60, 60, 60]); if (jogo && v.f === 'pulou') vibra([200, 80, 300]); }
    if (jogo && v.esp && v.f === 'escolhe') return escolhe(); if (jogo && v.esp && v.f === 'puxa') return puxa(); sel = -1; so('app'); P.n = -1;
    if (jogo) {
      h = '<div class="trava">' + CAD + '<h1>Olhe para a TV!</h1>' + rede + '<p role="status">' + frase() + '</p><p class="q">' + (!v.joga ? 'Você entra na próxima partida.' : v.fora ? 'Você soltou o pirata e está fora desta partida.' : v.prox && v.f !== 'repoe' && v.f !== 'pulou' ? 'Depois é a sua vez.' : '') + '</p>' + (v.adm ? '<div class="adm">' + (v.lento ? '<button class="leve" data-a="porele">' + (v.ins ? 'Espetar por ' : 'Puxar por ') + esc(v.vez) + '</button>' : '') + som + '<button class="leve" data-a="para">Parar a partida</button></div>' : '') + '</div>';
    } else {
      var q = v.e === 'fim'; h = '<div><div class="eu">' + rosto(v.b) + '</div><h1>' + (q ? (v.ganhou ? (v.eu === 1 ? 'Você venceu!' : esc(v.ganhou) + ' venceu!') : v.eu === -1 ? 'Você soltou o pirata!' : esc(v.perdeu) + ' soltou o pirata!') : v.adm ? 'Você é o administrador' : 'Você entrou!') + '</h1>' + rede;
      if (v.adm) h += '<p class="rot">Jeito de jogar</p><div class="modos" role="group" aria-label="Jeito de jogar"><button data-a="jeito" data-v="puxa" aria-pressed="' + !v.ins + '"><b>Puxar espadas</b>O barril começa cheio. Cada um tira uma espada.</button><button data-a="jeito" data-v="enfia" aria-pressed="' + !!v.ins + '"><b>Espetar espadas</b>O barril começa vazio. Cada um espeta uma espada numa fenda.</button></div><p class="rot">Quem solta o pirata</p><div class="modos" role="group" aria-label="Modo de jogo"><button data-a="modo" data-v="resta" aria-pressed="' + (v.modo === 'resta') + '"><b>Último a sobrar</b>Quem solta o pirata sai. As espadas voltam até restar um vencedor.</button><button data-a="modo" data-v="rapida" aria-pressed="' + (v.modo === 'rapida') + '"><b>Partida rápida</b>Um solta o pirata, perde e acaba.</button></div><p class="rot">' + (v.ins ? 'Fendas no barril' : 'Espadas no barril') + '</p><div class="modos qtd" role="group" aria-label="Espadas no barril">' + [16, 20, 24].map(function (n) { return '<button data-a="qtd" data-v="' + n + '" aria-pressed="' + (v.q === n) + '"><b>' + n + '</b></button>'; }).join('') + '</div><button class="vai" data-a="comeca"' + (v.on < 2 ? ' disabled' : '') + '>' + (v.on < 2 ? 'Espere mais uma pessoa' : q ? 'Jogar de novo' : 'Começar com ' + v.on + ' pessoas') + '</button>'; else h += '<p>' + esc(v.quem) + ' escolhe o modo e começa a partida.</p>';
      h += (q ? '' : '<button class="leve" data-a="troca">Trocar nome ou boneco</button>') + som + (v.adm ? '<button class="leve" data-a="menu">Voltar ao menu na TV</button>' : '') + '</div>';
    }
    if (h !== tela) { var y = scrollY; tela = h; app.innerHTML = h; scrollTo(0, y); }
  }
  app.addEventListener('click', function (e) { var a = e.target.closest('[data-a]'); if (!a || a.disabled) return; var t = a.dataset.a; if (t === 'troca') { troca = true; return entrada(); } if (t === 'para' && !confirm('Parar esta partida?')) return; C.pede({ a: t, v: a.dataset.v, n: v.n }); });

  // ---------- escolher: o mesmo barril da TV, com as espadas que sobraram. O toque pega a mais próxima
  function encaixa() { var w = innerWidth, h = innerHeight, alto = h - 190, s = Math.min(w / 850, alto / 1040), c = $('cena'); s = Math.max(s, w / 1920); c.style.width = 1920 * s + 'px'; c.style.height = 1080 * s + 'px'; c.style.left = (w - 1920 * s) / 2 + 'px'; c.style.top = 92 + (alto - 1000 * s) / 2 + 'px'; encaixa.s = s; }
  function pode(i) { return v.esp[i] === (v.ins ? '0' : '1'); }       // puxar: espadas no barril; enfiar: buracos livres
  function escolhe() { if (!C1 || C1.n !== v.esp.length) { C1 = Cena($('cena'), v.esp.length); sel = -1; } so('escolhe'); encaixa(); if (sel < 0 && v.sel >= 0) sel = v.sel; if (sel >= 0 && !pode(sel)) sel = -1; var t = document.querySelector('#escolhe .topo span'); t.textContent = v.ins ? 'Toque em uma fenda livre' : 'Toque em uma espada'; $('ant').setAttribute('aria-label', v.ins ? 'Fenda anterior' : 'Espada anterior'); $('prox').setAttribute('aria-label', v.ins ? 'Próxima fenda' : 'Próxima espada'); pinta(); }
  function pinta() { for (var i = 0; i < v.esp.length; i++) { var s = v.ins && i === sel; C1.tem(i, v.esp[i] === '1' || s); C1.poe(i, s ? 1 : 0); } C1.marca(sel); $('pega').disabled = sel < 0; $('pega').textContent = sel < 0 ? (v.ins ? 'Escolha uma fenda' : 'Escolha uma espada') : v.ins ? 'Espetar espada' : 'Puxar esta espada'; }
  function marca(i) { if (i === sel) return; sel = i; vibra(15); pinta(); C.pede({ a: 'esc', i: i, n: v.n }); }
  function meio(i) { return C1.d[i].h; }
  $('janela').addEventListener('click', function (e) { if (!v || !v.esp) return; var r = $('cena').getBoundingClientRect(), x = (e.clientX - r.left) / encaixa.s, y = (e.clientY - r.top) / encaixa.s, m = 1e9, k = -1; for (var i = 0; i < v.esp.length; i++) if (pode(i)) { var c = meio(i), d = Math.pow(c[0] - x, 2) + Math.pow(c[1] - y, 2); if (d < m) { m = d; k = i; } } if (k >= 0 && m < 22000) marca(k); });
  function passo(d) { if (!v || !v.esp) return; var l = []; for (var i = 0; i < v.esp.length; i++) if (pode(i)) l.push(i); l.sort(function (a, b) { var p = meio(a), q = meio(b); return Math.floor(a * 4 / C1.n) - Math.floor(b * 4 / C1.n) || p[0] - q[0]; }); var k = l.indexOf(sel); marca(l[k < 0 ? (d > 0 ? 0 : l.length - 1) : (k + d + l.length) % l.length]); }
  $('ant').onclick = function () { passo(-1); }; $('prox').onclick = function () { passo(1); };
  $('pega').onclick = function () { if (sel < 0) return; $('pega').disabled = true; C.pede({ a: 'pega', i: sel, n: v.n }); setTimeout(function () { if (v && v.f === 'escolhe') $('pega').disabled = false; }, 2500); };

  // ---------- puxar: a espada é pesada, acompanha o dedo com atraso e escorrega de volta se soltar
  var P = { n: -1, p: 0, quer: 0, dedo: null, y0: 0, p0: 0, env: 0, tEnv: 0, fim: false, dist: 300 };
  function monta() { if (P.img) return; $('perto').innerHTML = '<img alt="" src="img/f_fundo.webp?v=3"><div class="lam"><img alt="" src="img/f_espada.webp?v=3" style="left:' + Cena.p(F.q[0], 720) + ';top:' + Cena.p(F.q[1], 1440) + ';width:' + Cena.p(F.q[2], 720) + '"></div>'; P.lam = $('perto').querySelector('.lam'); P.img = P.lam.firstChild; P.img.style.transformOrigin = Cena.p(F.g1[0] - F.q[0], F.q[2]) + ' ' + Cena.p(F.g1[1] - F.q[1], F.q[3]); P.lam.style.clipPath = P.lam.style.webkitClipPath = 'polygon(-50% ' + Cena.p(F.s[1], 1440) + ',150% ' + Cena.p(F.s[1], 1440) + ',150% 300%,-50% 300%)'; }
  function tam() { var w = innerWidth, h = innerHeight, W = Math.max(w, h / 2 * 1.07), c = $('perto'); c.style.width = W + 'px'; c.style.height = W * 2 + 'px'; P.e = W / 720; P.dist = Math.min((F.g1[1] - F.g0[1]) * P.e, h * .5); }
  function puxa() { monta(); so('puxa'); tam(); if (P.n !== v.n) { P.n = v.n; P.p = P.quer = P.env = 0; P.dedo = null; P.fim = false; $('puxa').className = ''; $('dica').textContent = v.ins ? 'Segure a espada e empurre para cima' : 'Segure a espada e arraste para baixo'; document.querySelector('#puxa .topo b').textContent = v.ins ? 'Espete!' : 'Puxe!'; $('puxa').dataset.ins = v.ins ? 1 : 0; $('solta').textContent = v.ins ? 'Trocar de fenda' : 'Trocar de espada'; P.ins = !!v.ins; poe(); if (!P.roda) { P.roda = true; P.t = performance.now(); requestAnimationFrame(quadro); } } }
  // enfiar: a espada começa fora e entra
  function poe() { var q = P.ins ? 1 - P.p : P.p, k = F.k + (1 - F.k) * q, x = (F.g0[0] - F.g1[0]) * (1 - q), y = (F.g0[1] - F.g1[1]) * (1 - q), t = P.dedo !== null && P.p > .02 ? (Math.random() - .5) * 2.4 * (1 + P.p) : 0; P.img.style.transform = 'translate(' + ((x + t) * P.e).toFixed(2) + 'px,' + (y * P.e).toFixed(2) + 'px) scale(' + k.toFixed(4) + ')'; $('barra').firstChild.style.width = (P.p * 100).toFixed(1) + '%'; }
  function quadro(t) {
    var dt = Math.min(.06, (t - P.t) / 1000) * (window.__veloz || 1); P.t = t; if ($('puxa').hidden || P.fim) { P.roda = false; return; } requestAnimationFrame(quadro);
    var a = P.p; if (P.dedo !== null) { var emp = .5 + .5 * Math.sin(P.p * 21); P.p += Math.max(0, Math.min(P.quer - P.p, dt * (.16 + .34 * emp))); } else P.p = Math.max(0, P.p - dt * .12);
    if (P.p > a) { P.zum = (P.zum || 0) + dt; if (P.zum > .09) { P.zum = 0; vibra(12 + Math.round(22 * P.p)); } } if (P.p !== a || P.dedo !== null) poe(); $('puxa').className = P.p > .12 ? 'vai2' : '';
    if (P.p >= .995) { P.fim = true; $('dica').textContent = 'Olhe para a TV!'; vibra(80); C.pede({ a: 'tira', n: P.n }); var n = P.n; setTimeout(function () { if (v && v.f === 'puxa' && v.n === n) { P.n = -1; puxa(); } }, 5000); return; }
    if (t - P.tEnv > 130 && Math.abs(P.p - P.env) > .004) { P.tEnv = t; P.env = P.p; C.pede({ a: 'p', v: +P.p.toFixed(3), n: P.n }); }
  }
  var pu = $('puxa'); pu.addEventListener('pointerdown', function (e) { if (e.target.id === 'solta' || P.fim || P.dedo !== null) return; P.dedo = e.pointerId; P.y0 = e.clientY; P.p0 = P.quer = P.p; try { pu.setPointerCapture(e.pointerId); } catch (x) { } e.preventDefault(); });
  pu.addEventListener('pointermove', function (e) { if (e.pointerId !== P.dedo) return; P.quer = Math.max(P.p, Math.min(1, P.p0 + (P.ins ? P.y0 - e.clientY : e.clientY - P.y0) / P.dist)); }); function larga(e) { if (e.pointerId === P.dedo) { P.dedo = null; P.quer = P.p; } } pu.addEventListener('pointerup', larga); pu.addEventListener('pointercancel', larga);
  pu.addEventListener('touchmove', function (e) { e.preventDefault(); }, { passive: false });
  $('solta').onclick = function () { C.pede({ a: 'solta', n: v.n }); };
  addEventListener('resize', function () { if (!$('escolhe').hidden) encaixa(); if (!$('puxa').hidden) { tam(); poe(); } }); addEventListener('contextmenu', function (e) { e.preventDefault(); });
  window.__cena = function (i) { return C1.d[i].h; }; window.__pmc = { v: function () { return v; }, P: P }; entrada(); if (Sessao.conhece(cod)) document.querySelector('.vai').click();
})();
