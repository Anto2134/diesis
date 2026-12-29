/* Suono. Tutti i suoni nascono come campioni calcolati qui (corda pizzicata, pianoforte, clic, tamburi): niente file da
   scaricare. Poi escono in uno di tre modi, vedi "uscita". In fondo: microfono e riconoscimento di UNA nota alla volta. */
(function () {
'use strict';
const M = window.Musica, TAMBURI = ['cassa', 'rullante', 'piatto'];

/* ---------- uscita ----------
   Su iPhone e iPad i suoni generati da una pagina tacciono quando il telefono è in silenzioso, a meno che la pagina si
   dichiari "playback" (navigator.audioSession). Dentro un riquadro di un altro sito, come l'anteprima in Claude, quella
   dichiarazione viene rifiutata. I modi:
   - 'diretto' Web Audio: il più preciso. Su iPhone aggiunge un <audio> muto in ripetizione;
   - 'file'    ogni suono diventa un piccolo file WAV suonato da un <audio>, che in silenzioso si sente. Un po' meno pronto;
   - 'flusso'  Web Audio che esce da un <audio>.
   La prova audio chiede se si sente e, se no, passa al modo dopo. */
const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), MODI = ['diretto', 'file', 'flusso'];
let ctx = null, via = 'diretto', entrata = null, elFlusso = null, elMuto = null, elFile = null, banda = [], daSbloccare = false, benedetti = false;
let vivi = [], tempi = [], sospeso = null, mutoFino = 0, traccia = null;
function sessione(t) { try { if (navigator.audioSession) { navigator.audioSession.type = t; return navigator.audioSession.type === t; } } catch (e) {} return false; }
const consigliata = () => IOS && !sessione('playback') ? 'file' : 'diretto';
const elemento = () => { const e = document.createElement('audio'); e.setAttribute('playsinline', ''); e.setAttribute('x-webkit-airplay', 'deny'); e.disableRemotePlayback = true; e.preload = 'auto'; return e; };
const avvia = e => { if (!e) return; const p = e.play(); if (p) p.catch(x => { if (x && x.name === 'NotAllowedError') daSbloccare = true; }); };
const wav = (d, sr) => URL.createObjectURL(wavBlob(d, sr));
function wavBlob(d, sr) { const n = d.length, b = new DataView(new ArrayBuffer(44 + n * 2)), s = (o, t) => [...t].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0))); s(0, 'RIFF'); b.setUint32(4, 36 + n * 2, true); s(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, sr, true); b.setUint32(28, sr * 2, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); s(36, 'data'); b.setUint32(40, n * 2, true); const v = new Int16Array(b.buffer, 44); for (let i = 0; i < n; i++) { const x = d[i]; v[i] = (x > 1 ? 1 : x < -1 ? -1 : x) * 32767; } return new Blob([b], { type: 'audio/wav' }); }
let muto1 = ''; const fileMuto = () => muto1 || (muto1 = wav(new Float32Array(11025), 22050));
function audio() {
  if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); entrata = null; }
  if (ctx.state !== 'running') { const p = ctx.resume(); if (p && p.catch) p.catch(() => {}); }
  return ctx;
}
/* catena finale: volume, un po' di stanza (riverbero), protezione dai picchi */
function uscita() {
  if (entrata) return entrata; const c = ctx, vol = c.createGain(), lim = c.createDynamicsCompressor(), sec = c.createGain(), bag = c.createGain(), eco = c.createConvolver(); entrata = c.createGain();
  lim.threshold.value = -9; lim.knee.value = 9; lim.ratio.value = 8; lim.attack.value = .002; lim.release.value = .12; vol.gain.value = .62; bag.gain.value = .2;
  const n = Math.floor(c.sampleRate * 1.1), ir = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); let r = 11 + k * 90, lp = 0; for (let i = 0; i < n; i++) { r = (r * 16807) % 2147483647; const t = i / n; lp += ((r / 1073741824 - 1) - lp) * (.75 - .55 * t); d[i] = i < c.sampleRate * .008 ? 0 : lp * Math.pow(1 - t, 3.2); } } eco.buffer = ir;
  entrata.connect(sec).connect(lim); entrata.connect(eco).connect(bag).connect(lim); lim.connect(vol);
  if (via === 'flusso' && c.createMediaStreamDestination) { const d = c.createMediaStreamDestination(); vol.connect(d); if (!elFlusso) elFlusso = elemento(); elFlusso.srcObject = d.stream; } else vol.connect(c.destination);
  return entrata;
}
function pronto() {
  const ok = mic.on ? true : sessione('playback'); if (via === 'file') { if (!elFile) creaFile(); return; } audio(); uscita();
  if (via === 'flusso') { if (elFlusso.paused) avvia(elFlusso); } else if (IOS && !ok && !mic.on) { if (!elMuto) { elMuto = elemento(); elMuto.loop = true; elMuto.src = fileMuto(); } if (elMuto.paused) avvia(elMuto); }
}
function creaFile() { elFile = elemento(); banda = [...Array(6)].map(elemento); benedetti = false; }
/* il browser lascia partire l'audio solo durante un tocco. Al primo tocco si "aprono" anche gli elementi che serviranno dopo */
function sblocca() {
  if (via === 'file') { if (!elFile || (benedetti && !daSbloccare)) return; benedetti = true; daSbloccare = false; for (const e of [elFile, ...banda]) if (e.paused && !e.dataset.k) { e.src = fileMuto(); avvia(e); } return; }
  if ((!ctx && !daSbloccare) || (ctx && ctx.state === 'running' && !daSbloccare)) return; daSbloccare = false; audio();
  const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, 22050); s.connect(ctx.destination); s.start(0); if (via === 'flusso') avvia(elFlusso); else if (elMuto) avvia(elMuto);
}
for (const e of ['touchend', 'click', 'keydown']) addEventListener(e, sblocca, { capture: true, passive: true });
document.addEventListener('visibilitychange', () => { if (document.hidden) { for (const e of [elMuto, elFlusso, elFile]) if (e) e.pause(); } else if (elFlusso && via === 'flusso') avvia(elFlusso); });
function cambiaVia(v) {
  zitto(); if (mic.on) mic.stop(); via = MODI.includes(v) ? v : 'diretto'; for (const e of [elMuto, elFlusso, elFile]) if (e) e.pause(); if (elFlusso) elFlusso.srcObject = null;
  if (ctx) { const c = ctx; ctx = null; entrata = null; try { c.close(); } catch (e) {} } svuota(); if (via === 'file') { creaFile(); sblocca(); }
}

