/* Udito: riconoscere un accordo intero da un pezzo di suono (sperimentale).
   Metodo: spettro -> scala di altezze (3 gradini per semitono) -> scomposizione in note con i loro armonici (minimi quadrati non negativi)
   -> le dodici classi di note confrontate con i modelli di accordo.
   Provato su campioni di chitarre vere (corde di nylon e di metallo) mescolati al computer, con rumore e bassi tagliati come in un telefono:
   nota di partenza giusta 99 volte su 100, tipo (maggiore, minore, settima) da 89 a 99. Un dito sbagliato invece passa spesso inosservato:
   per quello serve il controllo corda per corda. */
(function (G) {
'use strict';
const P = { cp: .4, th: .03, p7: -.01, mn: .1, dec: .72, wh: .5, bs: .04 };
const N = 16384, P0 = 38, NP = 64, GR = 3, NB = NP * GR, T0 = 40, NT = 37; /* 37 note, da Mi2 a Mi5 */
let cos = null, sin = null, fin = null, D = null, DD = null;
function prepara() {
  cos = new Float64Array(N / 2); sin = new Float64Array(N / 2); fin = new Float64Array(N); for (let i = 0; i < N / 2; i++) { cos[i] = Math.cos(2 * Math.PI * i / N); sin[i] = Math.sin(2 * Math.PI * i / N); } for (let i = 0; i < N; i++) fin[i] = .5 - .5 * Math.cos(2 * Math.PI * i / N);
  D = []; for (let t = 0; t < NT; t++) { const d = new Float64Array(NB); for (let h = 1; h <= 14; h++) { const b = (T0 + t + 12 * Math.log2(h) - P0) * GR; const w = Math.pow(P.dec, h - 1); for (let k = Math.max(0, Math.floor(b) - 1); k <= Math.min(NB - 1, Math.ceil(b) + 1); k++) { const v = w * Math.max(0, 1 - Math.abs(k - b) / 1.6); if (v > d[k]) d[k] = v; } } let q = 0; for (const v of d) q += v * v; q = Math.sqrt(q); for (let k = 0; k < NB; k++) d[k] /= q; D.push(d); }
  DD = D.map(a => D.map(b => { let s = 0; for (let k = 0; k < NB; k++) s += a[k] * b[k]; return s; }));
}
function fft(re, im) { for (let i = 1, j = 0; i < N; i++) { let b = N >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } } for (let l = 2; l <= N; l <<= 1) { const h = l >> 1, s = N / l; for (let i = 0; i < N; i += l) for (let j = 0; j < h; j++) { const c = cos[j * s], q = -sin[j * s], a = i + j, b = a + h, xr = re[b] * c - im[b] * q, xi = re[b] * q + im[b] * c; re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi; } } }
/* attività delle 37 note */
function note(x, sr) {
  if (!cos) prepara(); const re = new Float64Array(N), im = new Float64Array(N); const n = Math.min(N, x.length); for (let i = 0; i < n; i++) re[i] = x[i] * fin[n === N ? i : Math.floor(i * N / n)]; fft(re, im);
  const mag = f => { const b = f * N / sr, i = Math.floor(b), q = b - i, m = k => Math.hypot(re[k], im[k]); return m(i) * (1 - q) + m(i + 1) * q; }, y = new Float64Array(NB), pr = new Float64Array(NB);
  for (let k = 0; k < NB; k++) { const p = P0 + k / GR; let m = 0; for (let s = -.5; s <= .5; s += .125) m = Math.max(m, mag(440 * Math.pow(2, (p + s / GR - 69) / 12))); pr[k] = m; }
  /* sbiancamento: toglie la media locale e divide per la variabilità, così le note gravi e forti non coprono le altre */
  const W = 9 * GR; for (let k = 0; k < NB; k++) { let s = 0, q = 0, n = 0; for (let j = Math.max(0, k - W); j <= Math.min(NB - 1, k + W); j++) { s += pr[j]; q += pr[j] * pr[j]; n++; } const mu = s / n, sd = Math.sqrt(Math.max(0, q / n - mu * mu)); y[k] = pr[k] > mu ? (pr[k] - mu) / Math.pow(sd + 1e-9, P.wh) : 0; }
  const b = D.map(d => { let s = 0; for (let k = 0; k < NB; k++) s += d[k] * y[k]; return s; }), a = new Float64Array(NT).fill(1); for (let g = 0; g < 60; g++) for (let i = 0; i < NT; i++) { let s = 1e-9; const r = DD[i]; for (let j = 0; j < NT; j++) s += r[j] * a[j]; a[i] *= b[i] / s; } return a;
}
const TIPI = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10] };
/* { r radice 0-11, q tipo, s punteggio, alt: [altri…], note } */
function accordo(x, sr) {
  const a = note(x, sr), c = new Float64Array(12); let mx = 0; for (const v of a) mx = Math.max(mx, v); let bas = -1; for (let i = 0; i < NT; i++) { const v = a[i] / mx; if (v < P.th) continue; c[(T0 + i) % 12] += Math.pow(v, P.cp); if (bas < 0 && v > .25) bas = (T0 + i) % 12; }
  let q = 0; for (const v of c) q += v * v; q = Math.sqrt(q) || 1; const l = []; for (let r = 0; r < 12; r++) for (const t in TIPI) { const T = TIPI[t]; let s = 0, mn = 9; for (const k of T) { const v = c[(r + k) % 12] / q; s += v; mn = Math.min(mn, v); } s = s / Math.sqrt(T.length) + P.mn * mn + (bas === r ? P.bs : 0) - (t === '7' ? P.p7 : 0); l.push({ r, q: t, s }); }
  l.sort((u, v) => v.s - u.s); const cl = [...c].map(v => v / q); return { ...l[0], d: l[0].s - l[1].s, alt: l.slice(1, 4), classi: cl, tutti: l, ok: l[0].s > .84 && cl.filter(v => v > .22).length >= 3 };
}
/* fra pochi accordi possibili, quale somiglia di più */
const fra = (r, l) => l.map((k, i) => ({ i, s: (r.tutti.find(t => t.r === k.r && t.q === k.q) || { s: 0 }).s })).sort((a, b) => b.s - a.s);
/* punteggio di un accordo {r, q}; con famiglia = true Sol e Sol7 valgono uguale */
const punti = (r, k, famiglia) => { const f = q => (r.tutti.find(t => t.r === k.r && t.q === q) || { s: 0 }).s; return famiglia && k.q !== 'm' ? Math.max(f(''), f('7')) : f(k.q); };
/* dice che accordo sente: fa la media delle ultime tre letture (circa un terzo di secondo). dubbio = potrebbe avere o non avere la settima */
function segui(prendi, sr, cb, o = {}) {
  let u = [], pr = 0, ult = '', prima = ''; const OK = o.ok ?? .8;
  return (rms, t) => { if (t - pr < 100) return; pr = t; if (rms < (o.min ?? .007)) { u = []; if (rms < .003) ult = ''; return; } const x = prendi(); if (!x) return; u.push(accordo(x, sr)); if (u.length > 3) u.shift(); if (u.length < 3) return;
    const m = u[0].tutti.map(k => ({ r: k.r, q: k.q, s: u.reduce((s, z) => s + punti(z, k), 0) / 3 })).sort((a, b) => b.s - a.s), a = m[0], b = m.find(k => k.r !== a.r || (k.q === 'm') !== (a.q === 'm')), g = a.q === 'm' ? null : m.find(k => k.r === a.r && k.q === (a.q ? '' : '7')), classi = Math.max(...u.map(z => z.classi.filter(v => v > .22).length)), k = a.r + (a.q === 'm' ? 'm' : '');
    if (a.s < OK || a.s - b.s < (o.d ?? .05) || classi < 3) { prima = ''; return; } if (k !== prima) { prima = k; return; } if (k === ult) return; ult = k; cb({ ...a, dubbio: !!g && a.s - g.s < .06, alt: m.filter(z => z.r !== a.r).slice(0, 2) }, t); };
}
/* aspetta un accordo preciso: lo accetta quando somiglia più di quello di prima (o, all'inizio, più di tutti gli altri) */
function attesa(prendi, sr, cb, o = {}) {
  let da = null, a = null, volte = 0, pr = 0; const M0 = o.m ?? .08, V = o.v ?? 3, PASSO = o.passo ?? 90;
  const f = (rms, t) => { if (!a || t - pr < PASSO || rms < .006) return; pr = t; const x = prendi(); if (!x) return; const r = accordo(x, sr), sa = punti(r, a, true), sd = da ? punti(r, da, true) : Math.max(...r.tutti.filter(k => k.r !== a.r || (k.q === 'm') !== (a.q === 'm')).map(k => k.s)); if (sa > .62 && sa - sd > (da ? M0 : 0)) volte++; else volte = 0; if (volte >= V) { volte = 0; cb(); } };
  f.setta = (d, n) => { da = d; a = n; volte = 0; }; return f;
}
/* aspetta una nota singola (r viene dal microfono: {f, rms}); una nota ripetuta va staccata per valere di nuovo */
function attesaNota(cb, o = {}) {
  let g = null, prec = null, st = [], armato = true, low = 1, acc = 0; const su = o.su || 0;
  const f = (r, t) => { if (g === null) return; if (r.rms < low) low = r.rms; if (!armato && t - acc > 120 && r.rms > low * 1.5 && r.rms > .003) { armato = true; st = []; } if (!r.f) return; const m = Math.round(69 + 12 * Math.log2(r.f / 440) - su); st.push(m); if (st.length > 6) st.shift(); if (st.length >= 3 && st.slice(-3).every(z => z === g || o.ottava && z === g - 12 || o.classe && (z - g) % 12 === 0) && (armato || g !== prec)) { low = r.rms; acc = t; cb(); } else if (st.length >= 6 && st.every(z => z === m) && m !== g && m !== prec && o.sbaglia) o.sbaglia(m, g); };
  f.setta = (n, era) => { prec = era === undefined ? g : era; g = n; st = []; armato = false; }; return f;
}
/* conta i passaggi fra due accordi: guarda di continuo quale dei due somiglia di più e aspetta due conferme */
function contacambi(prendi, sr, coppia, cb, o = {}) {
  let ult = -1, can = -1, volte = 0, pr = 0, n = 0; const M0 = o.m ?? .06, V = o.v ?? 2, PASSO = o.passo ?? 90;
  return (rms, t) => { if (t - pr < PASSO || rms < .006) return; pr = t; const x = prendi(); if (!x) return; const r = accordo(x, sr), f = fra(r, coppia); if (f[0].s < .6 || f[0].s - f[1].s < M0) { return; } if (f[0].i === ult) { can = -1; return; } if (f[0].i === can) volte++; else { can = f[0].i; volte = 1; } if (volte >= V) { if (ult >= 0) n++; ult = can; can = -1; cb(n, ult); } };
}
G.Udito = { N, P, contacambi, segui, attesa, attesaNota, punti, fra, note, accordo, rifai: () => { cos = null; } };
})(typeof window !== 'undefined' ? window : globalThis);
