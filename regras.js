// Regras do Pirata Maluco, sem tela. A espada que solta o pirata (P.mal) só existe na TV: nunca vai para os celulares.
// f: anuncia (nome na TV) > escolhe > puxa > tensao > ufa (nada) ou pulou > repoe (espadas voltam) > anuncia...
(function (G) {
  var R = { QTD: [16, 20, 24], MIN: 2, MAX: 12 };
  function sorteia(n) { return Math.floor(Math.random() * n); }
  function enche(P) { var N = P.q; P.esp = []; for (var i = 0; i < N; i++) P.esp.push(P.ins ? 0 : 1); P.mal = sorteia(N); P.sel = -1; P.rod++; }
  // modo: 'resta' (quem solta o pirata sai, até sobrar um) ou 'rapida' (um perde e acaba)
  R.nova = function (ids, modo, q, ins) { var a = ids.slice(), i, j, t; for (i = a.length - 1; i > 0; i--) { j = sorteia(i + 1); t = a[i]; a[i] = a[j]; a[j] = t; } var P = { ids: a, fora: [], vez: 0, modo: modo, q: q || 24, n: 1, rod: 0, f: 'anuncia', fim: null, ins: !!ins }; enche(P); return P; };
  // ins: modo de enfiar (o barril começa vazio e cada um enfia uma espada num buraco livre); senão, cada um puxa uma espada
  R.livre = function (P, i) { return i >= 0 && i < P.esp.length && (P.ins ? !P.esp[i] : !!P.esp[i]); };
  R.da_vez = function (P) { return P.ids[P.vez]; };
  R.restam = function (P) { return P.esp.filter(function (x, i) { return R.livre(P, i); }).length; };              // espadas para puxar ou buracos para enfiar
  R.vivos = function (P) { return P.ids.filter(function (u) { return P.fora.indexOf(u) < 0; }); };
  R.tensao = function (P) { return (P.q - R.restam(P)) / (P.q - 1); };                       // 0 barril cheio, 1 última espada
  R.pronto = function (P) { if (P.f !== 'anuncia') return false; P.f = 'escolhe'; P.sel = -1; P.n++; return true; };
  R.escolhe = function (P, u, i) { if (P.f !== 'escolhe' || R.da_vez(P) !== u || !R.livre(P, i)) return false; P.sel = i; return true; };
  R.pega = function (P, u) { if (P.f !== 'escolhe' || R.da_vez(P) !== u || P.sel < 0) return false; P.f = 'puxa'; P.n++; return true; };
  R.solta = function (P, u) { if (P.f !== 'puxa' || R.da_vez(P) !== u) return false; P.f = 'escolhe'; P.n++; return true; };
  R.tira = function (P, u) { if (P.f !== 'puxa' || R.da_vez(P) !== u) return false; P.f = 'tensao'; P.n++; return true; };
  R.resolve = function (P) { if (P.f !== 'tensao') return false; P.esp[P.sel] = P.ins ? 1 : 0; P.f = P.sel === P.mal ? 'pulou' : 'ufa'; P.n++; return true; };
  function proximo(P) { do P.vez = (P.vez + 1) % P.ids.length; while (P.fora.indexOf(P.ids[P.vez]) >= 0); }
  R.segue = function (P) {
    if (P.f === 'ufa') { proximo(P); P.f = 'anuncia'; P.sel = -1; }
    else if (P.f === 'pulou') { var u = R.da_vez(P); P.fora.push(u); var v = R.vivos(P); if (P.modo === 'rapida') P.fim = { perdeu: u }; else if (v.length === 1) P.fim = { ganhou: v[0] }; else { proximo(P); enche(P); P.f = 'repoe'; } }
    else if (P.f === 'repoe') P.f = 'anuncia'; else return false; P.n++; return true;
  };
  R.qualquer = function (P) { var l = []; P.esp.forEach(function (x, i) { if (R.livre(P, i)) l.push(i); }); return l[sorteia(l.length)]; };
  G.PIRATA = R; if (typeof module !== 'undefined') module.exports = R;
})(typeof window !== 'undefined' ? window : global);