/* ---------- campioni ---------- */
const SRF = 32000, campi = new Map(), tamponi = new Map(), files = new Map();
const freq = () => via === 'file' ? SRF : audio().sampleRate;
function svuota() { campi.clear(); tamponi.clear(); files.forEach(u => URL.revokeObjectURL(u)); files.clear(); }
const casuale = s => { let r = (s * 7919) % 2147483646 + 1; return () => (r = (r * 16807) % 2147483647) / 1073741824 - 1; };
/* corda pizzicata: un'onda che gira in un anello lungo un periodo e si smorza (Karplus-Strong), poi la cassa */
function corda(m, sr) {
  const f = M.hz(m), T = 3.1, N = Math.floor(sr * T), d = new Float32Array(N), w = 2 * Math.PI * f / sr, P = sr / f, b = .28 + Math.max(0, m - 55) * .003, dF = Math.atan2(b * Math.sin(w), 1 - b + b * Math.cos(w)) / w, mod = Math.hypot(1 - b + b * Math.cos(w), b * Math.sin(w));
  const L = Math.floor(P - dF - .35), fr = P - dF - L, et = Math.sin((1 - fr) * w / 2) / Math.sin((1 + fr) * w / 2), T60 = Math.max(2.1, 5.2 - (m - 40) * .07), g = Math.pow(10, -3 * P / (sr * T60)) / mod, an = new Float32Array(L), rn = casuale(m);
  /* il dito: rumore ammorbidito, pizzicato a un quinto della corda */
  let lp = 0, lq = 0; const am = Math.min(.62, .2 + f / 1500), ex = new Float32Array(L); for (let i = 0; i < L; i++) { lp += (rn() - lp) * am; lq += (lp - lq) * am; ex[i] = lq; } const q = Math.max(1, Math.round(L * .19)); let md = 0; for (let i = 0; i < L; i++) { an[i] = ex[i] - ex[(i - q + L) % L]; md += an[i]; } md /= L; for (let i = 0; i < L; i++) an[i] -= md;
  let p = 0, x1 = 0, a1 = 0, y1 = 0; for (let i = 0; i < N; i++) { const x = an[p]; d[i] = x; const s = g * ((1 - b) * x + b * x1); x1 = x; const y = et * s + a1 - et * y1; a1 = s; y1 = y; an[p] = y; if (++p === L) p = 0; }
  /* risonanze della cassa */
  const r = new Float32Array(N); for (const [fo, Q, v] of [[102, 9, .5], [205, 10, .38], [410, 8, .2]]) { const wo = 2 * Math.PI * fo / sr, al = Math.sin(wo) / (2 * Q), a0 = 1 + al, B0 = al / a0, A1 = -2 * Math.cos(wo) / a0, A2 = (1 - al) / a0; let u1 = 0, u2 = 0, v1 = 0, v2 = 0; for (let i = 0; i < N; i++) { const x = d[i], y = B0 * (x - u2) - A1 * v1 - A2 * v2; u2 = u1; u1 = x; v2 = v1; v1 = y; r[i] += y * v; } } for (let i = 0; i < N; i++) d[i] += r[i]; return finisci(d, sr, .002, .75);
}
/* pianoforte: armonici leggermente stirati, due corde per nota appena diverse fra loro, colpo del martelletto */
function piano(m, sr) {
  const f = M.hz(m), T = 3, N = Math.floor(sr * T), d = new Float32Array(N), B = 1.2e-4 * Math.pow(2, (m - 48) / 14), pend = .34 + Math.max(0, m - 50) * .016;
  for (let h = 1; h <= 16; h++) { const fh = f * h * Math.sqrt(1 + B * h * h); if (fh > sr / 2.2 || fh > 9500) break; const a = Math.exp(-(h - 1) * pend) * (h === 1 ? .9 : 1) * (h === 7 || h === 8 ? .45 : 1); if (a < .002) break;
    for (const [q, det, dec] of [[.62, 0, 1.1 + h * .42 + f / 420], [.38, .22 + h * .05, .42 + h * .12 + f / 1100]]) { const w = 2 * Math.PI * (fh + det) / sr, c = Math.cos(w), s = Math.sin(w), g = Math.exp(-dec / sr), F = Math.min(N, Math.ceil(9 / dec * sr)); let x = 0, y = a * q; for (let i = 0; i < F; i++) { d[i] += x; const nx = (x * c + y * s) * g; y = (y * c - x * s) * g; x = nx; } } }
  const rn = casuale(m + 3); let lp = 0; for (let i = 0; i < sr * .035; i++) { lp += (rn() - lp) * .22; d[i] += lp * .5 * Math.exp(-i / sr * 130); } return finisci(d, sr, .0025, .72);
}
/* basso: come un contrabbasso pizzicato, rotondo */
function basso(m, sr) { const f = M.hz(m), N = Math.floor(sr * 1.8), d = new Float32Array(N); for (let h = 1; h <= 6; h++) { const a = [1, .55, .3, .14, .07, .03][h - 1], w = 2 * Math.PI * f * h / sr, c = Math.cos(w), s = Math.sin(w), g = Math.exp(-(1.4 + h * 1.1) / sr); let x = 0, y = a; for (let i = 0; i < N; i++) { d[i] += x; const nx = (x * c + y * s) * g; y = (y * c - x * s) * g; x = nx; } } return finisci(d, sr, .006, .8); }
/* basso elettrico: tanti armonici, perché l'altoparlante di un telefono non fa sentire il Mi grave */
function elettrico(m, sr) { const f = M.hz(m), N = Math.floor(sr * 3), d = new Float32Array(N), rn = casuale(m + 7); for (let h = 1; h <= 28 && f * h < 3200; h++) { const a = Math.abs(Math.sin(Math.PI * h * .17)) / Math.pow(h, .92) * (h === 1 ? .75 : 1), w = 2 * Math.PI * f * h * Math.sqrt(1 + 6e-5 * h * h) / sr, c = Math.cos(w), s = Math.sin(w), g = Math.exp(-(.55 + h * .2) / sr); let x = 0, y = a; for (let i = 0; i < N; i++) { d[i] += x; const nx = (x * c + y * s) * g; y = (y * c - x * s) * g; x = nx; } } let lp = 0; for (let i = 0; i < sr * .02; i++) { lp += (rn() - lp) * .15; d[i] += lp * .5 * (1 - i / (sr * .02)); } return finisci(d, sr, .004, .8); }
/* flauto dolce: quasi un suono puro, con un po' di soffio. Le note si scrivono un'ottava sotto il suono reale */
function flauto(m, sr) { const f = M.hz(m + 12), N = Math.floor(sr * 4), d = new Float32Array(N), rn = casuale(m + 11); let fa = 0, b1 = 0, b2 = 0; const w = 2 * Math.PI * f / sr, r = .985; for (let i = 0; i < N; i++) { const t = i / sr; fa += w * (1 + .0012 * Math.sin(2 * Math.PI * 4.6 * t) - .012 * Math.exp(-t * 45)); const x = rn() * (.05 + .25 * Math.exp(-t * 60)), y = x + 2 * r * Math.cos(w) * b1 - r * r * b2; b2 = b1; b1 = y; d[i] = Math.sin(fa) + .16 * Math.sin(2 * fa) + .1 * Math.sin(3 * fa) + .02 * Math.sin(4 * fa) + y * .02 + x * .12; } return finisci(d, sr, .035, .5); }
function puro(m, sr) { const w = 2 * Math.PI * M.hz(m) / sr, N = Math.floor(sr * 2.4), d = new Float32Array(N); for (let i = 0; i < N; i++) d[i] = Math.sin(w * i) * Math.exp(-.4 * i / sr); return finisci(d, sr, .03, .5); }
/* marimba: legno morbido, breve. È il suono dell'app quando risponde */
function marimba(m, sr) { const f = M.hz(m), N = Math.floor(sr * 1.1), d = new Float32Array(N), w = 2 * Math.PI * f / sr, k = 5 + f / 220; for (let i = 0; i < N; i++) { const t = i / sr; d[i] = Math.sin(w * i) * Math.exp(-t * k) + (f * 4 < sr / 2 ? .34 * Math.sin(w * 3.93 * i) * Math.exp(-t * k * 3.4) : 0) + (f * 9.2 < sr / 2 ? .1 * Math.sin(w * 9.2 * i) * Math.exp(-t * 60) : 0); } return finisci(d, sr, .002, .62); }
/* campanellino: per i festeggiamenti */
function campana(m, sr) { const f = M.hz(m), N = Math.floor(sr * 1.8), d = new Float32Array(N), w = 2 * Math.PI * f / sr; for (let i = 0; i < N; i++) { const t = i / sr; d[i] = Math.sin(w * i) * Math.exp(-t * 3.2) + (f * 2.76 < sr / 2 ? .4 * Math.sin(w * 2.76 * i) * Math.exp(-t * 6) : 0) + (f * 5.4 < sr / 2 ? .15 * Math.sin(w * 5.4 * i) * Math.exp(-t * 12) : 0); } return finisci(d, sr, .003, .4); }
/* voce guida per il canto: vocale morbida, tenuta */
function voce(m, sr) { const f = M.hz(m), N = Math.floor(sr * 4.5), d = new Float32Array(N), am = []; for (let h = 1; h <= 16 && f * h < 5000; h++) { const x = f * h; am.push((Math.exp(-(((x - 650) / 260) ** 2)) + .7 * Math.exp(-(((x - 1080) / 300) ** 2)) + .22 * Math.exp(-(((x - 2700) / 500) ** 2)) + .3 / h) / Math.sqrt(h)); } let fa = 0; for (let i = 0; i < N; i++) { const t = i / sr; fa += 2 * Math.PI * f * (1 + .004 * Math.sin(2 * Math.PI * 5 * t) * Math.min(1, t)) / sr; let s = 0; for (let h = 0; h < am.length; h++) s += am[h] * Math.sin(fa * (h + 1)); d[i] = s; } return finisci(d, sr, .07, .5); }
function finisci(d, sr, att, liv) { const N = d.length; let mx = 1e-9; for (let i = 0; i < N; i++) { const t = i / sr, r = (N - i) / sr; if (t < att) d[i] *= t / att; if (r < .25) d[i] *= r / .25; const a = Math.abs(d[i]); if (a > mx) mx = a; } const g = liv / mx; for (let i = 0; i < N; i++) d[i] *= g; return d; }
function colpo(k, sr) {
  const n = { clicF: .06, clicD: .05, legno: .14, cassa: .36, rullante: .22, piatto: .07 }[k], N = Math.floor(sr * n), d = new Float32Array(N), rn = casuale(k.length * 31); let fa = 0, hp = 0, pr = 0;
  for (let i = 0; i < N; i++) { const t = i / sr; let s = 0;
    if (k === 'clicF' || k === 'clicD') { fa += 2 * Math.PI * (k === 'clicF' ? 1720 : 1180) / sr; s = (Math.sin(fa) + .35 * Math.sin(fa * 2.76)) * Math.exp(-t * 95) * (k === 'clicF' ? .78 : .5); }
    else if (k === 'legno') { fa += 2 * Math.PI * (300 + 260 * Math.exp(-t * 34)) / sr; s = (Math.sin(fa) + .25 * Math.sin(fa * 2.4)) * Math.exp(-t * 34) * .95; }
    else { const x = rn(); hp = (k === 'piatto' ? .32 : .8) * (hp + x - pr); pr = x;
      if (k === 'cassa') { fa += 2 * Math.PI * (48 + 130 * Math.exp(-t * 36)) / sr; s = Math.sin(fa) * Math.exp(-t * 9.5) + x * .3 * Math.exp(-t * 260); }
      else if (k === 'rullante') { fa += 2 * Math.PI * (175 + 70 * Math.exp(-t * 45)) / sr; s = Math.sin(fa) * .55 * Math.exp(-t * 26) + hp * .62 * Math.exp(-t * 21); }
      else s = hp * .75 * Math.exp(-t * 62); }
    d[i] = s * Math.min(1, i / (sr * .0008)) * Math.min(1, (N - i) / (sr * .006)); } return d;
}
const FABBRICA = { piano, chitarra: corda, ukulele: corda, puro, basso, elettrico, flauto, voce, marimba, campana }, timbro = s => s === 'basso' ? 'elettrico' : s || 'piano'; /* 'basso' nelle lezioni è il basso elettrico; quello rotondo resta alle basi */
/* chiave: 'piano:60', 'cassa', 'clicF'… */
function campione(k) { let d = campi.get(k); if (d) return d; if (campi.size > 70) { const v = campi.keys().next().value; campi.delete(v); tamponi.delete(v); } const [s, m] = k.split(':'); d = m === undefined ? colpo(s, freq()) : (FABBRICA[s] || piano)(+m, freq()); campi.set(k, d); return d; }
function tampone(k) { let b = tamponi.get(k); if (!b) { const d = campione(k); b = ctx.createBuffer(1, d.length, ctx.sampleRate); b.getChannelData(0).set(d); tamponi.set(k, b); } return b; }

