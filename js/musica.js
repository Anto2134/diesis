/* Teoria musicale di base, usata dall'app, dai contenuti e dal validatore. Nessuna dipendenza. */
(function (G) {
'use strict';
const LINGUA = G.LINGUA || 'it';
const LET = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const ITA = { C: 'Do', D: 'Re', E: 'Mi', F: 'Fa', G: 'Sol', A: 'La', B: 'Si' };
const ORD = 'CDEFGAB';
const ACC = { '': '', '#': '♯', 'b': '♭', '##': '𝄪', 'bb': '♭♭' };
/* 'F#4' -> {l:'F', a:'#', o:4} */
function leggi(n) {
  const m = /^([A-G])(##|#|bb|b)?(-?\d)$/.exec(n);
  if (!m) throw new Error('Nota non valida: ' + n);
  return { l: m[1], a: m[2] || '', o: +m[3] };
}
const midi = n => { const p = leggi(n); return 12 * (p.o + 1) + LET[p.l] + ({ '': 0, '#': 1, '##': 2, b: -1, bb: -2 })[p.a]; };
/* in tedesco: Cis, Es, As; Si = H, Si♭ = B */
const TED = { '#': 'is', '##': 'isis' }, TEDB = { D: 'Des', C: 'Ces', E: 'Es', F: 'Fes', G: 'Ges', A: 'As', B: 'B' };
const nome = n => { const p = leggi(n); if (LINGUA === 'de' && p.a) return p.a === 'b' ? TEDB[p.l] : p.a === 'bb' ? TEDB[p.l] + 'es' : ITA[p.l] + TED[p.a]; return ITA[p.l] + ACC[p.a]; };          /* 'F#4' -> 'Fa♯' */
const nomeOttava = n => nome(n) + leggi(n).o;
const DIESIS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const BEMOLLI = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
const daMidi = (m, bem) => (bem ? BEMOLLI : DIESIS)[((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1);
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
const midiDaHz = f => 69 + 12 * Math.log2(f / 440);
/* grado diatonico assoluto: C4 = 28. Serve per disegnare sul pentagramma */
const grado = n => { const p = leggi(n); return p.o * 7 + ORD.indexOf(p.l); };

/* Durate in battiti (semiminima = 1). r davanti = pausa. t = croma di terzina */
const DUR = { w: 4, 'h.': 3, h: 2, 'q.': 1.5, q: 1, 'e.': .75, e: .5, s: .25, t: 1 / 3 };
const durata = f => { const k = f[0] === 'r' ? f.slice(1) : f; if (!(k in DUR)) throw new Error('Figura non valida: ' + f); return DUR[k]; };
const NOMIFIG = { w: 'semibreve', 'h.': 'minima puntata', h: 'minima', 'q.': 'semiminima puntata', q: 'semiminima', 'e.': 'croma puntata', e: 'croma', s: 'semicroma', t: 'terzina di crome' };
const nomeFig = f => f[0] === 'r' ? 'pausa di ' + NOMIFIG[f.slice(1)] : NOMIFIG[f];

/* Chitarra: corde a vuoto (altezza reale) */
const ACCORDATURE = { chitarra: { 6: 40, 5: 45, 4: 50, 3: 55, 2: 59, 1: 64 }, ukulele: { 4: 67, 3: 60, 2: 64, 1: 69 }, basso: { 4: 28, 3: 33, 2: 38, 1: 43 } };
/* Flauto dolce soprano: fori chiusi per ogni nota scritta (suona un'ottava sopra). 0 = pollice, m = pollice a metà, 1-3 mano sinistra, 4-7 destra.
   Dove le due famiglie differiscono: [barocca, tedesca]. Tabella controllata su tre fonti (Woodwind Fingering Guide, Dolmetsch, MuseScore) */
const FORI = { C4: '01234567', D4: '0123456', E4: '012345', F4: ['0123467', '01234'], 'F#4': ['012356', '0123567'], G4: '0123', 'G#4': ['012456', '01245'], A4: '012', 'A#4': '0134', B4: '01', C5: '02', 'C#5': '12', D5: '2', 'D#5': '23456', E5: 'm12345', F5: ['m12346', 'm1234'], 'F#5': ['m1235', 'm12357'], G5: 'm123', A5: 'm12' };
let tedesca = false; const fori = n => { const k = daMidi(midi(n)), v = FORI[k]; if (!v) throw new Error('Nota fuori dal flauto: ' + n); return Array.isArray(v) ? v[tedesca ? 1 : 0] : v; };
/* strumento a corde in uso: cambia corde e accordi in tutta l'app (disegni, lezioni, accordatore) */
let CORDE = ACCORDATURE.chitarra, inUso = 'chitarra';
const usa = s => { inUso = ACCORDATURE[s] ? s : 'chitarra'; CORDE = ACCORDATURE[inUso]; };
const midiCorda = (s, t) => CORDE[s] + t;
const UKE = {
  C: { n: 'Do maggiore', t: '0003', d: '0003' }, C7: { n: 'Do settima', t: '0001', d: '0001' }, Am: { n: 'La minore', t: '2000', d: '2000' }, F: { n: 'Fa maggiore', t: '2010', d: '2010' }, G: { n: 'Sol maggiore', t: '0232', d: '0132' }, G7: { n: 'Sol settima', t: '0212', d: '0213' },
  A: { n: 'La maggiore', t: '2100', d: '2100' }, A7: { n: 'La settima', t: '0100', d: '0100' }, Dm: { n: 'Re minore', t: '2210', d: '2310' }, D: { n: 'Re maggiore', t: '2220', d: '1230' }, D7: { n: 'Re settima', t: '2223', d: '1112', b: [2, 4, 1] }, Em: { n: 'Mi minore', t: '0432', d: '0321' }, E7: { n: 'Mi settima', t: '1202', d: '1203' }, E: { n: 'Mi maggiore', t: '1402', d: '1402' },
  Gm: { n: 'Sol minore', t: '0231', d: '0231' }, B7: { n: 'Si settima', t: '2322', d: '1211', b: [2, 4, 1] }, Bb: { n: 'Si bemolle maggiore', t: '3211', d: '3211', b: [1, 2, 1] }, Bm: { n: 'Si minore', t: '4222', d: '3111', b: [2, 3, 1] }, F7: { n: 'Fa settima', t: '2313', d: '2314' }, Cm: { n: 'Do minore', t: '0333', d: '0111', b: [3, 3, 1] }, Fm: { n: 'Fa minore', t: '1013', d: '1024' }
};

/* Accordi per chitarra. t: tasti dalla corda 6 alla 1 (x = non suonare), d: dita (0 = nessuno), b: barre [tasto, daCorda, aCorda] */
const ACCORDI = {
  Em:  { n: 'Mi minore',      t: '022000', d: '023000' },
  E:   { n: 'Mi maggiore',    t: '022100', d: '023100' },
  E7:  { n: 'Mi settima',     t: '020100', d: '020100' },
  Am:  { n: 'La minore',      t: 'x02210', d: '002310' },
  A:   { n: 'La maggiore',    t: 'x02220', d: '001230' },
  A7:  { n: 'La settima',     t: 'x02020', d: '002030' },
  Dm:  { n: 'Re minore',      t: 'xx0231', d: '000231' },
  D:   { n: 'Re maggiore',    t: 'xx0232', d: '000132' },
  D7:  { n: 'Re settima',     t: 'xx0212', d: '000213' },
  G:   { n: 'Sol maggiore',   t: '320003', d: '210003' },
  G7:  { n: 'Sol settima',    t: '320001', d: '320001' },
  C:   { n: 'Do maggiore',    t: 'x32010', d: '032010' },
  C7:  { n: 'Do settima',     t: 'x32310', d: '032410' },
  B7:  { n: 'Si settima',     t: 'x21202', d: '021304' },
  Fm7: { n: 'Fa settima maggiore', t: 'xx3210', d: '003210' },
  F:   { n: 'Fa maggiore',    t: '133211', d: '134211', b: [1, 6, 1] },
  Bm:  { n: 'Si minore',      t: 'x24432', d: '013421', b: [2, 5, 1] },
  'F#m': { n: 'Fa♯ minore',   t: '244222', d: '134111', b: [2, 6, 1] },
  Gm:  { n: 'Sol minore',     t: '355333', d: '134111', b: [3, 6, 1] },
  Fm:  { n: 'Fa minore',      t: '133111', d: '134111', b: [1, 6, 1] },
  Bb:  { n: 'Si♭ maggiore',   t: 'x13331', d: '012341', b: [1, 5, 1] },
  B:   { n: 'Si maggiore',    t: 'x24442', d: '012341', b: [2, 5, 1] },
  Cm:  { n: 'Do minore',      t: 'x35543', d: '013421', b: [3, 5, 1] },
  'C#m': { n: 'Do♯ minore',   t: 'x46654', d: '013421', b: [4, 5, 1] }
};
const SIGLE = { Fm7: 'Fa maj7' };
/* 'Em' -> 'Mim' (sigla italiana) */
/* sigle: 'it' Lam, 'en' Am (come in quasi tutti i siti di canzoni) */
let modoSigle = 'it';
const sigla = k => { const a = /^[A-G][#b]/.test(k) ? 2 : 1, acc = a === 2 ? (k[1] === '#' ? '♯' : '♭') : ''; return modoSigle === 'en' ? k[0] + acc + (k === 'Fm7' ? 'maj7' : k.slice(a)) : SIGLE[k] || nome(k.slice(0, a) + '4') + k.slice(a); };
/* note dell'accordo dalla corda 6 alla 1: [{s,t,d,m}] solo corde suonate */
const accordi = () => inUso === 'ukulele' ? UKE : inUso === 'basso' ? {} : ACCORDI;
const noteAccordo = k => { const a = accordi()[k]; if (!a) throw new Error('Accordo sconosciuto: ' + k); return [...a.t].map((c, i) => c === 'x' ? null : { s: a.t.length - i, t: +c, d: +a.d[i], m: midiCorda(a.t.length - i, +c) }).filter(Boolean); };

const INTERVALLI = ['unisono', 'seconda minore', 'seconda maggiore', 'terza minore', 'terza maggiore', 'quarta giusta', 'tritono', 'quinta giusta', 'sesta minore', 'sesta maggiore', 'settima minore', 'settima maggiore', 'ottava'];

/* una riga di canzone: '[Am] C4:1:sil- D4:.5:_ | ...' -> voci { n nota|null, d durata, s sillaba, a accordo che comincia qui } e battute */
const leggiRiga = r => { const v = [], b = [0]; let a = null; for (const t of r.trim().split(/\s+/).reduce((o, x) => { if (/^(\[.+\]|\||[A-G][#b]?\d:[\d.]+(:.*)?|-:[\d.]+)$/.test(x)) o.push(x); else if (o.length) o[o.length - 1] += ' ' + x; else throw new Error('riga: ' + r); return o; }, [])) { if (t === '|') { b.push(0); continue; } if (t[0] === '[') { a = t.slice(1, -1); continue; } const m = /^([A-G][#b]?\d|-):([\d.]+)(?::(.*))?$/.exec(t); if (!m) throw new Error('voce: ' + t); v.push({ n: m[1] === '-' ? null : m[1], d: +m[2], s: m[3] ?? '', a }); a = null; b[b.length - 1] += +m[2]; } return { v, b }; };
/* i nomi dei corsi dentro una frase: minuscoli, tranne in tedesco */
const basso = s => LINGUA === 'de' ? s : s.toLowerCase();
/* come si conta il mezzo battito */
const MEZZO = { it: 'e', en: '&', fr: 'et', es: 'y', de: '+' }[LINGUA];
const api = { LINGUA, minuscolo: basso, MEZZO, leggiRiga, sigle: m => { modoSigle = m === 'en' ? 'en' : 'it'; }, LET, ITA, ORD, leggi, midi, nome, nomeOttava, daMidi, hz, midiDaHz, grado, DUR, durata, NOMIFIG, nomeFig, get CORDE() { return CORDE; }, get nCorde() { return Object.keys(CORDE).length; }, get strumento() { return inUso; }, usa, fori, FORI, flauto: t => { tedesca = t === 't'; }, get tedesca() { return tedesca; }, midiCorda, get ACCORDI() { return accordi(); }, tuttiAccordi: { chitarra: ACCORDI, ukulele: UKE }, sigla, noteAccordo, INTERVALLI };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
G.Musica = api;
})(typeof window !== 'undefined' ? window : globalThis);
