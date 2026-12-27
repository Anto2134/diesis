/* Disegni: pentagramma, tastiera, manico, accordi, tablatura, illustrazioni. Tutto SVG, generato dai dati. */
(function () {
'use strict';
const M = window.Musica, G = window.SEGNI;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const T = (x, y, t, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.a || 'middle'}" font-size="${o.z || 16}" font-weight="${o.w || 600}"${o.c ? ` style="fill:${o.c}"` : ''}>${esc(t)}</text>`;
const L = (a, b, c, d, s = 'currentColor', w = 2, x = '') => `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" ${x}/>`;
const segno = (k, x, y, c = 'currentColor', z = 1) => `<path d="${G[k][0]}" transform="translate(${x} ${y})${z !== 1 ? ` scale(${z})` : ''}" fill="${c}"/>`;
const svg = (w, h, s, l, x = '') => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(l)}" ${x}>${s}</svg>`;

/* ---------- pentagramma ---------- */
/* y di una nota: la riga più alta è a y0; in chiave di sol è Fa5 (grado 38), in chiave di fa La3 (grado 26) */
const ALTO = { sol: 38, fa: 26 }, yNota = (n, ch, y0) => y0 + (ALTO[ch] - M.grado(n)) * 5;
const ARMD = { sol: ['F5', 'C5', 'G5', 'D5', 'A4', 'E5', 'B4'], fa: ['F3', 'C3', 'G3', 'D3', 'A2', 'E3', 'B2'] }, ARMB = { sol: ['B4', 'E5', 'A4', 'D5', 'G4', 'C5', 'F4'], fa: ['B2', 'E3', 'A2', 'D3', 'G2', 'C3', 'F2'] };
function pentagramma(f) {
  const ch = f.chiave || 'sol', note = (f.note || []).map(v => typeof v === 'string' ? { n: [v], d: null } : v.length === 1 ? { r: v[0].replace(/^r/, ''), d: v[0].replace(/^r/, '') } : { n: [].concat(v[0]), d: v[1] });
  note.forEach((v, i) => { v.alt = (v.n || []).some(n => M.leggi(n).a); if (f.nascoste && f.nascoste(v)) { v.n = null; v.r = null; v.vuota = true; } });
  const gr = note.flatMap(v => (v.n || []).map(M.grado)), su = Math.max(0, ...gr.map(g => g - ALTO[ch] - 1)) * 5, giu = Math.max(0, ...gr.map(g => ALTO[ch] - 9 - g)) * 5;
  const stelo = note.some(v => v.d && v.d !== 'w'), y0 = Math.max(24, su + (stelo ? 30 : 16)), H = y0 + 40 + Math.max(24, giu + 16, stelo ? 30 : 0) + (f.nomi ? 24 : 0);
  let x = 12, s = ''; s += segno(ch, x, ch === 'sol' ? y0 + 30 : y0 + 10); x += 34;
  const ar = f.tono || 0; if (ar) { const l = (ar > 0 ? ARMD : ARMB)[ch].slice(0, Math.abs(ar)); l.forEach((n, i) => { s += segno(ar > 0 ? 'd' : 'b', x + i * 10, yNota(n, ch, y0)); }); x += l.length * 10 + 8; }
  const tp = f.tempo ? f.tempo.split('/') : null; if (tp) { tp.forEach((c, i) => [...c].forEach((k, j) => { s += segno('c' + k, x + j * 14, y0 + 10 + i * 20); })); x += 14 * Math.max(...tp.map(c => c.length)) + 12; }
  const bar = tp ? tp[0] * 4 / tp[1] : 0, passo = f.passo || (note.length > 8 ? 26 : note.length > 5 ? 32 : 40); x += 12;
  let tot = 0; const pos = [];
  note.forEach((v, i) => {
    const alt = v.alt || (f.bequadri || []).includes(i); if (alt) x += 9;
    v.x = x; pos.push(x); x += passo * (v.d ? Math.max(.85, Math.min(1.5, .75 + M.durata(v.d) * .22)) : 1);
    if (bar && v.d) { tot += M.durata(v.d); if (tot > bar - .01) { tot = 0; v.stanga = x - 4; x += 12; } }
  });
  const W = Math.max(f.larga || 0, x + 6), chiuse = {};
  let base = ''; for (let i = 0; i < 5; i++) base += L(4, y0 + i * 10, W - 4, y0 + i * 10, 'var(--rigo)', 1.3);
  if (f.righi) for (let i = 0; i < 5; i++) { s += T(W - 26, y0 + 40 - i * 10 + 4, i + 1, { z: 11, w: 700, c: 'var(--corso-t)' }); if (i < 4) s += T(W - 12, y0 + 35 - i * 10 + 4, i + 1, { z: 11, w: 500, c: 'var(--tenue)' }); }
  if (tp) base += L(W - 4, y0, W - 4, y0 + 40, 'var(--rigo)', 2);
  /* gruppi di crome da unire con la travatura */
  const cod = d => d === 'e' || d === 'e.' || d === 't' ? 1 : d === 's' ? 2 : 0; let bt = 0; const gruppi = []; let g = null; const comp = tp && tp[1] === '8', un = comp ? 1.5 : 1;
  note.forEach((v, i) => { const q = Math.floor(bt / un + 1e-6); if (v.n && cod(v.d)) { if (g && g.q === q) g.i.push(i); else { g = { q, i: [i] }; gruppi.push(g); } } else g = null; if (v.d) bt += M.durata(v.d); });
  gruppi.forEach(gp => { if (gp.i.length > 1) gp.i.forEach(i => { chiuse[i] = gp; }); });
  const su1 = v => { const m = v.n.map(M.grado), c = ALTO[ch] - 4; return Math.max(...m) + Math.min(...m) < 2 * c; };
  gruppi.forEach(gp => { if (gp.i.length > 1) { const c = ALTO[ch] - 4, md = gp.i.flatMap(i => note[i].n.map(M.grado)); gp.su = md.reduce((a, b) => a + b, 0) / md.length < c; const ys = gp.i.map(i => { const yy = note[i].n.map(n => yNota(n, ch, y0)); return gp.su ? Math.min(...yy) : Math.max(...yy); }); gp.y = gp.su ? Math.min(...ys) - 30 : Math.max(...ys) + 30; } });
  note.forEach((v, i) => {
    const c = (f.evid || []).includes(i) ? 'var(--corso-t)' : 'currentColor';
    if (v.vuota) { /* la suona l'altra mano: resta lo spazio */ }
    else if (v.r) { const k = v.r[0]; s += segno('r' + (k === 't' ? 'e' : k), v.x, k === 'w' ? y0 + 10 : y0 + 20, c); if (/\./.test(v.r)) s += `<circle cx="${v.x + 16}" cy="${y0 + 15}" r="1.9" fill="${c}"/>`; }
    else {
      const ys = v.n.map(n => yNota(n, ch, y0)), alto = Math.min(...ys), basso = Math.max(...ys), tk = v.d === 'w' ? 'tw' : v.d && v.d[0] === 'h' ? 'th' : 'tq', lt = G[tk][2];
      const ord = v.n.map((n, j) => [n, ys[j]]).sort((a, b) => b[1] - a[1]); let prec = null, spo = false;
      for (let y = y0 - 10; y >= alto - .1; y -= 10) base += L(v.x - 5, y, v.x + lt + 5, y, 'var(--rigo)', 1.3);
      for (let y = y0 + 50; y <= basso + .1; y += 10) base += L(v.x - 5, y, v.x + lt + 5, y, 'var(--rigo)', 1.3);
      ord.forEach(([n, y]) => { spo = prec !== null && prec - y === 5 && !spo; prec = y; s += segno(tk, v.x + (spo ? lt : 0), y, c); const a = M.leggi(n).a; if (a || (f.bequadri || []).includes(i)) s += segno(a === '#' ? 'd' : a === '##' ? 'dd' : a === 'b' ? 'b' : 'n', v.x - 13, y, c); if (v.d && /\./.test(v.d)) s += `<circle cx="${v.x + lt + 6}" cy="${y % 10 === y0 % 10 ? y - 5 : y}" r="1.9" fill="${c}"/>`; });
      if (v.d && v.d !== 'w') {
        const gp = chiuse[i], up = gp ? gp.su : su1(v), sx = up ? v.x + lt - .6 : v.x + .6, da = up ? basso : alto, aa = gp ? gp.y : (up ? alto - 34 : basso + 34); s += L(sx, da, sx, aa, c, 1.3); v.sx = sx; const cd = cod(v.d);
        if (!gp && cd) s += segno((cd === 2 ? 's' : 'f') + (up ? 'u' : 'g'), sx - .6, aa, c);
      }
    }
    if (v.stanga && !(i === note.length - 1)) base += L(v.stanga, y0, v.stanga, y0 + 40, 'var(--rigo)', 1.6);
    if (f.nomi && v.n) s += T(v.x + 6, H - 6, v.n.map(M.nome).join(' '), { z: v.n.length > 1 ? 10 : 13, w: 700, c });
  });
  gruppi.forEach(gp => { if (gp.i.length < 2) return; const a = note[gp.i[0]], b = note[gp.i.at(-1)], dy = gp.su ? 0 : -4; s += `<path d="M${a.sx - .6} ${gp.y + dy}H${b.sx + .6}v4H${a.sx - .6}z" fill="currentColor"/>`;
    gp.i.forEach((i, j) => { if (cod(note[i].d) === 2) { const n2 = note[gp.i[j + 1]], p2 = note[gp.i[j - 1]], y = gp.y + dy + (gp.su ? 6.5 : -6.5); if (n2 && cod(n2.d) === 2) s += `<path d="M${note[i].sx - .6} ${y}H${n2.sx + .6}v4H${note[i].sx - .6}z" fill="currentColor"/>`; else if (!(p2 && cod(p2.d) === 2)) s += `<path d="M${note[i].sx} ${y}h${p2 ? -8 : 8}v4h${p2 ? 8 : -8}z" fill="currentColor"/>`; } });
    if (gp.i.every(i => note[i].d === 't')) s += T((a.sx + b.sx) / 2, gp.su ? gp.y - 4 : gp.y + 13, '3', { z: 12, w: 700 }); });
  return svg(W.toFixed(0), H, base + s, 'Pentagrama', `style="max-width:${Math.min(620, W * 2.1).toFixed(0)}px" data-y0="${y0}"`);
}
/* due pentagrammi per il pianoforte: mano destra sopra (dal Do centrale in su), sinistra sotto */
const doppio = f => { const g = v => v.n ? Math.min(...v.n.map(M.midi)) : 99; return `<div class="doppio">${pentagramma({ ...f, chiave: 'sol', nascoste: v => g(v) < 60 })}${pentagramma({ ...f, chiave: 'fa', nascoste: v => !v.n || g(v) >= 60 })}</div>`; };
/* ---------- ritmo su una riga ---------- */
function ritmo(f) {
  const tp = (f.tempo || '4/4').split('/'), bar = tp[0] * 4 / tp[1], tot = f.figure.reduce((a, x) => a + M.durata(x), 0), min = Math.min(...f.figure.map(x => M.durata(x))), px = Math.max(38, Math.min(70, 17 / min)), y = 54; let x = 42, s = '', t = 0; const att = [], F = [], un = tp[1] === '8' ? 1.5 : 1;
  tp.forEach((c, i) => [...c].forEach((k, j) => { s += segno('c' + k, 8 + j * 13, y - 10 + i * 20); }));
  const cod = d => /^(e|e\.|t)$/.test(d) ? 1 : d === 's' ? 2 : 0; let g = null; const gr = [];
  f.figure.forEach((k, i) => { if (t && Math.abs(t / bar - Math.round(t / bar)) < .01) { s += L(x - 4, y - 18, x - 4, y + 18, 'var(--rigo)', 2); x += 12; } const r = k[0] === 'r', d = r ? k.slice(1) : k, v = { k, r, d, x, t }; F.push(v); if (!r) att.push(x); const q = Math.floor(t / un + 1e-6); if (!r && cod(d)) { if (g && g.q === q) g.v.push(v); else gr.push(g = { q, v: [v] }); } else g = null; t += M.durata(k); x += v.w = Math.max(r ? 24 : cod(d) ? 26 : 30, M.durata(k) * px); });
  const W = x + 8;
  F.forEach((v, i) => { const gp = gr.find(z => z.v.includes(v)), uni = gp && gp.v.length > 1;
    if (v.r) { s += segno('r' + v.d[0], v.x, y, 'currentColor'); if (/\./.test(v.d)) s += `<circle cx="${v.x + 16}" cy="${y - 5}" r="1.9" fill="currentColor"/>`; }
    else { const tk = v.d === 'w' ? 'tw' : v.d[0] === 'h' ? 'th' : 'tq', lt = G[tk][2]; s += `<g data-i="${i}">` + segno(tk, v.x, y); if (/\./.test(v.d)) s += `<circle cx="${v.x + lt + 6}" cy="${y - 4}" r="1.9" fill="currentColor"/>`; if (v.d !== 'w') s += L(v.x + lt - .6, y, v.x + lt - .6, y - 34, 'currentColor', 1.4); if (!uni && cod(v.d)) s += segno(cod(v.d) === 2 ? 'su' : 'fu', v.x + lt - 1.2, y - 34); s += '</g>'; } });
  gr.forEach(gp => { if (gp.v.length < 2) return; const lt = G.tq[2] - .6, a = gp.v[0].x + lt, b = gp.v.at(-1).x + lt; s += `<path d="M${a - .7} ${y - 34}H${b + .7}v4.5H${a - .7}z" fill="currentColor"/>`; gp.v.forEach((v, j) => { if (cod(v.d) === 2) { const n = gp.v[j + 1], p = gp.v[j - 1]; if (n && cod(n.d) === 2) s += `<path d="M${v.x + lt} ${y - 27}H${n.x + lt}v4.5H${v.x + lt}z" fill="currentColor"/>`; else if (!(p && cod(p.d) === 2)) s += `<path d="M${v.x + lt} ${y - 27}h${p ? -8 : 8}v4.5h${p ? 8 : -8}z" fill="currentColor"/>`; } }); if (gp.v.every(v => v.d === 't')) s += T((a + b) / 2, y - 40, '3', { z: 12, w: 700 }); });
  if (f.conta) { let u = 0; F.forEach(v => { const n = tp[1] === '8' ? 2 : 1; for (let b = Math.ceil(v.t - 1e-6); b < v.t + M.durata(v.k) - .01 && tp[1] !== '8'; b++) { const xx = v.x + (b - v.t) * v.w / M.durata(v.k) + 5; s += T(xx.toFixed(1), y + 38, (b % bar) + 1, { z: 14, w: 700, c: 'var(--corso-t)' }); } if (tp[1] === '8') { const oct = Math.round(v.t * 2), l = Math.round(M.durata(v.k) * 2); for (let o = oct; o < oct + l; o++) s += T((v.x + (o - oct) * (v.w / l) + 5).toFixed(1), y + 38, (o % +tp[0]) + 1, { z: 13, w: 700, c: 'var(--corso-t)' }); } }); }
  return svg(W.toFixed(0), f.conta ? 100 : 82, L(4, y, W - 4, y, 'var(--rigo)', 1.3) + s, 'Ritmo: ' + f.figure.map(M.nomeFig).join(', '), `style="max-width:${Math.min(620, W * 2).toFixed(0)}px"`);
}
/* ---------- tastiera del pianoforte ---------- */
function tastiera(f) {
  const a = M.midi(f.da || 'C4'), b = M.midi(f.a || 'B4'), nero = m => [1, 3, 6, 8, 10].includes(m % 12), bi = []; for (let m = a; m <= b; m++) if (!nero(m)) bi.push(m);
  const w = 40, H = 150, W = bi.length * w + 4, ev = (f.evid || []).map(M.midi), dita = {}; Object.entries(f.dita || {}).forEach(([n, d]) => { dita[M.midi(n)] = d; }); const nomi = {}; (f.evid || []).forEach(n => { nomi[M.midi(n)] = M.nome(n); });
  let s = ''; const scr = (m, x, y, scuro) => { const h = ev.includes(m), n = dita[m] ?? (f.nomi && !nero(m) ? M.nome(M.daMidi(m)) : f.nomi && h ? nomi[m] : null); return n == null ? '' : T(x, y, n, { z: String(n).length > 2 ? 14 : 16, w: 700, c: h ? 'var(--corso-i)' : scuro ? '#fff' : '#3a3336' }); };
  bi.forEach((m, i) => { const x = 2 + i * w; s += `<g data-m="${m}" class="tasto${ev.includes(m) ? ' ev' : ''}"><rect x="${x}" y="2" width="${w}" height="${H - 4}" rx="5" fill="${ev.includes(m) ? 'var(--corso)' : '#fff'}" stroke="#3a3336" stroke-width="2"/>${scr(m, x + w / 2, H - 16)}${m === 60 && !f.senzaDo ? `<circle cx="${x + w / 2}" cy="${H - 44}" r="3.5" fill="${ev.includes(m) ? 'var(--corso-i)' : '#3a3336'}"/>` : ''}</g>`; });
  bi.forEach((m, i) => { if (m + 1 <= b && nero(m + 1)) { const x = 2 + (i + 1) * w - 13, k = m + 1; s += `<g data-m="${k}" class="tasto nero${ev.includes(k) ? ' ev' : ''}"><rect x="${x}" y="2" width="26" height="92" rx="4" fill="${ev.includes(k) ? 'var(--corso)' : '#262024'}" stroke="#262024" stroke-width="2"/>${scr(k, x + 13, 82, 1)}</g>`; } });
  return svg(W, H, s, 'Teclado del piano', `class="piano" style="max-width:${Math.min(680, W * 1.5)}px"`);
}
/* ---------- chitarra ---------- */
/* per mancini: gli stessi disegni, specchiati (i testi restano dritti) */
let specchio = false;
const volta = (s, W) => specchio ? s.replace(/<text x="([\d.-]+)"([^>]*?)text-anchor="(start|end|middle)"/g, (m, x, r, a) => `<text transform="translate(${2 * x} 0) scale(-1 1)" x="${x}"${r}text-anchor="${a === 'start' ? 'end' : a === 'end' ? 'start' : a}"`) : s;
const girato = (s, W) => specchio ? `<g transform="translate(${W} 0) scale(-1 1)">${volta(s, W)}</g>` : s;
function manico(f) {
  const n = f.tasti || 4, W = 400, x0 = 58, fw = (W - x0 - 8) / n, y = s => 24 + (s - 1) * 32, X = t => t ? x0 + (t - .5) * fw : x0 - 20, nc = M.nCorde, bot = 24 + (nc - 1) * 32 + 14;
  let s = `<path d="M${x0} 10h${W - x0 - 4}v${bot - 10}H${x0}z" fill="#4a2620"/>`;
  for (let i = 1; i <= n; i++) s += L(x0 + i * fw, 10, x0 + i * fw, bot, '#d9c49a', 3) + T(x0 + (i - .5) * fw, bot + 22, `traste ${i}`, { z: 15, w: 500 });
  s += `<path d="M${x0 - 4} 10h8v${bot - 10}h-8z" fill="#f8e3ad" stroke="#5a2a22"/>`;
  for (let c = 1; c <= nc; c++) s += T(4, y(c) + 6, c, { a: 'start', z: 18, w: 800 }) + L(x0 - 32, y(c), W - 4, y(c), '#c9a87b', 1 + c * .55);
  (f.punti || []).forEach(([c, t, d], i) => { const h = f.evid && f.evid.includes(i) || f.ora && f.ora[0] === c && f.ora[1] === t; s += `<circle cx="${X(t)}" cy="${y(c)}" r="14.5" fill="${h ? 'var(--corso)' : '#fff'}" stroke="${h ? '#fff' : '#4a2620'}" stroke-width="2.5"/>` + T(X(t), y(c) + 6.5, d ?? t, { z: 18, w: 800, c: h ? 'var(--corso-i)' : '#2a1215' }); });
  if (f.tocca) for (let c = 1; c <= nc; c++) for (let t = 0; t <= n; t++) s += `<rect data-s="${c}" data-t="${t}" class="cella" x="${t ? x0 + (t - 1) * fw : x0 - 36}" y="${y(c) - 16}" width="${t ? fw : 36}" height="32" fill="transparent"/>`;
  return svg(W, bot + 32, girato(s, W), `Mástil ${{ ukulele: 'del ukelele', basso: 'del bajo' }[M.strumento] || 'de la guitarra'}, cuerda 1 arriba`);
}
function accordo(f) {
  const a = f.def || M.ACCORDI[f.n], ts = [...a.t].map(c => c === 'x' ? -1 : +c), mx = Math.max(...ts), da = mx > 4 ? Math.min(...ts.filter(t => t > 0)) : 1, nc = ts.length, W = nc * 30 + 30, R = nc * 30, x = i => 30 + i * 30, y = t => 58 + (t - da + 1) * 42 - 21;
  let s = da === 1 ? `<path d="M26 52h${R - 22}v7H26z" fill="currentColor"/>` : T(14, 84, da, { z: 15 }); for (let i = 0; i <= 4; i++) s += L(30, 58 + i * 42, R, 58 + i * 42, 'var(--rigo)', i ? 2 : 3); for (let i = 0; i < nc; i++) s += L(x(i), 58, x(i), 226, 'currentColor', nc === 6 ? 3.4 - i * .4 : 2.4);
  if (a.b) s += L(x(nc - a.b[1]), y(a.b[0]), x(nc - a.b[2]), y(a.b[0]), 'var(--corso)', 26);
  ts.forEach((t, i) => { if (t < 0) s += L(x(i) - 6, 30, x(i) + 6, 42, 'currentColor', 3) + L(x(i) + 6, 30, x(i) - 6, 42, 'currentColor', 3); else if (!t) s += `<circle cx="${x(i)}" cy="36" r="7" fill="none" stroke="currentColor" stroke-width="3"/>`; else s += (a.b && a.b[0] === t && i > nc - a.b[1] && i < nc - a.b[2] && a.d[i] === '1' ? '' : `<circle cx="${x(i)}" cy="${y(t)}" r="14" fill="var(--corso)"/>`) + T(x(i), y(t) + 6.5, a.d[i], { z: 18, w: 800, c: 'var(--corso-i)' }); if (f.ora === nc - i) s += `<circle cx="${x(i)}" cy="36" r="13" fill="none" stroke="var(--corso-t)" stroke-width="3.5"/>`; s += T(x(i), 250, nc - i, { z: 14, w: 500, c: 'var(--tenue)' }); });
  return svg(W, 258, T(W / 2, 18, f.muto ? '?' : a.n, { z: nc < 6 && a.n.length > 13 ? 14 : 18, w: 800 }) + girato(s, W), f.muto ? 'Acorde por reconocer: ' + [...a.t].map((c, i) => `cuerda ${nc - i} ${c === 'x' ? 'sin tocar' : c === '0' ? 'al aire' : `traste ${c}`}`).join(', ') : `Acorde de ${a.n}`, 'class="acc"');
}
function tab(f) {
  const u = 43, W = 30 + 8 * u + 14; let b = 0, s = ''; const nc = M.nCorde, dy = (nc - 6) * 18; for (let c = 1; c <= nc; c++) s += L(20, c * 18, W - 4, c * 18, 'var(--rigo)', 1.5) + T(2, c * 18 + 5, c, { a: 'start', z: 14, w: 500 });
  const giu = []; f.seq.forEach((v, i) => { giu.push(i > 0 && (f.seq[i - 1][2] || 1) < .9 && !giu[i - 1]); }); const piu = f.nomi !== false && giu.some(Boolean) ? 15 : 0; /* note veloci: i nomi vanno su due righe, così non si toccano */
  const bar = f.bar || 4; for (let i = bar; i <= 8; i += bar) { const x = 24 + i * u + (i / bar - 1) * 4 + 2; s += L(x, 18, x, 108 + dy, 'var(--tenue)', 2); }
  f.seq.forEach((v, i) => { const j = (f.da || 0) + i, k = f.ora ?? -1, x = 42 + b * u + Math.floor(b / bar) * 4, fatta = j < k, h = j === k; s += `<circle cx="${x}" cy="${v[0] * 18}" r="${h ? 15 : 12}" fill="${h ? 'var(--corso)' : fatta ? 'var(--si)' : 'var(--fondo)'}"/>` + T(x, v[0] * 18 + 6, v[1], { z: 18, w: 800, c: h ? 'var(--corso-i)' : fatta ? 'var(--si-i)' : null }) + T(x, 136 + dy + (giu[i] ? 15 : 0), f.nomi === false ? '' : v[4] && f.destra ? v[4] : M.nome(M.daMidi(M.midiCorda(v[0], v[1]), f.bem)), { z: 15, w: h ? 800 : 500 }); b += v[2] || 1; });
  return svg(W, 144 + dy + piu, s, 'Tablatura');
}
/* basso: nota di partenza (1), quinta (5) e ottava (8) di un accordo nella posizione più comoda */
function suBasso(pc) { const era = M.strumento, d = (pc + 8) % 12, [c, t] = d <= 4 ? [4, d] : d <= 9 ? [3, d - 5] : [2, d - 10]; /* Re e Mi♭ stanno sulla corda 2: lì l'ottava non c'è, bastano 1 e 5 */ M.usa('basso'); const s = manico({ punti: [[c, t, 1], [c - 1, t + 2, 5], ...(c > 2 ? [[c - 2, t + 2, 8]] : [])], evid: [0], tasti: Math.max(4, t + 2) }); M.usa(era); return s; }
/* ---------- flauto dolce ---------- */
/* n: una nota o un elenco; fori: '0123' al posto della nota; muto: senza nome; tocca: ogni foro ha la sua zona */
function flauto(f) {
  const l = f.fori !== undefined ? [null] : [].concat(f.n), W = 116, H = 372, Y = [84, 100, 130, 160, 204, 234, 264, 294], corpo = l.map((n, i) => {
    const ch = f.fori ?? M.fori(n), pc = ch.includes('0') ? 1 : ch.includes('m') ? .5 : 0, col = ['var(--corso)', 'var(--fondo)'], foro = (k, x, y, r, st) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${st ? col[0] : col[1]}" stroke="currentColor" stroke-width="2.4"/>`, doppi = !M.tedesca, X = 58;
    let s = `<path d="M${X - 13} 26q3-20 13-22q10 2 13 22l5 20v272q0 8-6 9h-24q-6-1-6-9V46z" fill="var(--piano)" stroke="currentColor" stroke-width="2.4"/><path d="M${X - 8} 40h16v9l-3 8h-10l-3-8z" fill="currentColor"/><path d="M${X - 18} 72h36M${X - 18} 278h36" stroke="currentColor" stroke-width="2"/>`;
    s += foro(0, 18, Y[1], 11, pc) + (pc === .5 ? `<path d="M7 ${Y[1]}a11 11 0 0 1 22 0z" fill="var(--fondo)" stroke="currentColor" stroke-width="2.4"/>` : '') + T(18, Y[1] + 28, 'detrás', { z: 13, w: 500, c: 'var(--tenue)' });
    for (let k = 1; k <= 7; k++) { const y = Y[k] + (k ? 0 : 0), q = ch.includes(k), yy = k === 7 ? 300 : y, x = k === 7 ? X + 1 : X; s += k > 5 && doppi ? foro(k, x - 6, yy, 6.5, q) + foro(k, x + 8, yy, 5, q) : foro(k, x, yy, k > 5 ? 8.5 : 10, q); s += T(96, yy + 5, k, { z: 15, w: 700, c: 'var(--tenue)' }); }
    if (f.tocca) s += `<rect class="cella" data-f="0" x="-4" y="74" width="42" height="66" fill="transparent"/>` + [1, 2, 3, 4, 5, 6, 7].map(k => { const y = k === 7 ? 300 : Y[k]; return `<rect class="cella" data-f="${k}" x="${X - 20}" y="${y - (k === 7 ? 18 : 15)}" width="58" height="${k === 7 ? 36 : 30}" fill="transparent"/>`; }).join('');
    if (n && !f.muto) s += T(X, 360, M.nome(n), { z: 22, w: 800 }); return `<g transform="translate(${i * W} 0)">${s}</g>`; }).join('');
  const dice = c => c ? ({ 0: 'pulgar', m: 'pulgar a medias' }[c] || c) : ''; return svg(l.length * W, f.muto || f.fori !== undefined ? 334 : H, corpo, l.map(n => (n && !f.muto ? M.nome(n) + ': ' : '') + 'agujeros tapados ' + ([...(f.fori ?? M.fori(n))].map(dice).join(', ') || 'ninguno')).join('. '), `class="flauto" style="max-width:${Math.min(640, l.length * 160)}px"`);
}
/* ---------- gradini, onde ---------- */
function gradi(f) {
  const n = f.note, h = n.map(M.midi), lo = Math.min(...h), W = n.length * 46 + 16, H = (Math.max(...h) - lo) * 11 + 70; let s = '';
  n.forEach((v, i) => { const y = H - 34 - (h[i] - lo) * 11, x = 8 + i * 46; s += `<rect x="${x}" y="${y}" width="42" height="${H - 24 - y}" rx="5" fill="var(--corso)" opacity="${i % 7 === 0 ? 1 : .8}"/>` + T(x + 21, H - 6, M.nome(v), { z: 14, w: 700 }); if (f.salti && i) { const d = Math.abs(h[i] - h[i - 1]); s += T(x - 2, Math.min(y, H - 34 - (h[i - 1] - lo) * 11) - 7, d === 1 ? 'S' : d === 2 ? 'T' : d === 3 ? 'T+S' : d + 'S', { z: 14, w: 800, c: 'var(--corso-t)' }); } });
  return svg(W, H, s, 'Escala: ' + n.map(M.nome).join(' '), `style="max-width:${W * 1.4}px"`);
}
function onda(f) {
  const W = 400, H = 150, on = (x0, w, y, a, per) => { let d = ''; for (let x = 0; x <= w; x += 2) d += (x ? 'L' : 'M') + (x0 + x) + ' ' + (y - Math.sin(x / per * 6.283) * a).toFixed(1); return `<path d="${d}" fill="none" stroke="var(--corso)" stroke-width="5" stroke-linejoin="round"/>`; }, t = (a, b) => T(100, 142, a, { z: 18, w: 700 }) + T(300, 142, b, { z: 18, w: 700 }) + L(200, 14, 200, 124, 'var(--rigo)', 2);
  return svg(W, H, f.tipo === 'acuto-grave' ? on(20, 160, 65, 34, 16) + on(220, 160, 65, 34, 80) + t('agudo', 'grave') : f.tipo === 'forte-piano' ? on(20, 160, 65, 48, 40) + on(220, 160, 65, 10, 40) + t('fuerte', 'suave') : on(20, 160, 65, 28, 32) + on(220, 44, 65, 28, 32) + t('largo', 'corto'), f.tipo);
}
/* griglia di batteria */
function griglia(f) {
  const R = [['c', 'Hi-hat'], ['r', 'Caja'], ['g', 'Bombo']].filter(r => f.pista[r[0]]), n = f.pista[R[0][0]].length, per = f.per || 2, bar = f.bar || 4, x0 = f.muto ? 32 : 96, u = Math.max(18, Math.min(34, 288 / n)), W = x0 + n * u + 6; let s = '';
  R.forEach((r, j) => { s += T(4, 26 + j * 36, f.muto ? r[1].slice(0, 2) : r[1], { a: 'start', z: 15, w: 600 }); [...f.pista[r[0]]].forEach((c, i) => { s += `<rect x="${x0 + i * u + 2}" y="${6 + j * 36}" width="${u - 4}" height="30" rx="6" fill="${c === 'x' ? 'var(--corso)' : 'var(--fondo)'}" stroke="${c === 'x' ? 'var(--corso)' : 'var(--linea)'}" stroke-width="2"/>`; }); });
  const H = R.length * 36; for (let i = 0; i < n; i++) s += T(x0 + i * u + u / 2, H + 20, i % per === 0 ? (i / per) % bar + 1 : per === 2 ? M.MEZZO : '·', { z: 14, w: i % per ? 500 : 800, c: i % per ? 'var(--tenue)' : 'var(--corso-t)' });
  return svg(W, H + 28, s, 'Patrón de batería: ' + R.map(r => r[1] + ' ' + [...f.pista[r[0]]].map((c, i) => c === 'x' ? i % per ? 'después del ' + (Math.floor(i / per) % bar + 1) : (i / per) % bar + 1 : '').filter(Boolean).join(', ')).join('; '), `class="grig" style="max-width:${W * 1.5}px"`);
}
const GRANDI = { q: 'negra', h: 'blanca', w: 'redonda', e: 'corchea', s: 'semicorchea', rq: 'silencio de negra', rh: 'silencio de blanca', rw: 'silencio de redonda', re: 'silencio de corchea', sol: 'clave de sol', fa: 'clave de fa', diesis: 'sostenido', bemolle: 'bemol', bequadro: 'becuadro' };
function unSegno(f) {
  const x = f.x; let s;
  if (/^[qhwes]$/.test(x)) { const tk = x === 'w' ? 'tw' : x === 'h' ? 'th' : 'tq', lt = G[tk][2], X = 40 - lt / 2; s = segno(tk, X, 56) + (x === 'w' ? '' : L(X + lt - .6, 56, X + lt - .6, 20, 'currentColor', 1.5)) + (x === 'e' ? segno('fu', X + lt - 1.2, 20) : x === 's' ? segno('su', X + lt - 1.2, 20) : ''); }
  else if (x === 'rw' || x === 'rh') s = L(22, 40, 58, 40, 'var(--rigo)', 1.5) + segno(x, 40 - G[x][2] / 2, 40);
  else if (x === 'rq' || x === 're') s = segno(x, 40 - G[x][2] / 2, 40);
  else if (x === 'sol') s = segno('sol', 27, 52, 'currentColor', .95); else if (x === 'fa') s = segno('fa', 26, 34); else s = segno({ diesis: 'd', bemolle: 'b', bequadro: 'n' }[x], 34, x === 'bemolle' ? 48 : 40, 'currentColor', 1.5);
  return svg(80, 80, s, f.muto ? 'signo musical' : GRANDI[x], 'class="segno"');
}
/* ---------- illustrazioni ---------- */
const CORPO = 'M0-92C34-96 58-78 58-50C58-28 44-22 44-2C44 20 76 26 76 66C76 104 44 122 0 122C-44 122-76 104-76 66C-76 26-44 20-44-2C-44-22-58-28-58-50C-58-78-34-96 0-92Z';
const chitarra = () => `<path d="${CORPO}" fill="#5a2a22"/><path d="${CORPO}" transform="translate(0 1) scale(.94)" fill="#efb548"/><circle cy="-8" r="27" fill="#0b6660"/><circle cy="-8" r="22" fill="#f8e3ad"/><circle cy="-8" r="19" fill="#241012"/><path d="M-13-232h26V-24h-26z" fill="#3a1a1c"/>${[...Array(10)].map((_, i) => L(-13, -212 + i * (20 - i * .55), 13, -212 + i * (20 - i * .55), '#d9c49a', 1.5)).join('')}<path d="M-18-292q18-14 36 0l-3 58h-30z" fill="#5a2a22"/><path d="M-14-234h28v5h-28z" fill="#fff"/><path d="M-9-282h6v40h-6zM3-282h6v40h-6z" fill="#241012"/>${[-278, -263, -248].map(y => `<path d="M-30 ${y}h13v7h-13zM17 ${y}h13v7h-13z" fill="#f8e3ad" stroke="#5a2a22"/>`).join('')}<path d="M-34 66h68v11h-68z" fill="#3a1a1c"/>${[-10, -6, -2, 2, 6, 10].map(x => L(x, -232, x * 1.5, 70, '#fff', 1)).join('')}`;
const uku = () => { const C = 'M0-70C26-73 45-59 45-37C45-20 34-15 34 0C34 18 59 24 59 54C59 84 34 98 0 98C-34 98-59 84-59 54C-59 24-34 18-34 0C-34-15-45-20-45-37C-45-59-26-73 0-70Z'; return `<path d="${C}" fill="#5a2a22"/><path d="${C}" transform="translate(0 1) scale(.93)" fill="#d98b45"/><circle cy="-2" r="20" fill="#5a2a22"/><circle cy="-2" r="16" fill="#241012"/><path d="M-13-196h26V-18h-26z" fill="#3a1a1c"/>${[...Array(11)].map((_, i) => L(-13, -178 + i * (16 - i * .45), 13, -178 + i * (16 - i * .45), '#d9c49a', 1.5)).join('')}<path d="M-20-252q20-12 40 0l-6 54h-28z" fill="#5a2a22"/><path d="M-14-198h28v5h-28z" fill="#fff"/>${[-240, -220].map(y => `<path d="M-33 ${y}h14v8h-14zM19 ${y}h14v8h-14z" fill="#f8e3ad" stroke="#5a2a22"/><circle cx="-10" cy="${y + 4}" r="3" fill="#f8e3ad"/><circle cx="10" cy="${y + 4}" r="3" fill="#f8e3ad"/>`).join('')}<path d="M-24 56h48v10h-48z" fill="#3a1a1c"/>${[-9, -3, 3, 9].map(x => L(x, -196, x * 1.35, 60, '#fff', 1.4)).join('')}`; };
const Tx = (x, y, t, a = 'start', z = 17, w = 700) => T(x, y, t, { a, z, w });
function mano(l, flip, nome) {
  const f = [[96, 150, 82, 58], [134, 138, 132, 28], [172, 144, 182, 42], [206, 166, 226, 84]], x = v => flip ? 300 - v : v, sk = '#dca07a';
  return `<path d="M${x(98)} 300L${x(92)} 190Q${x(92)} 160 ${x(150)} 158Q${x(212)} 160 ${x(210)} 200L${x(196)} 300Z" fill="${sk}" stroke="${sk}" stroke-width="20" stroke-linejoin="round"/>${f.map(a => L(x(a[0]), a[1] + 24, x(a[2]), a[3], sk, 33)).join('')}${L(x(104), 246, x(38), 166, sk, 36)}${l.map((t, i) => { const p = i ? f[i - 1].slice(2) : [42, 170]; return t ? `<circle cx="${x(p[0])}" cy="${p[1] + 4}" r="17" fill="var(--corso)" stroke="#fff" stroke-width="2.5"/>` + T(x(p[0]), p[1] + 11.5, t, { z: 22, w: 800, c: 'var(--corso-i)' }) : ''; }).join('')}`;
}
function colpo(rest) {
  const y = 150, xs = [70, 140, 210, 280, 350], dito = (x, yy, o) => `<g opacity="${o}" transform="translate(${x} ${yy})"><path d="M62-112Q40-50 8-10Q-4 6-14-4Q-20-14-6-30Q22-66 30-118Z" fill="#dca07a" stroke="#8c5a4a" stroke-width="2"/></g>`;
  return `<svg viewBox="0 -44 400 274" role="img" aria-label="${rest ? 'Toque apoyado: el dedo se detiene en la cuerda de al lado' : 'Toque libre: el dedo pasa por encima de la cuerda de al lado'}"><path d="M20 186h360v14H20z" fill="#efb548"/>${dito(rest ? 232 : 150, rest ? 146 : 96, .45)}${dito(296, 146, 1)}${xs.map((x, i) => `<circle cx="${x}" cy="${y}" r="${11 - i * 1.2}" fill="${i === 3 ? '#d5492f' : '#8c5a4a'}"/>`).join('')}<path d="${rest ? 'M270 128Q250 118 234 132' : 'M270 128Q236 116 190 74'}" fill="none" stroke="var(--si)" stroke-width="6" stroke-linecap="round"/><path d="${rest ? 'M246 119l-15 15 21 3' : 'M208 77l-20-5 4 21'}" fill="none" stroke="var(--si)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>${T(280, 222, 'cuerda tocada', { z: 16 })}${Tx(20, -20, rest ? 'Apoyado: se detiene en la cuerda de al lado' : 'Libre: pasa por encima de la cuerda de al lado', 'start', 18, 800)}</svg>`;
}
const pelle = '#dca07a';
const IMG = {
  chitarra: () => svg(380, 470, `<g transform="translate(180 325)">${chitarra()}</g>${[[212, 40, 250, 40, 'Clavijero'], [212, 72, 250, 72, 'Clavijas'], [196, 95, 250, 104, 'Cejuela'], [194, 150, 250, 150, 'Mástil'], [194, 190, 250, 190, 'Trastes']].map(a => L(...a.slice(0, 4)) + Tx(a[2] + 6, a[3] + 6, a[4])).join('')}${L(160, 316, 96, 250)}${Tx(92, 244, 'Boca', 'end')}${L(148, 397, 92, 440)}${Tx(96, 460, 'Puente', 'end')}${L(254, 390, 284, 390)}${Tx(288, 396, 'Caja')}`, 'Las partes de la guitarra'),
  ukulele: () => svg(380, 390, `<g transform="translate(180 272)">${uku()}</g>${[[202, 34, 250, 34, 'Clavijero'], [214, 58, 250, 62, 'Clavijas'], [196, 78, 250, 92, 'Cejuela'], [194, 122, 250, 122, 'Mástil'], [194, 156, 250, 156, 'Trastes']].map(a => L(...a.slice(0, 4)) + Tx(a[2] + 6, a[3] + 6, a[4])).join('')}${L(164, 268, 100, 216)}${Tx(96, 212, 'Boca', 'end')}${L(156, 334, 98, 366)}${Tx(94, 374, 'Puente', 'end')}${L(238, 326, 270, 326)}${Tx(274, 332, 'Caja')}`, 'Las partes del ukelele'),
  seduto: () => svg(450, 430, `<path d="M112 262h150v14H112zM120 276h12v126h-12zM242 276h12v126h-12z" fill="#8c5a4a"/><path d="M150 270L92 296 96 396" fill="none" stroke="#34507a" stroke-width="40" stroke-linecap="round" stroke-linejoin="round"/><path d="M218 268L276 268 278 352" fill="none" stroke="#3f6192" stroke-width="40" stroke-linecap="round" stroke-linejoin="round"/><path d="M66 392h50v16H56q0-14 10-16z" fill="#241012"/><path d="M256 352h40q14 2 14 16h-54z" fill="#241012"/><path d="M240 370h84v10h-10l8 28h-10l-8-28h-44l-8 28h-10l8-28h-10z" fill="#0b6660"/><path d="M134 262V160q2-34 50-36q48 2 50 36v102z" fill="#d5492f"/><path d="M174 100h22v30h-22z" fill="#c98a63"/><circle cx="186" cy="76" r="32" fill="${pelle}"/><path d="M153 78q-4-40 34-40q36 2 32 40q-8-20-30-20q-24 0-36 20z" fill="#6b3a2c"/><g transform="translate(180 226) rotate(42) scale(.68)">${chitarra()}</g><path d="M142 156Q92 190 112 214L166 220" fill="none" stroke="#b93b24" stroke-width="25" stroke-linecap="round" stroke-linejoin="round"/><path d="M152 219l26 2" stroke="${pelle}" stroke-width="19" stroke-linecap="round"/><path d="M226 156Q282 206 284 162" fill="none" stroke="#b93b24" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/><path d="M284 156l-3-20" stroke="${pelle}" stroke-width="18" stroke-linecap="round"/>${Tx(14, 30, 'Espalda recta,')}${Tx(14, 50, 'hombros bajos')}${Tx(446, 70, 'Clavijero', 'end')}${Tx(446, 90, 'a la altura', 'end')}${Tx(446, 110, 'de los ojos', 'end')}${Tx(312, 320, 'Pie')}${Tx(312, 340, 'izquierdo')}${Tx(334, 394, 'Reposapiés')}`, 'Posición sentada: espalda recta, pie izquierdo en el reposapiés, mástil hacia arriba'),
  'mano-destra': () => svg(300, 330, mano(['p', 'i', 'm', 'a', '']), 'Mano derecha vista por el dorso: p pulgar, i índice, m medio, a anular'),
  'mano-sinistra': () => svg(300, 330, mano(['', '1', '2', '3', '4'], 1), 'Mano izquierda vista por el dorso: 1 índice, 2 medio, 3 anular, 4 meñique'),
  'tocco-libero': () => colpo(0), 'tocco-appoggiato': () => colpo(1),
  'piano-mani': () => svg(620, 356, `<g>${mano(['1', '2', '3', '4', '5'], 1)}</g><g transform="translate(320)">${mano(['1', '2', '3', '4', '5'])}</g>${T(150, 348, 'mano izquierda', { z: 21, w: 700 })}${T(470, 348, 'mano derecha', { z: 21, w: 700 })}`, 'Las dos manos vistas por el dorso: en ambas el pulgar es el 1 y el meñique es el 5'),
  /* visto di lato, chi suona guarda a destra */
  'piano-seduto': () => svg(460, 400, `<path d="M330 150h118v196h-118z" fill="#4a2620"/><path d="M322 196h110v14H322zM330 134h118v18H330z" fill="#2c1613"/><path d="M286 206h60v12h-60z" fill="#fff" stroke="#3a3336" stroke-width="2"/><path d="M286 218h64v12h-64zM296 230h10v132h-10z" fill="#2c1613"/><path d="M92 268h104v14H92zM102 282h10v82h-10zM176 282h10v82h-10z" fill="#8c5a4a"/><path d="M146 252L248 254 246 348" fill="none" stroke="#34507a" stroke-width="38" stroke-linecap="round" stroke-linejoin="round"/><path d="M230 346h42q14 2 14 18h-56z" fill="#241012"/><path d="M118 262Q114 180 126 150q8-24 34-22q26 4 24 34q-4 50-6 100z" fill="#d5492f"/><path d="M146 104h22v30h-22z" fill="#c98a63"/><circle cx="162" cy="80" r="32" fill="${pelle}"/><path d="M194 84l8 6-9 4z" fill="${pelle}"/><path d="M130 88q-6-46 32-44q26 2 30 24q-26 2-34 0q-4 22-14 34z" fill="#6b3a2c"/><path d="M156 154Q166 208 194 208L262 200" fill="none" stroke="#b93b24" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/><path d="M262 199q22-12 38 5" fill="none" stroke="${pelle}" stroke-width="15" stroke-linecap="round"/>${L(196, 236, 306, 236, 'var(--corso-t)', 3, 'stroke-dasharray="2 8"')}${Tx(8, 176, 'Espalda')}${Tx(8, 196, 'recta')}${Tx(236, 104, 'Codos a la altura')}${Tx(236, 124, 'de las teclas')}${L(250, 132, 214, 192, 'currentColor', 2)}${Tx(12, 392, 'En la mitad delantera')}${Tx(298, 392, 'Pies en el suelo')}`, 'Postura al piano, vista de lado: espalda recta, codos a la altura de las teclas, pies en el suelo'),
  arpeggio: () => { const y = s => 200 - (s - 1) * 32, p = [[6, 'p', 80], [3, 'i', 160], [2, 'm', 240], [1, 'a', 320]]; /* corda 1 in basso come guardando la chitarra di fronte? no: corda 1 in alto come nella tablatura */ const Y = s => 24 + (s - 1) * 32; return svg(400, 236, `${[1, 2, 3, 4, 5, 6].map(s => Tx(6, Y(s) + 6, s, 'start', 16, 700) + L(28, Y(s), 392, Y(s), '#c9a87b', 1 + s * .6)).join('')}<path d="${p.map((q, i) => (i ? 'L' : 'M') + q[2] + ' ' + Y(q[0])).join('')}" fill="none" stroke="var(--si)" stroke-width="4" stroke-dasharray="2 9" stroke-linecap="round"/>${p.map((q, i) => `<circle cx="${q[2]}" cy="${Y(q[0])}" r="17" fill="var(--corso)" stroke="#fff" stroke-width="2.5"/>` + T(q[2], Y(q[0]) + 7, q[1], { z: 21, w: 800, c: 'var(--corso-i)' }) + T(q[2], 230, i + 1, { z: 16, w: 700 })).join('')}`, 'Arpegio: pulgar en el bajo, luego índice en la cuerda 3, medio en la 2, anular en la 1'); },
  pennata: () => svg(360, 290, `${[6, 5, 4, 3, 2, 1].map((s, i) => { const y = 40 + i * 36; return Tx(8, y + 6, s, 'start', 16, 700) + L(30, y, 350, y, '#c9a87b', 1 + s * .7); }).join('')}<path d="M196 16V238" stroke="var(--si)" stroke-width="7" stroke-linecap="round"/><path d="M178 218l18 24 18-24" fill="none" stroke="var(--si)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M118 2Q168 6 190 26q10 12-2 20q-12 6-26-6Q140 22 110 24z" fill="${pelle}" stroke="#8c5a4a" stroke-width="2"/>${T(196, 274, 'el pulgar baja hacia el suelo', { z: 17, w: 700 })}`, 'Rasgueo: el pulgar recorre las cuerdas de la 6 a la 1, hacia el suelo')
};
/* ---------- il personaggio: un diesis con la faccia ---------- */
function didi(umore = 'ok', cls = '') {
  const b = umore === 'no' ? 'M92 128q8-8 16 0' : umore === 'festa' ? 'M86 116q14 22 28 0z' : 'M88 118q12 12 24 0';
  return `<svg viewBox="0 -6 200 212" class="didi ${cls}" aria-hidden="true"><g transform="rotate(-6 100 100)"><path d="M68 26v158M132 14v158" stroke="var(--did)" stroke-width="26" stroke-linecap="round"/><path d="M26 82l148-22M26 146l148-22" stroke="var(--did)" stroke-width="30" stroke-linecap="round"/><path d="M58 70h84v66H58z" fill="var(--did)"/></g><circle class="occ" cx="82" cy="94" r="${umore === 'festa' ? 9 : 10}" fill="#fff"/><circle class="occ" cx="118" cy="92" r="${umore === 'festa' ? 9 : 10}" fill="#fff"/><circle class="pup" cx="${umore === 'no' ? 82 : 84}" cy="${umore === 'no' ? 98 : 94}" r="5" fill="#241a20"/><circle class="pup" cx="${umore === 'no' ? 118 : 120}" cy="${umore === 'no' ? 96 : 92}" r="5" fill="#241a20"/><path class="boc" d="${b}" fill="${umore === 'festa' ? '#fff' : 'none'}" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
const K = { flauto, pentagramma, tastiera, ritmo, manico, accordo, tab, img: f => IMG[f.n](), segno: unSegno, onda, gradi, griglia };
window.Disegni = { specchia: v => { specchio = !!v; }, figura: f => K[f.k](f), pentagramma, doppio, tastiera, ritmo, manico, accordo, suBasso, flauto, tab, segno, svg, T, L, yNota, ALTO, didi, esc, GRANDI };
})();