/* ---------- eseguire una lista di eventi [tempo in secondi, chiave, volume, durata] ---------- */
/* somma tutto in un unico brano di campioni, con una leggera stanza: serve ai file e alle basi in ripetizione */
function mescola(ev, dur, anello) {
  const sr = freq(), N = Math.ceil(dur * sr), d = new Float32Array(N); for (const [t, k, v = 1, l] of ev) { const s = campione(k), o = Math.round(t * sr), fine = l ? Math.min(s.length, Math.floor((l + .09) * sr)) : s.length, r = Math.floor(.09 * sr); for (let i = 0; i < fine; i++) { let p = o + i; if (p >= N) { if (!anello) break; p %= N; } if (p >= 0) d[p] += s[i] * v * (l && fine - i < r ? (fine - i) / r : 1); } }
  const e = new Float32Array(N); for (const [ms, g] of [[29.7, .74], [37.1, .72], [41.1, .7], [43.7, .68]]) { const L = Math.floor(ms / 1000 * sr), c = new Float32Array(L); let p = 0, lp = 0; for (let giro = anello ? 0 : 1; giro < 2; giro++) for (let i = 0; i < N; i++) { const y = c[p]; lp += (y - lp) * .55; c[p] = d[i] + lp * g; if (giro) e[i] += y; if (++p === L) p = 0; } }
  let mx = 0; for (let i = 0; i < N; i++) { d[i] = d[i] * .72 + e[i] * .035; const a = Math.abs(d[i]); if (a > mx) mx = a; } const g = mx > .96 ? .96 / mx : 1; if (g < 1) for (let i = 0; i < N; i++) d[i] *= g; return d;
}
const adesso = () => via === 'file' ? performance.now() / 1000 : audio().currentTime, tace = s => { mutoFino = Math.max(mutoFino, performance.now() + s * 1000); };
function suonaFile(d, sr, ripeti) { if (elFile.dataset.u) URL.revokeObjectURL(elFile.dataset.u); const u = wav(d, sr); elFile.dataset.u = u; elFile.dataset.k = 1; elFile.loop = !!ripeti; elFile.src = u; traccia = { d, sr }; avvia(elFile); }
/* solo: un effetto breve, che finisce anche se si passa alla schermata dopo */
function sorgente(k, t, v, l, solo) { const c = ctx, s = c.createBufferSource(), g = c.createGain(); s.buffer = tampone(k); s.connect(g).connect(uscita()); g.gain.setValueAtTime(v, t); s.start(t); if (l) { g.gain.setValueAtTime(v, t + l); g.gain.linearRampToValueAtTime(0, t + l + .09); s.stop(t + l + .1); } if (solo) return; vivi.push(s); s.onended = () => { vivi = vivi.filter(x => x !== s); }; }
/* suona gli eventi; inizio(T0) riceve l'istante zero sull'orologio di ora() */
function programma(ev, dur, inizio, attesa = .12) {
  pronto(); tace(dur + attesa + .3);
  if (via === 'file') { suonaFile(mescola(ev.map(e => [e[0] + attesa, ...e.slice(1)]), dur + attesa + .4), SRF); const mio = elFile.dataset.u; let fatto = false; const via2 = () => { if (fatto || elFile.dataset.u !== mio) return; fatto = true; inizio(adesso() - elFile.currentTime + attesa); }; elFile.addEventListener('playing', via2, { once: true }); tempi.push(setTimeout(() => { if (!fatto && elFile.dataset.u === mio) { if (elFile.paused) fermo(); else via2(); } }, 900)); return; }
  const c = ctx; ev.forEach(e => tampone(e[1])); tempi.push(setTimeout(() => { if (ctx === c && c.state !== 'running') fermo(); }, 600));
  const T0 = c.currentTime + attesa; ev.forEach(([t, k, v = 1, l]) => sorgente(k, T0 + t, v, l)); inizio(T0);
}
/* l'audio non è partito: serve un tocco, e lo si dice */
function fermo() { zitto(); dispatchEvent(new Event('audio-fermo')); }
/* un colpo singolo, subito (tasti, tamburi, risposte) */
let turno = 0;
function subito(k, v = 1, l) {
  pronto(); tace((l || .3) + .25);
  if (via === 'file') { const kk = k + '|' + v.toFixed(2) + '|' + (l || ''); let u = files.get(kk); if (!u) { if (files.size > 80) { const z = files.keys().next().value; URL.revokeObjectURL(files.get(z)); files.delete(z); } u = wav(mescola([[0, k, v * 1.15, l]], (l ? l + .3 : campione(k).length / SRF)), SRF); files.set(kk, u); } const e = banda[turno = (turno + 1) % banda.length]; e.dataset.k = 1; e.src = u; avvia(e); return; }
  sorgente(k, ctx.currentTime, v, l);
}
const nota = (m, dur = 2.4, o = {}) => subito(timbro(o.strum) + ':' + m, o.vol ?? 1, dur);

