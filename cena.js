// Monta o barril com as espadas (16, 20 ou 24, cada quantidade com o seu barril), igual na TV e no celular. Tudo em % de uma tela de 1920 x 1080.
(function (G) {
  var D = CENA_D, W = 1920, H = 1080, FOLGA = 22, V = '?v=3', p = function (v, t) { return (v / t * 100).toFixed(3) + '%'; };
  function lugar(q) { return 'left:' + p(q[0], W) + ';top:' + p(q[1], H) + ';width:' + p(q[2], W) + ';height:' + p(q[3], H); }
  function folha(q, t, nome) { return lugar(q) + ';background:url(img/' + nome + '.webp' + V + ') ' + (t[0] === q[6] ? 0 : p(q[4], t[0] - q[6])) + ' ' + (t[1] === q[7] ? 0 : p(q[5], t[1] - q[7])) + '/' + p(t[0], q[6]) + ' ' + p(t[1], q[7]); }
  function img(n, q, id) { return '<img alt="" ' + (id ? 'class="' + id + '" ' : '') + 'src="img/' + n + '.webp' + V + '" style="' + lugar(q) + '">'; }
  // metade da tela do lado de fora da fenda: a lâmina só aparece depois de sair da madeira
  function corte(e) { var dx = e.g1[0] - e.s[0], dy = e.g1[1] - e.s[1], m = Math.sqrt(dx * dx + dy * dy); dx /= m; dy /= m; var L = 3000, s = e.s, q = [[s[0] - dy * L, s[1] + dx * L], [s[0] + dy * L, s[1] - dx * L]]; q.push([q[1][0] + dx * L, q[1][1] + dy * L], [q[0][0] + dx * L, q[0][1] + dy * L]); return 'polygon(' + q.map(function (c) { return p(c[0], W) + ' ' + p(c[1], H); }).join(',') + ')'; }
  // mar em movimento (só na TV): faixas que correm para o lado e sobem e descem; o conjunto balança, como se fosse o navio
  function mar() {
    var r = function (v) { return (v / 19.2).toFixed(3) + 'rem'; }, t = [74, 58, 44, 33, 25], b = [4.3, 5.1, 5.9, 6.7, 7.6], a = [2, 4, 7, 12, 18];
    return '<div class="mar" aria-hidden="true"><img alt="" class="ceu" src="img/ceu.webp' + V + '"><img alt="" class="agua" src="img/mar.webp' + V + '" style="top:' + r(D.mar.hz) + '"><b class="brilho" style="top:' + r(D.mar.hz) + '"></b><b class="brilho b2" style="top:' + r(D.mar.hz + 6) + '"></b>' +
      D.mar.ondas.map(function (o, i) { return '<div class="onda" style="top:' + r(o[2]) + ';height:' + r(o[1]) + ';--a:' + r(a[i]) + ';animation-duration:' + b[i] + 's;animation-delay:-' + (i * 1.7).toFixed(1) + 's"><b style="width:' + r(2160 + o[0]) + ';background-image:url(img/onda' + i + '.webp' + V + ');background-size:' + r(o[0]) + ' 100%;--p:-' + r(o[0]) + ';animation-duration:' + t[i] + 's;animation-delay:-' + i * 7 + 's"></b></div>'; }).join('') + '</div><img alt="" class="fundo" src="img/conves.webp' + V + '">';
  }
  function Cena(el, n, vivo) {
    var X = D.v[n], C = { n: n, d: X.esp }, ord = X.esp.map(function (e, i) { return i; }).sort(function (a, b) { return X.esp[a].p - X.esp[b].p; });      // as que apontam para a câmera ficam na frente
    el.innerHTML = (vivo ? mar() : '<img alt="" class="fundo" src="img/fundo.webp' + V + '">') + '<div class="cam atras"><div class="cam pir">' + img('pn', D.pn, 'n') + img('ps', D.ps, 's') + img('pu', D.pu, 'u') + '</div></div>' + img('frente' + n, D['frente' + n]) + '<div class="cam sombras">' + X.esp.map(function (e, i) { return '<i data-s="' + i + '" style="' + folha(e.sb, X.ts, 'sombras' + n) + '"></i>'; }).join('') + '</div><div class="cam pir maos">' + img('maos', D.maos) + '</div><div class="cam espadas">' +
      ord.map(function (i) { var e = X.esp[i], o = 'transform-origin:' + p(e.g1[0], W) + ' ' + p(e.g1[1], H), c = corte(e); return '<div class="cam esp" data-e="' + i + '"><div class="cam" style="-webkit-clip-path:' + c + ';clip-path:' + c + '"><div class="cam mv" style="' + o + '"><i style="' + folha(e.l, X.te, 'espadas' + n) + '"></i></div></div><div class="cam mv" style="' + o + '"><i style="' + folha(e.c, X.te, 'espadas' + n) + '"></i></div></div>'; }).join('') + '</div>';
    var E = [], S = [], pir = [].slice.call(el.querySelectorAll('.pir')); [].forEach.call(el.querySelectorAll('[data-e]'), function (x) { E[+x.dataset.e] = { el: x, mv: [].slice.call(x.querySelectorAll('.mv')), corte: x.firstChild }; }); [].forEach.call(el.querySelectorAll('[data-s]'), function (x) { S[+x.dataset.s] = x; });
    C.esp = E;
    // t: 0 enfiada até o cabo, 1 fora. extra = { x, y (px), r } depois de sair
    // espada enfiada até o fim: a guarda encosta no barril (sobram FOLGA px de lâmina à vista), em vez de parar com um pedaço da lâmina para fora
    function fundo(e) { if (e.fd === undefined) { var a = Math.hypot(e.s[0] - e.g0[0], e.s[1] - e.g0[1]), b = Math.hypot(e.g0[0] - e.g1[0], e.g0[1] - e.g1[1]); e.fd = b ? Math.max(0, a - FOLGA) / b : 0; } return e.fd; }
    C.poe = function (i, t, ex) { var e = X.esp[i], te = t * (1 + fundo(e)) - fundo(e), k = e.k + (1 - e.k) * te, x = (e.g0[0] - e.g1[0]) * (1 - te), y = (e.g0[1] - e.g1[1]) * (1 - te), tr; if (ex) { x += ex.x; y += ex.y; } tr = 'translate(' + p(x, W) + ',' + p(y, H) + ') scale(' + k.toFixed(4) + ')' + (ex ? ' rotate(' + ex.r + 'deg)' : ''); E[i].mv.forEach(function (m) { m.style.transform = tr; }); var c = ex ? 'none' : E[i].c || (E[i].c = corte(e)); if (E[i].ult !== c) { E[i].ult = c; E[i].corte.style.clipPath = E[i].corte.style.webkitClipPath = c; } S[i].style.opacity = Math.max(0, 1 - t * 1.15); };
    C.tem = function (i, sim) { E[i].el.style.display = sim ? '' : 'none'; S[i].style.display = sim ? '' : 'none'; };
    C.marca = function (i) { E.forEach(function (e, k) { e.el.classList.toggle('sel', k === i); }); };
    C.cara = function (c) { if (C.c === c) return; C.c = c; el.setAttribute('data-cara', c); };
    C.treme = function (x, y, r) { var t = x || y || r ? 'translate(' + p(x, W) + ',' + p(y, H) + ') rotate(' + r.toFixed(3) + 'deg)' : ''; pir.forEach(function (q) { q.style.transform = t; }); };
    C.pirata = function (sim) { pir.forEach(function (q) { q.style.visibility = sim ? '' : 'hidden'; }); };
    X.esp.forEach(function (e, i) { C.poe(i, 0); }); C.cara('n'); return C;
  }
  G.Cena = Cena; Cena.img = img; Cena.p = p;
  G.rosto = function (b) { var i = ELENCO.map(function (x) { return x[0]; }).indexOf(b); return '<i class="rosto" style="background-position:' + (Math.max(0, i) * 100 / (ELENCO.length - 1)).toFixed(3) + '% 0"></i>'; };
  G.esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
})(window);
