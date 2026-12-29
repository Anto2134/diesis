/* Corsi, progressi, punti, serie di giorni, ripasso. Tutto resta sul dispositivo (localStorage).
   Solo nell'anteprima dentro Claude i progressi passano anche dall'account di chi la usa. */
(function () {
'use strict';
const CHIAVE = 'diesis-v1';
const META = {
  basi: { nome: 'Fundamentos', desc: 'Notas, ritmo, lectura: desde cero', icona: '<path d="M9 18V5l10-2v12"/><ellipse cx="6.500" cy="18" rx="2.800" ry="2.200"/><ellipse cx="16.500" cy="15" rx="2.800" ry="2.200"/>' },
  orecchio: { nome: 'Oído', desc: 'Reconocer sonidos y melodías', icona: '<path d="M7 10a5.500 5.500 0 1 1 10 3c-1.500 2-2.500 2.500-2.500 5a3 3 0 0 1-5.500 1.500M10 10a2.500 2.500 0 1 1 4 2c-1 .8-1.500 1.300-1.500 2.500"/>' },
  canto: { nome: 'Canto', desc: 'Tu voz, dibujada en directo', icona: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8.500 21h7"/>' },
  chitarra: { nome: 'Guitarra', desc: 'Clásica, desde cero hasta los acordes', icona: '<path d="M14 10l6.500-6.500M19 2l3 3M13.500 8.500c-1.500-1.500-4-1.300-5 .3c-.6 1-1.300 1.300-2.300 1.500c-3.200.6-4.600 4.600-2.200 7.300s6.700 1.500 7.500-1.700c.3-1 .5-1.700 1.500-2.300c1.800-1 2-3.600.5-5.100z"/><circle cx="9" cy="14.500" r="1.300"/>' },
  ukulele: { nome: 'Ukelele', desc: 'Cuatro cuerdas, acordes fáciles', icona: '<path d="M15 9l5.500-5.500M19 2l3 3M14.500 9.500c-1.200-1.200-3.200-1-4 .3c-.5.8-1 1-1.800 1.200c-2.500.5-3.600 3.600-1.700 5.700s5.200 1.200 5.800-1.300c.3-.8.4-1.300 1.200-1.800c1.400-.8 1.600-2.900.5-4.100zM13.500 7l3.500 3.500"/><circle cx="9.500" cy="14.500" r="1"/>' },
  basso: { nome: 'Bajo', desc: 'Cuatro cuerdas que lo sostienen todo', icona: '<path d="M13.500 10.500L21 3M19 2l3 3M13.500 10.500c-1-1.200-3-1.800-4.200-.8c-.8.700-.6 1.500-1.300 2.100c-1.200 1-3.700.8-4.700 2.700c-1.100 2.200.2 5.300 2.400 6.100c2.300.8 4-.9 4.700-2.500c.6-1.300.5-2.200 1.600-2.700c1.500-.7 3-1.400 2.600-3.100c-.2-.8-.6-1.300-1.100-1.800zM7 15l2 2"/>' },
  flauto: { nome: 'Flauta dulce', desc: 'La del colegio', icona: '<path d="M18.500 2.500l3 3L8 19l-3 2.500L2.500 19L5 16zM15.500 5.500l3 3"/><path d="M12.500 11.500h.01M10.300 13.700h.01M8.100 15.900h.01M14.500 9.500h.01" stroke-width="3"/>' },
  piano: { nome: 'Piano', desc: 'También sirve el teclado de la app', icona: '<path d="M3 5h18v14H3zM9 5v14M15 5v14M7.500 5v7M10.500 5v7M13.500 5v7M16.500 5v7"/>' },
  batteria: { nome: 'Batería', desc: 'Ritmos de verdad, en la pantalla', icona: '<ellipse cx="12" cy="10" rx="8" ry="3.500"/><path d="M4 10v7c0 2 3.600 3.500 8 3.500s8-1.500 8-3.500v-7M3 2l7 7M21 2l-7 7"/>' },
  comporre: { nome: 'Componer', desc: 'Melodías, progresiones y canciones tuyas', icona: '<path d="M4 20l1-5L16 4l4 4L9 19zM13.500 6.500l4 4M4 20h16"/>' }
};
const ARRIVO = ['Violín', 'Saxofón'];
const DOMANDE = new Set(['scelta', 'leggi', 'piazza', 'tasti', 'manico', 'abbina', 'ordina', 'ritmo', 'batteria', 'fori']);
const Corsi = window.Corsi = {
  META, ARRIVO, DOMANDE, arrivo: () => window.Musica.LINGUA === 'it' ? ARRIVO : Object.keys(META).filter(k => !Corsi.c[k]).map(k => META[k].nome), c: {}, lez: {}, uni: {}, passi: {},
  aggiungi(k) { const c = this.c[k.id] || (this.c[k.id] = { id: k.id, unita: [] }); k.unita.forEach(u => { c.unita.push(u); this.uni[k.id + '/' + u.id] = u; u.corso = k.id; u.lezioni.forEach(l => { this.lez[k.id + '/' + l.id] = l; l.corso = k.id; l.unita = u; l.passi.forEach(p => { p._c = k.id; if (DOMANDE.has(p.t)) { p._h = p._h || impronta(p); this.passi[p._h] = { p, l }; } }); }); }); },
  ordine: () => Object.keys(META).filter(k => Corsi.c[k]),
  tutte: c => Corsi.c[c].unita.flatMap(u => u.lezioni)
};
function impronta(p) { const s = p._c + JSON.stringify(p, (k, v) => k[0] === '_' ? undefined : v); let a = 5381, b = 52711; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = (a * 33) ^ c; b = (b * 31) ^ c; } return (a >>> 0).toString(36) + (b >>> 0).toString(36); }

/* scelte del dispositivo: non si cancellano con i progressi e non passano da un dispositivo all'altro */
const personali = () => ({ sblocca: S.sblocca, effetti: S.effetti, suono: S.suono, via: S.via, tema: S.tema, grande: S.grande, manc: S.manc, sigle: S.sigle, leggi: S.leggi, midi: S.midi, contaMic: S.contaMic, dit: S.dit, intro: S.intro, casa: S.casa });
const giorno = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const prima = n => { const d = new Date(); d.setHours(12); d.setDate(d.getDate() - n); return giorno(d); };
const VUOTO = () => ({ les: {}, ver: {}, gg: {}, rip: {}, corso: '', ob: 3, sblocca: false, effetti: true, ses: null, bpm: 60, bar: 4, azz: 0, suono: 0, via: 'diretto', rec: {}, brani: {}, tr: [], ab: {}, voce: 0, tema: '', grande: false, manc: false, sigle: 'it', prog: null, canz: {}, lab: {}, mie: {}, leggi: false, midi: 0, contaMic: false, dit: 'b', intro: 0, casa: 0, fila: 0 });
let S = VUOTO();
try { S = { ...S, ...JSON.parse(localStorage.getItem(CHIAVE) || '{}') }; } catch (e) {}
for (const k of ['les', 'ver', 'gg', 'rip', 'rec', 'brani', 'ab', 'canz', 'lab', 'mie']) if (!S[k] || typeof S[k] !== 'object') S[k] = {};
let nuvola = null, salvando = false, sporco = false, stato = 'locale';
const scriviQui = () => { try { localStorage.setItem(CHIAVE, JSON.stringify(S)); return true; } catch (e) { return false; } };
const pubblici = () => ({ lab: S.lab, mie: S.mie, ab: S.ab, voce: S.voce, rec: S.rec, brani: S.brani, tr: S.tr, les: S.les, ver: S.ver, gg: S.gg, rip: S.rip, corso: S.corso, ob: S.ob, azz: S.azz || 0 });
async function manda() { if (!nuvola) return; sporco = true; if (salvando) return; salvando = true; while (sporco) { sporco = false; try { await nuvola.set(JSON.parse(JSON.stringify(pubblici()))); stato = 'account'; } catch (e) { stato = 'locale'; } } salvando = false; }
/* unisce due dispositivi: per ogni voce vince la più recente (o il massimo della giornata) */
function unisci(o) {
  if (!o || (o.azz || 0) < (S.azz || 0)) return false; let ch = false;
  if ((o.azz || 0) > (S.azz || 0)) { S = { ...VUOTO(), ...personali(), azz: o.azz }; ch = true; }
  for (const k in o.les || {}) if (!S.les[k] || o.les[k].t > S.les[k].t) { S.les[k] = { ...o.les[k] }; ch = true; }
  for (const k in o.ver || {}) if (!S.ver[k]) { S.ver[k] = o.ver[k]; ch = true; }
  for (const k in o.rip || {}) if (!S.rip[k] || o.rip[k].t > S.rip[k].t) { S.rip[k] = { ...o.rip[k] }; ch = true; }
  for (const k in o.gg || {}) { const a = S.gg[k] || { l: 0, p: 0 }, b = o.gg[k]; if (b.l > a.l || b.p > a.p || (b.m || 0) > (a.m || 0)) { S.gg[k] = { l: Math.max(a.l, b.l), p: Math.max(a.p, b.p), m: Math.max(a.m || 0, b.m || 0) }; ch = true; } }
  for (const k in o.ab || {}) if (!S.ab[k] || o.ab[k][1] > S.ab[k][1]) { S.ab[k] = [...o.ab[k]]; ch = true; }
  for (const q of ['lab', 'mie']) for (const k in o[q] || {}) if (!S[q][k] || o[q][k].t > S[q][k].t) { S[q][k] = JSON.parse(JSON.stringify(o[q][k])); ch = true; }
  if (!S.voce && o.voce) { S.voce = o.voce; ch = true; }
  for (const k in o.rec || {}) { const a = S.rec[k], b = o.rec[k], giu = /^(fine|tempo)-/.test(k); if (!a || (giu ? b.v < a.v : b.v > a.v)) { S.rec[k] = { ...b }; ch = true; } }
  for (const k in o.brani || {}) if (!(S.brani[k] >= o.brani[k])) { S.brani[k] = o.brani[k]; ch = true; }
  if (!Array.isArray(S.tr)) S.tr = []; for (const k of o.tr || []) if (!S.tr.includes(k)) { S.tr.push(k); ch = true; }
  if (!S.corso && o.corso) { S.corso = o.corso; ch = true; }
  if (ch) scriviQui(); return ch;
}
const Dati = window.Dati = {
  get s() { return S; }, giorno, prima, get stato() { return stato; },
  salva() { scriviQui(); manda(); }, salvaQui: scriviQui,
  fatta: id => !!S.les[id], unitaFatta: u => !!S.ver[u.corso + '/' + u.id] || u.lezioni.every(l => S.les[u.corso + '/' + l.id]),
  aperta(l) { if (S.sblocca) return true; const u = l.unita, c = Corsi.c[l.corso], i = u.lezioni.indexOf(l), j = c.unita.indexOf(u); if (Dati.unitaFatta(u) || S.les[l.corso + '/' + l.id]) return true; if (i > 0) return !!S.les[l.corso + '/' + u.lezioni[i - 1].id]; return j === 0 || Dati.unitaFatta(c.unita[j - 1]); },
  prossima: c => Corsi.c[c].unita.filter(u => !Dati.unitaFatta(u)).flatMap(u => u.lezioni).find(l => !S.les[c + '/' + l.id]),
  punti: () => Object.values(S.gg).reduce((a, g) => a + g.p, 0),
  oggi: () => S.gg[giorno()] || { l: 0, p: 0 },
  /* un giorno saltato non azzera la serie; fra un perdono e l'altro servono almeno sei giorni fatti */
  serie() { let n = 0, i = S.gg[giorno()] ? 0 : 1, daPerdono = 99; for (;;) { if (S.gg[prima(i)]) { n++; daPerdono++; i++; } else if (n && daPerdono >= 6 && S.gg[prima(i + 1)]) { daPerdono = 0; i++; } else break; } return n; },
  record() { const g = Object.keys(S.gg).sort(); let m = 0, n = 0, p = null; g.forEach(k => { const [y, a, d] = k.split('-').map(Number), t = Math.round(Date.UTC(y, a - 1, d) / 864e5); n = p !== null && t - p === 1 ? n + 1 : 1;  p = t; m = Math.max(m, n); }); return Math.max(m, Dati.serie()); },
  /* lezione=false: vale per la serie e i punti, non per l'obiettivo di lezioni */
  segna(p, lezione = true) { const k = giorno(), g = S.gg[k] || (S.gg[k] = { l: 0, p: 0 }); if (lezione) g.l++; g.p += p; },
  /* minuti di pratica: secondi passati dentro lezioni, giochi e brani, senza le pause lunghe */
  tempo(sec) { if (!(sec > 3)) return; const k = giorno(), g = S.gg[k]; S.mPend = (S.mPend || 0) + Math.min(sec, 1500); if (g) { g.m = (g.m || 0) + S.mPend; S.mPend = 0; } },
  /* abilità: [giuste al primo colpo, risposte] con memoria corta, così contano gli ultimi risultati */
  abilita(p, ok) { const k = p._c === 'orecchio' || p._c === 'canto' ? (p.t === 'ritmo' ? 'ritmo' : 'orecchio') : p.t === 'ritmo' || p.t === 'batteria' ? 'ritmo' : p.t === 'leggi' || p.t === 'piazza' ? 'lettura' : p.t === 'manico' ? 'manico' : p.t === 'tasti' ? 'tastiera' : p.audio || (p.opz || []).some(x => x.audio) ? 'orecchio' : 'teoria'; const a = S.ab[k] || [0, 0]; if (a[1] >= 60) { a[0] *= .98; a[1] *= .98; } S.ab[k] = [a[0] + (ok ? 1 : 0), a[1] + 1]; },
  sbagliata(h) { S.rip[h] = { n: 0, q: giorno(), t: Date.now() }; },
  ripassata(h, ok) { const r = S.rip[h]; if (!ok) return Dati.sbagliata(h); if (!r) return; const n = r.n + 1, fra = [1, 1, 3, 7, 0][n]; S.rip[h] = n > 3 ? { n, q: '9999', t: Date.now() } : { n, q: prima(-fra), t: Date.now() }; },
  daRipassare: () => Object.keys(S.rip).filter(h => Corsi.passi[h] && S.rip[h].q <= giorno()).sort((a, b) => S.rip[a].t - S.rip[b].t),
  inAttesa: () => Object.keys(S.rip).filter(h => Corsi.passi[h] && S.rip[h].q !== '9999').length,
  esporta: () => 'DIESIS1.' + btoa(unescape(encodeURIComponent(JSON.stringify(pubblici())))),
  importa(t) { try { t = t.trim(); if (!t.startsWith('DIESIS1.')) return false; const o = JSON.parse(decodeURIComponent(escape(atob(t.slice(8))))); if (!o || typeof o.les !== 'object') return false; o.azz = S.azz || 0; unisci(o); Dati.salva(); return true; } catch (e) { return false; } },
  /* dà un file a chi usa l'app. true = consegnato, false = rifiutato, null = qui non si può */
  async scarica(nome, blob) {
    if (window.claude) { try { const d = await Promise.race([window.claude.use('downloads'), new Promise(r => setTimeout(() => r(null), 4000))]); if (!d) return null; await d.save({ filename: nome, data: blob }); return true; } catch (e) { return e && e.code === 'declined' ? false : null; } }
    const u = URL.createObjectURL(blob), l = document.createElement('a'); l.href = u; l.download = nome; document.body.append(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); return true;
  },
  azzera() { S = { ...VUOTO(), ...personali(), azz: Date.now() }; Dati.salva(); },
  async collega(cambiato) {
    if (!window.claude || !window.claude.use) return;
    try { const [db, us] = await Promise.all([window.claude.use('db'), window.claude.use('user')]); if (!db || !us) return; const id = await us.id(); if (!id) return; const ref = db.doc('data/users/' + id + '/diesis');
      ref.onSnapshot(s => { if (s.metadata && s.metadata.fromCache) return; const primo = !nuvola, ch = unisci(s.exists ? JSON.parse(JSON.stringify(s.data())) : null); nuvola = ref; stato = 'account'; if (primo && Object.keys(S.les).length + Object.keys(S.gg).length) manda(); if (ch || primo) cambiato(ch); }, () => { stato = 'locale'; }); } catch (e) {}
  }
};
})();