/* ---------- suonare gli audio delle lezioni ---------- */
/* da oggetto audio a eventi. passo(i) a ogni voce, fine() al termine */
function eventi(a) {
  const seq = a.ritmo ? a.ritmo.map(f => [f[0] === 'r' ? null : 'x', M.durata(f)]) : a.seq, q = 60 / (a.bpm || 90), ev = [], inizi = [], tot = seq.reduce((s, v) => s + v[1], 0), st = timbro(a.strum); let t = 0;
  if (a.clic) { const [su, giu] = (a.tempo || '4/4').split('/').map(Number), u = giu === 8 ? .5 : 1, acc = giu === 8 ? 3 : su, bar = su * 4 / giu; for (let k = 0; k < (bar + tot) / u - .01; k++) ev.push([k * u * q, k % acc === 0 ? 'clicF' : 'clicD', k * u < bar ? 1 : .45]); t = bar * q; }
  for (const [n, b, vol, ten] of seq) { inizi.push(t); if (n === 'x') ev.push([t, 'legno', vol ?? 1]); else if (n !== null && n !== undefined) { const l = [].concat(n); l.forEach((x, i) => { if (TAMBURI.includes(x)) ev.push([t, x, vol ?? 1]); else ev.push([t + (a.pennata ? i * a.pennata : 0), st + ':' + (typeof x === 'number' ? x : M.midi(x)), (vol ?? a.vol ?? 1) * (l.length > 1 ? .62 : 1), Math.max(.18, ([].concat(ten ?? [])[i] ?? b) * q * .97)]); }); } t += b * q; }
  return { ev, inizi, dur: t };
}
function suona(a, passo, fine) {
  zitto(); sospeso = fine || null; const { ev, inizi, dur } = eventi(a);
  programma(ev, dur, T0 => { const giro = setInterval(() => { const o = adesso() - T0; let k = -1; for (let i = 0; i < inizi.length; i++) if (inizi[i] <= o + .01) k = i; if (o >= dur) { clearInterval(giro); sospeso = null; passo && passo(-1); fine && fine(); } else passo && passo(k); }, 40); tempi.push(giro); });
}
/* prepara i suoni del passo dopo, uno alla volta, mentre si legge */
let prep = 0;
function prepara(lista) { clearTimeout(prep); const q = [...new Set(lista.filter(a => a && (a.seq || a.ritmo)).flatMap(a => eventi(a).ev.map(e => e[1])))].filter(k => !campi.has(k)).slice(0, 24), giro = () => { const k = q.shift(); if (!k || (via !== 'file' && !ctx)) return; campione(k); prep = setTimeout(giro, 25); }; prep = setTimeout(giro, 400); }
function zitto() { vivi.forEach(s => { try { s.stop(); } catch (e) {} }); vivi = []; if (elFile && !elFile.paused) elFile.pause(); if (elFile) elFile.loop = false; mutoFino = 0; tempi.forEach(clearInterval); tempi = []; const f = sospeso; sospeso = null; if (f) f(); }
/* ---------- i suoni dell'app: risposte, tocchi, festeggiamenti ---------- */
/* eventi [secondi, chiave, volume, durata]. "legno" e tamburi non hanno altezza: servono dove una nota confonderebbe l'orecchio */
const SCALA = [72, 74, 76, 79, 81, 84, 86, 88, 91], su = (l, passo, st, v, da = 0) => l.map((m, i) => [da + i * passo, st + ':' + m, v, .5]);
const EFFETTI = {
  giusto: k => { const i = Math.min(6, Math.max(0, (k || 1) - 1)); return [[0, 'marimba:' + SCALA[i], .5, .4], [.09, 'marimba:' + SCALA[i + 2], .6, .7]]; },
  giustoN: () => [[0, 'legno', .3], [.1, 'legno', .55]],
  sbagliato: () => [[0, 'marimba:57', .5, .4], [.13, 'marimba:53', .5, .6]],
  sbagliatoN: () => [[0, 'cassa', .4]],
  fila: () => su([79, 84, 88, 91], .06, 'campana', .4),
  serie: k => { const g = k >= 10 ? 1 : 0; return [...su([72, 76, 79, 84, ...(g ? [88, 91] : [])], .07, 'marimba', .55), ...[60, 67, 72, 76].map(m => [g ? .44 : .3, 'piano:' + m, .34, 1.1]), ...su([84, 88, 91, 96], .06, 'campana', .3, g ? .46 : .32)]; },
  serieN: () => [[0, 'rullante', .18], [.08, 'rullante', .22], [.16, 'rullante', .28], [.24, 'rullante', .34], [.34, 'cassa', .5], [.34, 'piatto', .34]],
  tocco: () => [[0, 'marimba:76', .16, .2]],
  apri: () => [...su([60, 67, 72], .1, 'marimba', .5), [.32, 'marimba:76', .5, .8], [.32, 'campana:84', .22, 1.2]],
  fine: () => [...su([67, 72, 76], .11, 'marimba', .6), ...[60, 67, 72, 76, 79].map(m => [.36, 'piano:' + m, .36, 1.5]), [.36, 'marimba:79', .5, .9], [.5, 'campana:91', .22, 1.2]],
  perfetta: () => [...su([67, 72, 76, 79, 84], .09, 'marimba', .6), ...[60, 67, 72, 76].map(m => [.48, 'piano:' + m, .4, 1.8]), ...su([84, 88, 91, 96], .07, 'campana', .3, .5)],
  vittoria: () => [[0, 'cassa', .5], [.12, 'rullante', .22], [.2, 'rullante', .28], [.28, 'rullante', .34], ...su([67, 67, 72], .14, 'marimba', .6, .05), ...[53, 60, 65, 69].map(m => [.5, 'piano:' + m, .4, .5]), ...[55, 62, 67, 71].map(m => [.85, 'piano:' + m, .4, .5]), ...[48, 60, 67, 72, 76].map(m => [1.2, 'piano:' + m, .4, 1.8]), [1.2, 'cassa', .5], [1.2, 'piatto', .4], ...su([84, 88, 91, 96], .08, 'campana', .3, 1.22)],
  medaglia: () => su([76, 81, 88], .08, 'campana', .38),
  peccato: () => [[0, 'marimba:64', .5, .5], [.2, 'marimba:62', .5, .5], [.4, 'marimba:60', .5, .9]]
};
/* non ferma quello che sta già suonando; in modo "file" usa gli elementi già sbloccati dei suoni brevi */
function effetto(nome, k) {
  if (!EFFETTI[nome]) return; const ev = EFFETTI[nome](k), dur = Math.max(...ev.map(e => e[0] + (e[3] || .3))) + .25; pronto(); tace(dur);
  if (via === 'file') { const kk = nome + '|' + (k || ''); let u = files.get(kk); if (!u) { u = wav(mescola(ev, dur), SRF); files.set(kk, u); } const e = banda[turno = (turno + 1) % banda.length]; e.dataset.k = 1; e.src = u; avvia(e); return; }
  const t = ctx.currentTime + .01; ev.forEach(e => sorgente(e[1], t + e[0], e[2], e[3], dur < 1.3));
}
/* i suoni delle risposte si calcolano prima, così arrivano subito */
function preparaEffetti() { const q = [...new Set(['giusto', 'sbagliato', 'tocco'].flatMap(n => [1, 2, 3].flatMap(k => EFFETTI[n](k).map(e => e[1]))))], giro = () => { const k = q.shift(); if (!k) return; if (via === 'file' || ctx) campione(k); setTimeout(giro, 40); }; setTimeout(giro, 700); }

