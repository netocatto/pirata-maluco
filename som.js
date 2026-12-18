// Som da TV: o mar fica ao fundo; a jiga e a camada de suspense tocam juntas; o suspense cresce quando sobram poucas espadas. Efeitos feitos na hora.
window.SOM = (function () {
  var D = 36.226415, AC = window.AudioContext || window.webkitAudioContext, M = { on: true }, ac, g1, g2, g3, sf, tem = 0, fontes = [], modo = 'sala', niv = 0, bat = 0; try { M.on = localStorage.getItem('pm_musica') !== '0'; } catch (e) { }
  M.mudo = function () { return !ac || ac.state !== 'running'; }; if (!AC) { M.troca = M.sfx = M.clima = M.range = M.passa = function () { }; return M; }
  ac = new AC(); function ganho(v) { var g = ac.createGain(); g.gain.value = v; g.connect(ac.destination); return g; } g1 = ganho(0); g2 = ganho(0); g3 = ganho(0); sf = ganho(.9);
  function vol() {
    var a = .3, b = 0, v = 1; if (modo === 'jogo') { a = .26 - .13 * niv; b = .08 + .3 * niv; v = 1 + .1 * niv; } else if (modo === 'puxa') { a = .13 - .07 * niv; b = .22 + .3 * niv; v = 1 + .1 * niv; } else if (modo === 'tensao') { a = .012; b = .08; } else if (modo === 'pulou') { a = 0; b = 0; }
    var m = modo === 'sala' ? .34 : modo === 'jogo' ? .24 : modo === 'tensao' ? .1 : .16; if (!M.on) a = b = m = 0; g3.gain.setTargetAtTime(m, ac.currentTime, .8); g1.gain.setTargetAtTime(a, ac.currentTime, modo === 'pulou' ? .05 : .35); g2.gain.setTargetAtTime(b, ac.currentTime, modo === 'pulou' ? .05 : .35); fontes.forEach(function (s) { s.playbackRate.setTargetAtTime(v, ac.currentTime, .6); });
  }
  M.clima = function (m, n) { if (m === modo && n === niv) return; modo = m; niv = n; vol(); };
  function pega(u, cb) { var x = new XMLHttpRequest(); x.open('GET', u); x.responseType = 'arraybuffer'; x.onerror = function () { tem = 0; }; x.onload = function () { if (x.status !== 200) return x.onerror(); ac.decodeAudioData(x.response, cb, x.onerror); }; x.send(); }
  function liga() {
    if (document.hidden) return; if (ac.state !== 'running') ac.resume(); if (tem) return; tem = 1; var B = []; function foi(i) { return function (b) { B[i] = b; if (!B[0] || !B[1]) return; var t = ac.currentTime + .08; fontes = B.map(function (b, k) { var s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = .5; s.loopEnd = .5 + D; s.connect(k ? g2 : g1); s.start(t, .5); return s; }); M.toca = true; vol(); }; }
    pega('som/mar.mp3?v=1', function (b) { var s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = .5; s.loopEnd = 32.5; s.connect(g3); s.start(0, .5); vol(); });
    pega('som/tema.mp3?v=1', foi(0)); pega('som/suspense.mp3?v=1', foi(1));
  }
  M.troca = function (v) { M.on = v; try { localStorage.setItem('pm_musica', v ? '1' : '0'); } catch (e) { } liga(); vol(); };
  var rb; function chiado() { if (rb) return rb; rb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); var d = rb.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return rb; }
  function o(type, a, b, d, v, at) { var q = ac.createOscillator(), w = ac.createGain(); at = ac.currentTime + (at || 0); q.type = type; q.frequency.setValueAtTime(a, at); q.frequency.exponentialRampToValueAtTime(b, at + d); w.gain.setValueAtTime(v, at); w.gain.exponentialRampToValueAtTime(.001, at + d); q.connect(w); w.connect(sf); q.start(at); q.stop(at + d); }
  function r(a, b, q, d, v, at) { var s = ac.createBufferSource(), f = ac.createBiquadFilter(), w = ac.createGain(); at = ac.currentTime + (at || 0); s.buffer = chiado(); f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(a, at); f.frequency.exponentialRampToValueAtTime(b, at + d); w.gain.setValueAtTime(v, at); w.gain.exponentialRampToValueAtTime(.001, at + d); s.connect(f); f.connect(w); w.connect(sf); s.start(at, Math.random() * .4, d); }
  // rangido da madeira e o ferro raspando, enquanto a espada anda
  M.range = function (p) { if (M.mudo()) return; var f = 170 + 260 * p + Math.random() * 90; o('sawtooth', f, f * (1.15 + Math.random() * .3), .07 + Math.random() * .05, .05 + .05 * p); r(2200 + 1800 * p, 2600 + 2400 * p, 6, .09, .1); };
  M.coracao = function (v) { if (M.mudo()) return; o('sine', 78, 42, .17, .75 * v); o('sine', 68, 38, .2, .6 * v, .2); };
  M.sfx = function (t) {
    if (M.mudo()) return;
    if (t === 'vez') { o('triangle', 294, 294, .16, .2); o('triangle', 440, 440, .16, .2, .15); o('triangle', 587, 587, .5, .22, .3); r(300, 120, 1, .2, .3, .3); }
    if (t === 'marca') o('triangle', 620, 820, .07, .12);
    if (t === 'pega') { r(900, 300, 2, .12, .3); o('square', 130, 80, .09, .1); }
    if (t === 'shing') { r(3000, 9000, 5, .5, .5); o('sine', 2100, 2900, .7, .07); o('sine', 3150, 4100, .6, .05, .03); }
    if (t === 'ufa') { r(900, 350, 1.4, .7, .3, .35); [392, 494, 587, 784].forEach(function (f, i) { o('triangle', f, f, .22, .13, .5 + i * .09); }); }
    if (t === 'cai') { r(1800, 900, 3, .16, .35); o('triangle', 1900, 1500, .22, .08); o('triangle', 1500, 1300, .25, .06, .14); }
    if (t === 'enfia') { r(1500, 400, 1.5, .08, .35); o('square', 180, 90, .06, .12); }
    if (t === 'pulou') { r(200, 60, .6, .9, 1); o('sine', 130, 35, .7, .9); o('sawtooth', 160, 1300, .55, .18, .04); o('sine', 260, 1900, .75, .25, .04);[0, 1, 2, 3, 4].forEach(function (i) { o('sawtooth', 620 + 60 * (i % 2), 560 + 60 * (i % 2), .13, .1, .5 + i * .13); }); }
    if (t === 'volta') { r(260, 70, .7, .5, .8); o('sine', 110, 45, .4, .7); [294, 277, 262, 247].forEach(function (f, i) { o('sawtooth', f, i === 3 ? f * .8 : f, i === 3 ? 1.1 : .24, .12, .5 + i * .26); }); }
    if (t === 'ganhou') [587, 740, 880, 1175, 880, 1175, 1480].forEach(function (f, i) { o('triangle', f, f, i === 6 ? 1.1 : .2, .17, i * .14); o('square', f / 2, f / 2, i === 6 ? .9 : .15, .04, i * .14); });
  };
  ['keydown', 'pointerup', 'click'].forEach(function (t) { addEventListener(t, liga); }); document.addEventListener('visibilitychange', function () { if (document.hidden) ac.suspend(); else liga(); }); addEventListener('pagehide', function () { ac.suspend(); }); liga(); return M;
})();