/* ---------- basi in ripetizione ---------- */
/* eventi di un giro intero lungo dur; volta(secondi dall'inizio del giro) mentre suona */
const base = {
  on: false, r: 0,
  vai(ev, dur, volta, attesa = 0, intro = []) {
    this.ferma(); pronto(); const d = mescola(ev, dur, true); this.on = true;
    if (via === 'file') { suonaFile(d, SRF, true); const g = () => { if (!base.on) return; base.r = requestAnimationFrame(g); volta(elFile.currentTime % dur); }; g(); return; }
    const c = ctx, b = c.createBuffer(1, d.length, c.sampleRate), s = c.createBufferSource(), v = c.createGain(); b.getChannelData(0).set(d); s.buffer = b; s.loop = true; v.gain.value = 1.15; s.connect(v).connect(uscita()); const T0 = c.currentTime + .15 + attesa; intro.forEach(([t, k, w]) => sorgente(k, c.currentTime + .15 + t, w)); s.start(T0); this.s = s; const g = () => { if (!base.on) return; base.r = requestAnimationFrame(g); const o = ctx.currentTime - T0; volta(o < 0 ? o : o % dur); }; g();
  },
  ferma() { if (!this.on) return; this.on = false; cancelAnimationFrame(this.r); if (this.s) { try { this.s.stop(); } catch (e) {} this.s = null; } if (via === 'file' && elFile) { elFile.pause(); elFile.loop = false; } }
};

/* ---------- metronomo ---------- */
const metro = {
  on: false, _bpm: 60, bar: 4, volta: null, coda: [], batt: 0, pross: 0, tm: 0,
  get bpm() { return this._bpm; }, set bpm(v) { if (v === this._bpm) return; this._bpm = v; if (this.on && via === 'file') { clearTimeout(this.tm); this.tm = setTimeout(() => { if (this.on) this.file(this.batt); }, 180); } },
  vai(bpm, bar, volta) { this.ferma(); pronto(); this._bpm = bpm; Object.assign(this, { on: true, bar, volta, coda: [], batt: 0 }); if (via === 'file') return this.file(0); this.pross = ctx.currentTime + .15; this.giro(); this.guarda(); },
  /* in modo file: due minuti già pronti, ripetuti */
  file(da) { const q = 60 / this._bpm, n = Math.ceil(110 / q / this.bar) * Math.min(this.bar, 1e3) || Math.ceil(110 / q), tot = this.bar > 1e3 ? Math.ceil(110 / q) : n, sr = SRF / 2, d = new Float32Array(Math.ceil(tot * q * sr)), F = campione('clicF'), D = campione('clicD'), sf = da % (this.bar > 1e3 ? 1 : this.bar); for (let k = 0; k < tot; k++) { const s = (k + sf) % this.bar === 0 ? F : D, o = Math.round(k * q * sr); for (let i = 0; i < s.length / 2 && o + i < d.length; i++) d[o + i] += s[i * 2] * .9; } suonaFile(d, sr, true); let u = -1; const io = elFile.dataset.u, g = () => { if (!metro.on || elFile.dataset.u !== io) return; requestAnimationFrame(g); const k = Math.floor(elFile.currentTime / q + .02); if (k !== u && !elFile.paused) { u = k; metro.batt = da + k; if (metro.volta) metro.volta(da + k); } }; g(); },
  giro() { if (!metro.on || via === 'file') return; while (metro.pross < ctx.currentTime + .2) { sorgente(metro.batt % metro.bar === 0 ? 'clicF' : 'clicD', metro.pross, 1); metro.coda.push([metro.pross, metro.batt]); metro.batt++; metro.pross += 60 / metro._bpm; } metro.tm = setTimeout(metro.giro, 45); },
  guarda() { if (!metro.on || via === 'file') return; requestAnimationFrame(metro.guarda); let b = -1; while (metro.coda.length && metro.coda[0][0] <= ctx.currentTime) b = metro.coda.shift()[1]; if (b >= 0 && metro.volta) metro.volta(b); },
  ferma() { const era = this.on; this.on = false; clearTimeout(this.tm); this.volta = null; if (era && via === 'file' && elFile) { elFile.pause(); elFile.loop = false; } }
};

/* ---------- riconoscimento della nota (metodo McLeod, autocorrelazione normalizzata) ---------- */
/*DSP-INIZIO*/
/* due passate: ricerca a metà campionamento (quattro volte più leggera), poi precisione a campionamento pieno */
function altezza(x, sr, [basso, alto] = [68, 1100]) {
  const N = x.length, n = N >> 1, s2 = sr / 2, maxL = Math.floor(s2 / basso), minL = Math.floor(s2 / alto), W = n - maxL; let mean = 0, e = 0;
  for (let i = 0; i < N; i++) mean += x[i]; mean /= N; const z = new Float32Array(N), y = new Float32Array(n); for (let i = 0; i < N; i++) { z[i] = x[i] - mean; e += z[i] * z[i]; } for (let i = 0; i < n; i++) y[i] = (z[2 * i] + z[2 * i + 1]) / 2;
  const rms = Math.sqrt(e / N); if (rms < .0012) return { rms, f: 0, c: 0 };
  const d = new Float32Array(maxL + 1); let a = 0; for (let i = 0; i < W; i++) a += y[i] * y[i]; let b = a;
  for (let t = 0; t <= maxL; t++) { let s = 0; for (let i = 0; i < W; i++) s += y[i] * y[i + t]; d[t] = 2 * s / (a + b + 1e-12); if (t < maxL) b += y[W + t] * y[W + t] - y[t] * y[t]; }
  let t = 1; while (t < maxL && d[t] > 0) t++;
  const pk = []; let best = 0; const vero = m => { const l = d[m - 1], r = d[m + 1], q = l - 2 * d[m] + r; return q ? d[m] - (l - r) * (l - r) / (8 * q) : d[m]; };
  while (t < maxL) { while (t < maxL && d[t] <= 0) t++; let m = t; while (t < maxL && d[t] > 0) { if (d[t] > d[m]) m = t; t++; } if (m >= minL && m < maxL && d[m] > d[m - 1] && d[m] >= d[m + 1]) { const v = vero(m); pk.push([m, v]); best = Math.max(best, v); } }
  const k = pk.find(m => m[1] >= best * .93); if (!k || best < .8) return { rms, f: 0, c: best };
  /* precisione: stessa misura a campionamento pieno, solo intorno al periodo trovato */
  const c0 = 2 * k[0], WW = N - 2 * maxL - 4, D = l => { let s = 0, u = 0, v = 0; for (let i = 0; i < WW; i++) { const p = z[i], q = z[i + l]; s += p * q; u += p * p; v += q * q; } return 2 * s / (u + v + 1e-12); };
  let g = c0, dg = -2; for (let l = Math.max(2, c0 - 2); l <= c0 + 2; l++) { const v = D(l); if (v > dg) { dg = v; g = l; } }
  const l = D(g - 1), r = D(g + 1), p = g + (l - r) / (2 * (l - 2 * dg + r) || 1); return { rms, f: sr / p, c: dg };
}
/*DSP-FINE*/
const mic = {
  on: false, cb: null, st: null, an: null, b: null, last: 0, giro: 0,
  /* se nel frattempo si è cambiato passo o ripremuto il pulsante, il flusso appena aperto si chiude subito */
  /* campo: la nota più grave e la più acuta da cercare, in hertz */
  async start(cb, campo) {
    audio(); this.stop(); const mio = this.giro; this.campo = campo || (M.strumento === 'basso' ? [37, 520] : [68, 1100]);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw { name: 'NotAllowedError' };
    sessione('play-and-record'); if (elMuto) elMuto.pause();
    const st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    if (mio !== this.giro) { st.getTracks().forEach(t => t.stop()); throw { name: 'Superato' }; }
    this.st = st; const c = audio(); this.src = c.createMediaStreamSource(st); this.an = c.createAnalyser(); this.an.fftSize = 4096; this.src.connect(this.an); this.b = new Float32Array(4096);
    this.on = true; this.cb = cb; giroMic();
  },
  /* gli ultimi n campioni sentiti (per riconoscere gli accordi) */
  ultimi(n) { if (!this.src) return null; if (!this.an2) { this.an2 = ctx.createAnalyser(); this.an2.fftSize = n; this.src.connect(this.an2); } const b = new Float32Array(n); this.an2.getFloatTimeDomainData(b); return b; }, get sr() { return ctx.sampleRate; },
  stop() { this.giro++; this.an2 = null; this.on = false; this.cb = null; if (this.st) this.st.getTracks().forEach(t => t.stop()); if (this.src) this.src.disconnect(); this.st = this.src = null; }
};
/* mentre l'app suona non ascolta se stessa, a meno che non lo si chieda (sempre = canto sopra una guida in cuffia) */
function giroMic() { if (!mic.on) return; requestAnimationFrame(giroMic); const t = performance.now(); if (t - mic.last < 42) return; mic.last = t; if (t < mutoFino && !mic.sempre) return; mic.an.getFloatTimeDomainData(mic.b); if (mic.cb) mic.cb(altezza(mic.b, ctx.sampleRate, mic.campo), t); }
const erroreMic = e => e && e.name === 'Superato' ? 'Tippe noch einmal auf den Mikrofonknopf.' : e && e.name === 'NotFoundError' ? 'Ich finde auf diesem Gerät kein Mikrofon. Du kannst ohne weitermachen.'
  : 'Das Mikrofon ist nicht an. Wenn du es gerade erlaubt hast, tippe noch einmal auf den Knopf. Wenn keine Anfrage erscheint, prüfe die Berechtigungen des Browsers oder öffne die Seite in Safari oder Chrome. Du kannst auch ohne weitermachen.';
const livello = r => Math.min(100, Math.max(0, (20 * Math.log10(r + 1e-6) + 60) * 2)) + '%';

window.Suono = {
  IOS, MODI, TAMBURI, audio, cambiaVia, consigliata, get via() { return via; }, set via(v) { via = MODI.includes(v) ? v : 'diretto'; if (via === 'file' && !elFile) creaFile(); },
  stato: () => ({ via, stato: ctx ? ctx.state : 'spento', hz: ctx ? ctx.sampleRate : 0, t: ctx ? +ctx.currentTime.toFixed(2) : 0, sessione: navigator.audioSession ? navigator.audioSession.type : 'assente', file: elFile ? (elFile.error ? 'errore ' + elFile.error.code : elFile.paused ? 'fermo' : 'suona') + ' ' + elFile.currentTime.toFixed(2) : 'no', muto: elMuto ? (elMuto.paused ? 'fermo' : 'attivo') : 'no' }),
  /* quanto forte sta suonando l'app adesso, 0-1 */
  misura() { if (via === 'file') return () => { if (!traccia || !elFile || elFile.paused) return 0; const o = Math.floor(elFile.currentTime * traccia.sr); let m = 0; for (let i = o; i < o + 400 && i < traccia.d.length; i++) m = Math.max(m, Math.abs(traccia.d[i])); return m; }; audio(); const a = ctx.createAnalyser(); a.fftSize = 512; uscita().connect(a); const b = new Float32Array(512); return () => { a.getFloatTimeDomainData(b); let m = 0; for (const x of b) m = Math.max(m, Math.abs(x)); return m; }; },
  prepara, eventi, programma, mescola, campione, nota, suona, zitto, effetto, preparaEffetti, base, metro, mic, altezza, erroreMic, livello,
  legno: v => subito('legno', v), tamburo: (k, v) => subito(k, v),
  /* un file audio con gli eventi dati */
  fileWav: (ev, dur) => { audio(); return wavBlob(mescola(ev, dur), freq()); },
  ora: adesso, ritardo: () => via === 'file' ? .06 : ctx ? (ctx.outputLatency || ctx.baseLatency || 0) : 0
};
})();
