/* Pianoforte, livello avanzato: scale, lettura, rivolti, stili e primi brani veri */
{
const sp = (titolo, testo, x) => ({ t: 'spiega', titolo, testo, ...x });
const sc = (d, opz, perche, x) => ({ t: 'scelta', d, opz, perche, ...x });
const ab = (d, coppie, x) => ({ t: 'abbina', d, coppie, ...x });
const or = (d, giusto, x) => ({ t: 'ordina', d, giusto, ...x });
const ta = (d, note, x) => ({ t: 'tasti', d, note, da: 'C4', a: 'B4', nomi: false, ...x });
const le = (nota, chiave = 'sol') => ({ t: 'leggi', nota, chiave });
const ri = (d, figure, bpm, perche, x) => ({ t: 'ritmo', d, figure, tempo: '4/4', bpm, ascolta: true, nascosto: false, perche, ...x });
const pr = (titolo, testo, ok, errori, sec, x) => ({ t: 'pratica', titolo, testo, ok, errori, sec, ...x });
/* x = brano, oppure { brano, tempo } */
const su = (titolo, seq, bpm, testo, x) => ({ t: 'suona', strum: 'piano', titolo, seq, bpm, testo, ...(typeof x === 'string' ? { brano: x } : x) });

/* Note scritte come 'C4 D4e E4h. | C3+E3+G3w rq': nome, ottava, figura (niente = semiminima). | = battuta,
   + = note insieme, r = silenzio. Le figure sono quelle di Musica.DUR: w h. h q. q e. e s */
const voci = s => s.split(/[\s|]+/).filter(Boolean).map(x => { const [, n, f] = /^([^whqes]+)(.*)$/.exec(x); return [n, f ? Musica.durata(f) : 1]; });
/* melodia per 'suona', con le dita scritte a parte, una cifra per nota: mel('C4 D4 E4h', '123') */
const mel = (s, dita) => { const v = voci(s), d = dita.replace(/\D/g, ''); if (v.length !== d.length) throw new Error(`dita: ${v.length} note, ${d.length} dita in ${s}`); return v.map(([n, b], i) => [n, b, +d[i]]); };
const son = (s, bpm = 80, x) => ({ seq: voci(s).map(([n, b]) => [n === 'r' ? null : n, b]), bpm, strum: 'piano', ...x });
/* come son, ma ogni nota ha il suo volume e, se serve, una tenuta più corta della durata (staccato) */
const colori = (s, bpm, vol, ten) => ({ seq: voci(s).map(([n, b], i) => n === 'r' ? [null, b] : ten ? [n, b, vol(i), ten] : [n, b, vol(i)]), bpm, strum: 'piano' });
const acc = (bpm, ...x) => ({ seq: x.map(([n, b]) => [n.split('+'), b]), bpm, strum: 'piano' });
/* crome disuguali: due terzi e un terzo di battito */
const dondola = v => { let t = 0; return v.map(([n, b]) => { const su = Math.abs(t - Math.round(t)) < .01; t += b; return [n, b === .5 ? (su ? 2 / 3 : 1 / 3) : b]; }); };
/* le due mani scritte separate e suonate insieme. Ogni nota dura quanto è scritta, la sinistra è più leggera.
   o.swing = crome disuguali, o.pedale = battiti della battuta: la sinistra risuona fino alla stanghetta */
const mani = (des, sin, bpm, o = {}) => {
  const ev = []; let fine = 0;
  [sin, des].forEach((s, k) => { let t = 0; (o.swing ? dondola : v => v)(voci(s)).forEach(([n, b]) => { const l = n.split('+'); if (n !== 'r') ev.push([t, l, !k && o.pedale ? o.pedale - t % o.pedale : b, k ? (l.length > 1 ? 1 : .95) : l.length > 1 ? .7 : .55]); t += b; }); fine = Math.max(fine, t); });
  ev.sort((a, b) => a[0] - b[0]);
  return { seq: [...(ev[0][0] ? [[null, ev[0][0]]] : []), ...ev.map(([t, l, b, v], i) => [l.length > 1 ? l : l[0], Math.max(0, (i + 1 < ev.length ? ev[i + 1][0] : fine) - t), v, l.map(() => b)])], bpm, strum: 'piano' };
};
const kb = (da, a, dita, x) => ({ fig: { k: 'tastiera', da, a, evid: Object.keys(dita), dita, ...x } });
const pent = (note, x) => ({ fig: { k: 'pentagramma', chiave: 'sol', note, ...x } });
const pentFa = (note, x) => ({ fig: { k: 'pentagramma', chiave: 'fa', note, ...x } });
const rit = (figure, x) => ({ fig: { k: 'ritmo', tempo: '4/4', figure, conta: true, ...x } });
const segno = x => ({ fig: { k: 'segno', x } });
const volte = (s, n) => Array(n).fill(s).join(' | ');
const TRE = { tempo: '3/4' }, ORIG = 'Esercizio originale', BASSA = 'Accompagnamento originale';

/* ---- brani ---- */
const MAMAN_A = 'C4 C4 G4 G4 | A4 A4 G4h | F4 F4 E4 E4 | D4 D4 C4h', MAMAN_B = 'G4 G4 F4 F4 | E4 E4 D4h';
const JOY = 'C5h B4q. A4e | G4h. F4 | E4h D4h | C4h. G4 | A4h. A4 | B4h. B4 | C5w';
const LONDRA = 'G4q. A4e G4 F4 | E4 F4 G4h | D4 E4 F4h | E4 F4 G4h | G4q. A4e G4 F4 | E4 F4 G4h | D4h G4h | E4 C4h.';
const AURA = 'D4 G4 F#4 G4 | A4 E4 A4h | G4 F#4 E4 F#4 | G4w';
const GIOIAFA = 'A4 A4 Bb4 C5 | C5 Bb4 A4 G4 | F4 F4 G4 A4 | A4q. G4e G4h | A4 A4 Bb4 C5 | C5 Bb4 A4 G4 | F4 F4 G4 A4 | G4q. F4e F4h';
const ALB_DO = 'C3e G3e E3e G3e', ALB_FA = 'C3e A3e F3e A3e', ALB_SOL = 'B2e G3e F3e G3e';
const MOZ = 'C4h E4 G4 | B3q. C4s D4s C4h | A4h G4 C5 | G4 F4 E4h';
const MOZS = `${ALB_DO} ${ALB_DO} | D3e G3e F3e G3e ${ALB_DO} | ${ALB_FA} ${ALB_DO} | B2e G3e D3e G3e ${ALB_DO}`;
/* valzer: basso, accordo, accordo */
const V_DO = 'C3 E3+G3 E3+G3', V_SOL = 'B2 F3+G3 F3+G3', V_FA = 'C3 F3+A3 F3+A3';
const AUGUSTIN = 'G5q. A5e G5e F5e | E5 C5 C5 | D5 G4 G4 | E5 C5 C5 | G5q. A5e G5e F5e | E5 C5 C5 | D5 G4 G4 | C5h.';
const AUGUSTINS = [V_DO, V_DO, V_SOL, V_DO, V_DO, V_DO, V_SOL, 'C3 E3+G3h'].join(' | ');
const AP_DO = 'C3 G3 C4 G3', AP_SOL = 'G2 D3 G3 D3', AP_LA = 'A2 E3 A3 E3', AP_FA = 'F2 C3 F3 C3';
const BALLATA = 'E4 G4 G4h | D4 G4 G4h | C4 E4 A4h | A4 G4 F4h | E4 G4 G4h | D4 G4 B4h | A4 G4 F4 D4 | C4w';
const BALLATAS = [AP_DO, AP_SOL, AP_LA, AP_FA, AP_DO, AP_SOL, AP_FA, 'C3w'].join(' | ');
const P_DO = 'C3 E3 G3 A3', P_FA = 'F2 A2 C3 D3', P_SOL = 'G2 B2 D3 E3';
const BLUES = [P_DO, P_DO, P_DO, P_DO, P_FA, P_FA, P_DO, P_DO, P_SOL, P_FA, P_DO, 'C3 E3 C3h'].join(' | ');
const RIFF = 'C4e Eb4e F4e Eb4e C4h', RISP = 'C4e Eb4e F4e G4e F4e Eb4e C4';
const B_DO = 'C3 E3 G3 A3 | Bb3 A3 G3 E3', B_FA = 'F2 A2 C3 D3 | Eb3 D3 C3 A2';
const BOOGIE = [B_DO, B_DO, B_FA, B_DO, P_SOL, P_FA, 'C3 E3 G3 A3 | G3 E3 C3h'].join(' | ');
const H_DO = 'r E4+Bb4 r E4+Bb4', H_FA = 'r Eb4+A4 r Eb4+A4', H_SOL = 'r F4+B4 r F4+B4';
const NINNA1 = 'G4q. E4e E4 | G4h E4e G4e | C5 B4q. A4e', NINNA2 = 'F4 D4 D4e E4e | F4h D4e F4e | B4e A4e G4 B4';
const NINNA3 = 'C5h A4e F4e | G4h E4e C4e | F4 G4 A4 | G4h C4e C4e | C5h A4e F4e | G4h E4e C4e | F4 E4 D4 | C4h.';
const VERDI_A = 'C5h D5 | E5q. F#5e E5 | D5h B4 | G4q. A4e B4', VERDI_B = 'C5h A4 | A4q. G#4e A4 | B4h G#4', VERDI_C = 'C5q. B4e A4 | G#4q. F#4e G#4 | A4h.';
const VERDI_R = 'G5h. | G5q. F#5e E5 | D5h B4 | G4q. A4e B4';
const MIN1 = 'D5 G4e A4e B4e C5e | D5 G4 G4 | E5 C5e D5e E5e F#5e | G5 G4 G4', MIN1D = '51234 511 31234 511';
const MIN2 = 'C5 D5e C5e B4e A4e | B4 C5e B4e A4e G4e', MIN2D = '45432 34321';
const MIN3 = 'F#4 G4e A4e B4e G4e | A4h.', MIN4 = 'A4 B4e A4e G4e F#4e | G4h.';
const MINS1 = 'G3h A3 | B3h. | C4h. | B3h. | A3h. | G3h. | D3h. | D3h.', MINS2 = 'B3h A3 | G3h. | C4h. | B3h. | A3h. | G3h. | C3 D3h | G3h.';
/* Per Elisa: E1 è il motivo, E2-E4 le tre battute di risposta con le mani che si alternano (una nota alla volta) */
const E1 = 'E5s D#5s E5s B4s D5s C5s', E2 = 'A4s E3s A3s C4s E4s A4s', E3 = 'B4s E3s G#3s E4s G#4s B4s', E4 = 'C5s E3s A3s E4s E5s D#5s', E5 = 'B4s E3s G#3s E4s C5s B4s';
const ELISAD = `rq E5s D#5s | ${E1} | A4e rs C4s E4s A4s | B4e rs E4s G#4s B4s | C5e rs E4s E5s D#5s | ${E1} | A4e rs C4s E4s A4s | B4e rs E4s C5s B4s | A4q.`;
const E_LA = 'A2s E3s A3s re.', E_MI = 'E2s E3s G#3s re.', ELISAS = `rq. | rq. | ${E_LA} | ${E_MI} | ${E_LA} | rq. | ${E_LA} | ${E_MI} | A2s E3s A3q`;
const MAMAN = 'Melodia popolare francese, la stessa di “Twinkle, Twinkle, Little Star”';
const BEET = 'Ludwig van Beethoven, tema dalla Nona sinfonia (1824), trasportato in Fa';
const MOZART = 'Wolfgang Amadeus Mozart, Sonata K 545 (1788), inizio semplificato';
const BRAHMS = 'Johannes Brahms, op. 49 n. 4 (1868), semplificata';
const VERDI = 'Melodia tradizionale inglese del Cinquecento';
const PETZOLD = 'Christian Petzold, dal Quaderno di Anna Magdalena Bach (1725)';
const ELISA = 'Ludwig van Beethoven, Bagatella WoO 59 (1810)';

Corsi.aggiungi({ id: 'piano', unita: [

/* ───────────────────────── 6. OLTRE LE CINQUE DITA ───────────────────────── */
{ id: 'oltre-cinque-dita', titolo: 'Oltre le cinque dita', desc: 'Spostare la mano, passare il pollice, le scale di Do, Sol e Fa', livello: 'avanzato', lezioni: [

{ id: 'spostare-mano', titolo: 'Spostare la mano', passi: [
  sp('Cinque dita non bastano', [
    'Finora la mano stava ferma: cinque dita, cinque tasti. Molte melodie però vanno oltre.',
    'Il primo modo è <b>spostare la mano</b>: si alza appena, va tutta insieme nel posto nuovo e riparte.',
    'Qui la destra è in <b>posizione di Sol</b>: pollice sul Sol, mignolo sul Re.'],
    { ...kb('C4', 'E5', { G4: 1, A4: 2, B4: 3, C5: 4, D5: 5 }), audio: son('G4 A4 B4 C5 D5h', 90) }),
  ab('Mano destra in posizione di Sol: quale dito?', [['Sol', '1'], ['La', '2'], ['Si', '3'], ['Do', '4'], ['Re', '5']]),
  su('Da una posizione all’altra', mel('C4 D4 E4 F4 | G4h G4h | G4 A4 B4 C5 | D5h D5h | D5 C5 B4 A4 | G4h G4h | G4 F4 E4 D4 | C4w', '1234 51 1234 55 5432 15 5432 1'), 66,
    'Il primo Sol è del mignolo, il secondo del pollice. Così la mano si è spostata senza che si senta.', ORIG),
  sc('Suoni un Sol con il mignolo e lo ripeti con il pollice. A che cosa serve?', ['A portare la mano più a destra', 'A suonare più forte', 'A far durare di più il Sol'],
    'Con il pollice sul Sol le altre dita coprono i tasti nuovi, dal La al Re.'),
  pr('Prima gli occhi, poi la mano', [
    'Suona il Do centrale con il pollice e tienilo due clic. Sui due clic dopo sposta la mano: pollice sul Sol. Poi torna indietro.',
    'Guarda il tasto d’arrivo <b>prima</b> di muoverti.'],
    ['Il pollice trova il Sol al primo colpo, otto volte su dieci.', 'La mano si muove vicino ai tasti, senza volare.'],
    ['Partire tardi e poi correre: muoviti appena lasci il tasto.'], 60, { metro: { bpm: 60, bar: 4 }, audio: son('C4h rh | G4h rh | C4h rh', 60) }),
  sp('Aprire la mano', [
    'Il secondo modo è <b>allargare le dita</b>. Qui il pollice resta sul Do e il 4 va sul Sol. Il mignolo arriva sul La.',
    'La mano si apre come un ventaglio e poi torna morbida.'],
    { ...kb('C4', 'B4', { C4: 1, G4: 4, A4: 5 }), audio: son('C4 C4 G4 G4 | A4 A4 G4h', 90) }),
  su('Ah! vous dirai-je, maman', mel(`${MAMAN_A} | ${MAMAN_B} | ${MAMAN_B} | ${MAMAN_A}`, '1144 554 4433 221 5544 332 5544 332 1144 554 4433 221'), 80,
    'All’inizio la mano è aperta: 1 sul Do, 4 sul Sol. Nella parte di mezzo torna in posizione di Do, con il 5 sul Sol.', MAMAN),
  ta('Mano destra in posizione di Sol: tocca i tasti delle dita 1, 3 e 5', ['G4', 'B4', 'D5'], { a: 'E5', perche: 'Sol, Si, Re: sono anche le tre note dell’accordo di Sol maggiore.' }),
  sc('Quando conviene spostare la mano?', ['Alla fine di una nota lunga', 'In mezzo a quattro note veloci', 'Dopo la nota nuova'],
    'La nota lunga ti regala il tempo per arrivare e per guardare.')
] },

{ id: 'passaggio-pollice', titolo: 'Il passaggio del pollice', passi: [
  sp('Il pollice passa sotto', [
    'C’è un terzo modo, il più importante: il <b>passaggio del pollice</b>. Serve a suonare tante note di fila senza staccare.',
    'Suona Do, Re, Mi con 1, 2, 3. Mentre il 3 tiene il Mi, il pollice scivola <b>sotto</b> la mano e prende il Fa.'],
    { ...kb('C4', 'B4', { C4: 1, D4: 2, E4: 3, F4: 1 }), audio: son('C4 D4 E4 F4h', 72) }),
  su('Avanti e indietro', mel('C4 D4 E4 F4 | E4 D4 C4h | C4 D4 E4 F4 | G4 F4 E4 D4 | C4w', '1231 321 1231 2132 1'), 56,
    'Salendo, il pollice passa sotto il 3. Tornando, il 3 scavalca il pollice e scende sul Mi.', ORIG),
  pr('Il pollice prepara', [
    'Tieni giù il Mi con il 3. Porta il pollice sotto, tocca il Fa senza suonarlo, torna sul Do. Otto volte.',
    'Se senti dolore a polso, braccio o schiena, fermati e riposa.'],
    ['Si muove il pollice, il polso resta tranquillo.'],
    ['Alzare il gomito o girare il polso per aiutare il pollice.', 'Schiacciare il Fa con forza: il pollice è pesante, va appoggiato.'], 45, kb('C4', 'B4', { C4: 1, E4: 3, F4: 1 })),
  sp('La scala di Do', [
    'Le otto note vicine da un Do al Do sopra formano la <b>scala di Do maggiore</b>.',
    'Le dita della destra: 1, 2, 3, poi il pollice passa, e di nuovo 1, 2, 3, 4, 5.'],
    { ...kb('C4', 'C5', { C4: 1, D4: 2, E4: 3, F4: 1, G4: 2, A4: 3, B4: 4, C5: 5 }), audio: son('C4 D4 E4 F4 G4 A4 B4 C5h', 100) }),
  or('Scala di Do, mano destra, salendo: metti in ordine le dita', ['1', '2', '3', '1', '2', '3', '4', '5'], { perche: 'Tre dita, il passaggio del pollice, poi tutte e cinque.' }),
  su('Scala di Do, mano destra', mel('C4 D4 E4 F4 | G4 A4 B4 C5 | C5 B4 A4 G4 | F4 E4 D4 C4', '1231 2345 5432 1321'), 60,
    'Su e giù. In discesa usi le cinque dita, poi il 3 scavalca il pollice.', ORIG),
  sc('Scala di Do in discesa, mano destra: il pollice è sul Fa. Quale dito suona il Mi?', ['Il 3, che scavalca il pollice', 'Il 2, che è il più vicino', 'Il 5, che riparte da capo'],
    'Dopo il pollice restano tre note, Mi, Re, Do: servono 3, 2, 1.'),
  pr('Nessuno deve accorgersene', [
    'Suona la scala su e giù, una nota per clic. Ascolta il punto in cui passa il pollice.',
    'Poi chiudi gli occhi: Mi e Fa devono avere lo stesso volume.'],
    ['Non senti né un buco né un colpo quando arriva il pollice.'],
    ['Andare veloce prima di essere regolare: la velocità viene da sola.'], 60, { metro: { bpm: 60, bar: 4 }, audio: son('C4 D4 E4 F4 | G4 A4 B4 C5 | C5 B4 A4 G4 | F4 E4 D4 C4', 80) }),
  su('Joy to the World, l’inizio', mel(JOY, '543 21 32 12 33 44 5'), 84,
    'È la scala di Do in discesa, con un altro ritmo. Dopo il Do grave la mano risale: 2 sul Sol.', 'Melodia nella versione di Lowell Mason (1839)')
] },

{ id: 'scala-do-sinistra', titolo: 'La scala di Do a sinistra', passi: [
  sp('Prima cinque dita, poi tre', [
    'La sinistra parte dal mignolo e usa subito tutte le dita: 5, 4, 3, 2, 1. Arriva sul Sol con il pollice.',
    'Poi il <b>3 scavalca il pollice</b> e prende il La. Restano il 2 sul Si e l’1 sul Do.'],
    { ...kb('C3', 'C4', { C3: 5, D3: 4, E3: 3, F3: 2, G3: 1, A3: 3, B3: 2, C4: 1 }), audio: son('C3 D3 E3 F3 G3 A3 B3 C4h', 100) }),
  or('Scala di Do, mano sinistra, salendo: metti in ordine le dita', ['5', '4', '3', '2', '1', '3', '2', '1'], { perche: 'Tutte e cinque, poi il 3 scavalca e restano 3, 2, 1.' }),
  su('Scala di Do, mano sinistra', mel('C3 D3 E3 F3 | G3 A3 B3 C4 | C4 B3 A3 G3 | F3 E3 D3 C3', '5432 1321 1231 2345'), 56,
    'In discesa il pollice passa sotto il 3 e prende il Sol.', ORIG),
  sc('Scala di Do, mano sinistra, salendo: dopo il pollice sul Sol, quale dito suona il La?', ['Il 3', 'Il 2', 'Il 5'],
    'Mancano tre note, La, Si, Do: servono 3, 2, 1.'),
  pr('Il ponte', [
    'Con la sinistra suona Sol, La, Sol, La: pollice, 3, pollice, 3. Il 3 passa sopra il pollice come su un ponte.'],
    ['Il pollice resta sul tasto finché il 3 non è arrivato.'],
    ['Buttare tutta la mano verso destra: si inclina appena.'], 45, { metro: { bpm: 56, bar: 4 }, audio: son('G3 A3 G3 A3 | G3 A3 G3h', 66) }),
  su('Due ottave, due mani', mel('C5 B4 A4 G4 | F4 E4 D4 C4 | B3 A3 G3 F3 | E3 D3 C3h', '5432 1321 2312 345'), 60,
    'La destra scende fino al Do centrale. La sinistra continua dal Si con il 2, senza fermarsi.', ORIG),
  ta('Scala di Do, mano sinistra: tocca i due tasti che suona il pollice, prima il più grave', ['G3', 'C4'], { da: 'C3', a: 'C4', perche: 'Il pollice sta sul Sol e sul Do in alto.' }),
  sp('Direzioni opposte', [
    'Le due mani partono vicine, intorno al Do centrale, e si allontanano. Si chiama <b>moto contrario</b>.',
    'È più facile di quel che sembra: suonano sempre <b>le stesse dita</b> nello stesso momento.'],
    { audio: mani('C4 D4 E4 F4 | G4 A4 B4 C5h', 'r B3 A3 G3 | F3 E3 D3 C3h', 84) }),
  pr('Allo specchio', [
    'I due pollici si dividono il Do centrale. La destra sale, la sinistra scende: 1, 2, 3, poi i pollici passano insieme, 1, 2, 3, 4, 5.',
    'Torna indietro per la stessa strada.'],
    ['I due pollici passano nello stesso momento.'],
    ['Guardare una mano sola: guarda il centro, le mani sono uguali e opposte.'], 90, { metro: { bpm: 50, bar: 4 }, audio: mani('C4 D4 E4 F4 | G4 A4 B4 C5 | C5 B4 A4 G4 | F4 E4 D4 C4', 'r B3 A3 G3 | F3 E3 D3 C3 | C3 D3 E3 F3 | G3 A3 B3 r', 80) }),
  sc('Nel moto contrario, partendo dal Do centrale, che cosa hanno in comune le due mani?', ['Le stesse dita insieme', 'Le stesse note insieme', 'La stessa direzione'],
    'Le mani sono allo specchio: le note sono diverse, le dita no.')
] },

{ id: 'scale-sol-fa', titolo: 'Le scale di Sol e di Fa', passi: [
  sp('I tasti neri hanno un nome', [
    'Il <b>diesis</b> (♯) alza una nota al tasto subito a destra. Il <b>Fa♯</b> è il nero dopo il Fa.',
    'Il <b>bemolle</b> (♭) la abbassa al tasto subito a sinistra. Il <b>Si♭</b> è il nero prima del Si.',
    'Ogni nero ha due nomi: Fa♯ e Sol♭ sono lo stesso tasto.'],
    { fig: { k: 'tastiera', da: 'C4', a: 'B4', evid: ['F#4', 'Bb4'], nomi: true }, audio: son('F4 F#4h B4 Bb4h', 80) }),
  ta('Tocca Fa♯, poi Si♭', ['F#4', 'Bb4'], { perche: 'Fa♯ è il primo dei tre neri, Si♭ è l’ultimo.' }),
  sp('La scala di Sol', [
    'Parti dal Sol con le dita che già conosci: 1, 2, 3, pollice, 1, 2, 3, 4, 5.',
    'Per avere lo stesso suono della scala di Do, solo più in alto, il Fa deve diventare <b>Fa♯</b>. Lo suona il 4.'],
    { ...kb('G4', 'G5', { G4: 1, A4: 2, B4: 3, C5: 1, D5: 2, E5: 3, 'F#5': 4, G5: 5 }), audio: son('G4 A4 B4 C5 D5 E5 F#5 G5h', 100) }),
  su('Scala di Sol, mano destra', mel('G4 A4 B4 C5 | D5 E5 F#5 G5 | G5 F#5 E5 D5 | C5 B4 A4 G4', '1231 2345 5432 1321'), 60,
    'Per arrivare al nero la mano entra un po’ di più nella tastiera.', ORIG),
  su('Scala di Sol, mano sinistra', mel('G2 A2 B2 C3 | D3 E3 F#3 G3 | G3 F#3 E3 D3 | C3 B2 A2 G2', '5432 1321 1231 2345'), 56,
    'Stesse dita della scala di Do. Il Fa♯ è del 2.', ORIG),
  sc('Perché nella scala di Sol si suona Fa♯ e non Fa?', ['Perché suoni come la scala di Do', 'Perché i neri sono più comodi', 'Perché il Fa non ha un tasto suo'],
    'Così le distanze fra le note sono le stesse della scala di Do, e il finale arriva davvero sul Sol.'),
  sp('La scala di Fa', [
    'Qui il nero è uno solo: <b>Si♭</b>.',
    'Il pollice sta scomodo sui neri, quindi la destra aspetta: 1, 2, 3, <b>4 sul Si♭</b>, poi il pollice passa sul Do. Finisci con 2, 3, 4.',
    'La scelta delle dita si chiama <b>diteggiatura</b>.'],
    { ...kb('F4', 'F5', { F4: 1, G4: 2, A4: 3, Bb4: 4, C5: 1, D5: 2, E5: 3, F5: 4 }), audio: son('F4 G4 A4 Bb4 C5 D5 E5 F5h', 100) }),
  su('Scala di Fa, mano destra', mel('F4 G4 A4 Bb4 | C5 D5 E5 F5 | F5 E5 D5 C5 | Bb4 A4 G4 F4', '1234 1234 4321 4321'), 56,
    'In discesa, dopo il pollice sul Do, il 4 scavalca e va sul Si♭.', ORIG),
  su('Scala di Fa, mano sinistra', mel('F2 G2 A2 Bb2 | C3 D3 E3 F3 | F3 E3 D3 C3 | Bb2 A2 G2 F2', '5432 1321 1231 2345'), 56,
    'La sinistra non cambia niente: 5, 4, 3, 2, 1, 3, 2, 1. Il Si♭ capita al 2.', ORIG),
  sc('Scala di Fa, mano destra, salendo: dopo quale dito passa il pollice?', ['Dopo il 4', 'Dopo il 3', 'Dopo il 5'],
    'Il 4 suona il Si♭, poi il pollice prende il Do, che è bianco.')
] }
] },

/* ───────────────────────── 7. LEGGERE MEGLIO ───────────────────────── */
{ id: 'leggere-meglio', titolo: 'Leggere meglio', desc: 'Tutte le note, crome e legature, piano e forte, un diesis o un bemolle', livello: 'avanzato', lezioni: [

{ id: 'sopra-sotto-righe', titolo: 'Sopra e sotto le righe', passi: [
  sp('Il resto del pentagramma', [
    'In chiave di sol conosci le note dal Do centrale al La. Si continua a salire, un gradino alla volta.',
    'Il Si è sulla riga di mezzo, il Do acuto nello spazio sopra. In cima c’è il Fa sulla quinta riga, e il Sol appena sopra.'],
    { ...pent(['A4', 'B4', 'C5', 'D5', 'E5', 'F5', 'G5'], { nomi: true }), audio: son('A4 B4 C5 D5 E5 F5 G5h', 100) }),
  le(['B4', 'C5', 'D5', 'E5', 'F5']),
  sp('Le righe in più', [
    'Quando le cinque righe finiscono, ogni nota si porta la sua piccola riga: è il <b>taglio addizionale</b>.',
    'Il Do centrale ne ha uno. Il Si sotto sta appeso a quel taglio. Il La ancora sotto ne vuole due. In alto, il La acuto ne ha uno. Il Si acuto ci sta seduto sopra.'],
    { ...pent(['C4', 'B3', 'A3', 'A5', 'B5'], { nomi: true }), audio: son('C4 B3 A3h A5 B5h', 80) }),
  le(['G5', 'A5', 'B5', 'C4', 'B3']),
  ta('Leggi e suona, dalla prima nota all’ultima', ['C4', 'B3', 'A3'], { da: 'A3', a: 'G4', ...pent(['C4', 'B3', 'A3']), perche: 'Do centrale, poi due gradini in giù: Si e La.' }),
  sc('In chiave di sol, quanti tagli addizionali ha il La, due gradini sotto il Do centrale?', ['Due', 'Uno', 'Nessuno'],
    'Il primo taglio è quello del Do, il secondo passa in mezzo al La.'),
  sp('Anche in chiave di basso', [
    'Sopra il Sol: il La sulla riga più alta, il Si appena sopra, il <b>Do centrale</b> su un taglio addizionale.',
    'Sotto il Do: il Si sulla seconda riga, il La nel primo spazio, il Sol sulla riga più bassa.'],
    { ...pentFa(['G2', 'A2', 'B2', 'G3', 'A3', 'B3', 'C4'], { nomi: true }), audio: son('G2 A2 B2h G3 A3 B3 C4h', 100) }),
  le(['G2', 'A2', 'B2', 'A3', 'B3', 'C4'], 'fa'),
  sc('Il Do centrale in chiave di basso: dove si scrive?', ['Sopra le righe, su un taglio', 'Sotto le righe, su un taglio', 'Sulla riga di mezzo'],
    'È a metà strada fra i due pentagrammi: sotto quello della destra, sopra quello della sinistra.'),
  su('In alto', mel('G5 A5 G5 E5 | C5 D5 E5h | G5 A5 G5 E5 | D5 E5 C5h', '4543 123 4543 231'), 72,
    'Leggi le note, non solo i nomi. Dita: Do 1, Re 2, Mi 3, Sol 4, La 5.', ORIG)
] },

{ id: 'crome-legature', titolo: 'Crome, semicrome, legature', passi: [
  sp('Contare le crome', [
    'Due crome stanno in un battito. Quando sono vicine, le codine diventano una <b>barra</b> che le unisce.',
    'Per contarle di’ “uno e due e”: il numero sulla prima, la “e” sulla seconda.'],
    { ...rit(['e', 'e', 'q', 'e', 'e', 'q']), audio: { ritmo: ['e', 'e', 'q', 'e', 'e', 'q'], bpm: 70, clic: true } }),
  ri('Batti contando “uno e due, tre e quattro”', ['e', 'e', 'q', 'e', 'e', 'q'], 70, 'Ogni coppia di crome riempie un battito preciso.'),
  su('London Bridge', mel(LONDRA, '4543 234 123 234 4543 234 14 21'), 80,
    'Semiminima col punto e croma: conta “uno, due e”. La croma cade sulla “e” del due.', 'Canzone popolare inglese'),
  sp('La semicroma', [
    'Due codine, o due barre: è la <b>semicroma</b>. Dura un quarto di battito.',
    'Ne stanno quattro in un battito. Per sentirle di’ “pa-ta-pa-ta”.'],
    { ...rit(['s', 's', 's', 's', 'e', 'e', 'h']), audio: { ritmo: ['s', 's', 's', 's', 'e', 'e', 'h'], bpm: 60, clic: true } }),
  ri('Quattro semicrome, una semiminima, una minima', ['s', 's', 's', 's', 'q', 'h'], 60, 'Le quattro semicrome finiscono proprio dove comincia il secondo battito.'),
  ab('Quanto dura ogni nota?', [[segno('h'), '2 battiti'], [segno('q'), '1 battito'], [segno('e'), 'mezzo battito'], [segno('s'), 'un quarto di battito']], { perche: 'Ogni volta la durata si dimezza.' }),
  sp('Due archetti diversi', [
    'Un archetto fra due note <b>uguali</b> è la <b>legatura di valore</b>: suoni la prima e la tieni anche per la durata della seconda.',
    'Un archetto sopra note <b>diverse</b> è la <b>legatura di portamento</b>: suonale legate, come un filo unico.']),
  sc('Due minime sullo stesso Do, unite da una legatura di valore. Come suonano?', [{ audio: son('C4w', 80) }, { audio: son('C4h C4h', 80) }],
    'Si suona una volta sola e si tiene per due più due battiti.'),
  sc('Una minima è legata a una semiminima uguale. Quanti battiti dura il suono?', ['Tre', 'Due', 'Quattro'],
    'Due battiti più uno: con la legatura di valore le durate si sommano.'),
  sc('Un archetto sta sopra Do, Re e Mi. Che cosa vuol dire?', ['Suonali legati', 'Suona solo il Do', 'Ripetili due volte'],
    'Le note sono diverse, quindi è una legatura di portamento.')
] },

{ id: 'piano-forte', titolo: 'Piano, forte, staccato', passi: [
  sp('Uno strumento con due aggettivi', [
    'Il nome dice tutto: può suonare <b>piano</b>, cioè leggero, e <b>forte</b>. Sullo spartito, il foglio con la musica, trovi <b>p</b> e <b>f</b>.',
    'In mezzo c’è <b>mf</b>, mezzo forte: il volume di una voce che parla.'],
    { audio: colori('C4 E4 G4 E4 C4h | C4 E4 G4 E4 C4h', 100, i => i < 5 ? 1 : .2) }),
  sc('Senti la stessa frase due volte. Com’è la seconda?', ['Più piano', 'Più forte', 'Uguale'],
    'Le note sono le stesse, cambia solo il volume.', { audio: colori('G4 F4 E4 D4 C4h | G4 F4 E4 D4 C4h', 100, i => i < 5 ? 1 : .2) }),
  sp('Come si fa', [
    'Il volume dipende da <b>quanto veloce scende il tasto</b>. Premere dopo non serve a niente.',
    'Per il forte lascia cadere il peso del braccio. Per il piano scendi lentamente, ma fino in fondo.',
    'Alcune tastiere elettroniche semplici suonano sempre allo stesso volume.']),
  pr('Un’onda', [
    'Mano destra in posizione di Do. Sali da Do a Sol sempre più forte: è un <b>crescendo</b>. Torna giù sempre più piano: è un <b>diminuendo</b>.'],
    ['Il Sol è la nota più forte, i due Do sono i più leggeri.'],
    ['Accelerare mentre cresci: cambia il volume, non la velocità.'], 60, { metro: { bpm: 60, bar: 4 }, audio: colori('C4 D4 E4 F4 | G4 F4 E4 D4 | C4w', 80, i => [.2, .36, .55, .78, 1, .75, .5, .32, .18][i]) }),
  ab('Che cosa vogliono dire?', [['p', 'piano, leggero'], ['mf', 'mezzo forte'], ['f', 'forte'], ['crescendo', 'sempre più forte'], ['diminuendo', 'sempre più piano']]),
  sp('Lo staccato', [
    'Il contrario di legato è <b>staccato</b>: note corte, con un po’ di silenzio dopo ognuna.',
    'Si scrive con un puntino <b>sopra o sotto</b> la nota. Attenzione: il punto <b>accanto</b> alla nota invece la allunga.'],
    { audio: { seq: [...colori('C4 D4 E4 F4 | G4h rh', 100, () => .9).seq, ...colori('C4 D4 E4 F4 | G4h', 100, () => .9, .22).seq], bpm: 100, strum: 'piano' } }),
  sc('Come sono suonate queste note?', ['Staccate', 'Legate'],
    'Ogni nota è corta e dopo si sente un piccolo silenzio.', { audio: colori('G4 E4 G4 E4 | F4 D4 C4', 100, () => .9, .22) }),
  sc('Dove si scrive il puntino dello staccato?', ['Sopra o sotto la nota', 'Accanto alla nota', 'All’inizio della riga'],
    'Accanto alla nota ci sta il punto che la allunga della metà.'),
  pr('Due tocchi', [
    'Suona Do, Re, Mi, Fa, Sol legato. Poi le stesse note staccato: il dito rimbalza via dal tasto, come se scottasse.',
    'Il polso resta morbido.'],
    ['Si sente bene la differenza fra le due volte.'],
    ['Suonare lo staccato sempre forte: può essere anche piano.', 'Alzare tutto il braccio: basta un piccolo rimbalzo.'], 60, { metro: { bpm: 66, bar: 4 } }),
  su('L’eco, forte e piano', mel('C4 E4 G4 E4 | F4 D4 C4h | C4 E4 G4 E4 | F4 D4 C4h', '1353 421 1353 421'), 72,
    'La prima volta forte, la seconda piano, come un’eco. L’app segue le note: il volume giudicalo tu.', ORIG)
] },

{ id: 'segni-in-chiave', titolo: 'Un diesis o un bemolle', passi: [
  sp('La casa del brano', [
    'Se un brano usa le note della scala di Sol e si riposa sul Sol, è <b>in Sol maggiore</b>. Questa è la sua <b>tonalità</b>.',
    'Quasi tutto quello che hai suonato finora era in Do maggiore.'], { audio: son('D4 G4 F#4 G4 | A4 F#4 G4h', 90) }),
  sp('Un segno per tutti', [
    'In Sol maggiore ogni Fa è un Fa♯. Invece di scriverlo ogni volta, si mette il diesis una volta sola, accanto alla chiave.',
    'È l’<b>armatura di chiave</b> e vale per <b>tutti i Fa</b> del rigo, alti e bassi.'],
    { ...pent(['G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F5', 'G5'], { tono: 1 }), audio: son('G4 A4 B4 C5 D5 E5 F#5 G5h', 100) }),
  sc('C’è un diesis in chiave. Quale tasto suoni?', ['Fa♯', 'Fa', 'Sol♯'],
    'La nota è un Fa, e il diesis in chiave alza tutti i Fa.', pent(['F4'], { tono: 1 })),
  ta('Leggi e suona, attento al segno in chiave', ['G4', 'F#4', 'E4', 'D4'], { ...pent(['G4', 'F4', 'E4', 'D4'], { tono: 1 }), perche: 'Sol, Fa♯, Mi, Re: il diesis in chiave vale anche per il Fa in basso.' }),
  su('Aura Lee, l’inizio', mel(`${AURA} | ${AURA}`, '1434 525 4323 4 1434 525 4323 4'), 84,
    'Cinque dita: Re 1, Mi 2, Fa♯ 3, Sol 4, La 5. Qui il diesis è scritto accanto alle note per aiutarti.', 'George R. Poulton, 1861'),
  sp('Un bemolle: Fa maggiore', [
    'Un bemolle in chiave vuol dire <b>Fa maggiore</b>: tutti i Si diventano Si♭.',
    'Stesse note scritte, tasto diverso: qui il quarto suono è un Si♭.'],
    { ...pent(['F4', 'G4', 'A4', 'B4', 'C5'], { tono: -1 }), audio: son('F4 G4 A4 Bb4 C5h', 90) }),
  su('Inno alla gioia in Fa', mel(GIOIAFA, '3345 5432 1123 322 3345 5432 1123 211'), 80,
    'Pollice sul Fa, 4 sul Si♭. Le dita sono quelle che conosci: cambia solo il punto di partenza.', BEET),
  sc('Un bemolle in chiave: quale nota cambia?', ['Il Si', 'Il Fa', 'Il Mi'],
    'Il bemolle sta sulla riga di mezzo, quella del Si.', pent(['F4', 'A4', 'C5'], { tono: -1 })),
  sp('Il bequadro', [
    'Il <b>bequadro</b> (♮) cancella un diesis o un bemolle: si torna al tasto bianco.',
    'Un diesis scritto accanto a una nota, e non in chiave, vale solo fino alla fine della battuta.'], segno('bequadro')),
  ab('Che cosa fa ogni segno?', [[segno('diesis'), 'alza di un tasto'], [segno('bemolle'), 'abbassa di un tasto'], [segno('bequadro'), 'cancella il segno'], ['un diesis in chiave', 'Sol maggiore'], ['un bemolle in chiave', 'Fa maggiore']])
] }
] },

/* ───────────────────────── 8. ACCORDI VERI ───────────────────────── */
{ id: 'accordi-vicini', titolo: 'Accordi che si muovono poco', desc: 'I rivolti, i cambi vicini, la settima di dominante e i bassi', livello: 'avanzato', lezioni: [

{ id: 'rivolti', titolo: 'I rivolti', passi: [
  sp('Stesse note, altro ordine', [
    'Do maggiore è fatto di Do, Mi, Sol. Finora in basso c’era sempre il Do: è la <b>posizione fondamentale</b>.',
    'Se in basso metti il Mi o il Sol, l’accordo è ancora Do maggiore, ma è un <b>rivolto</b>.'],
    { audio: acc(66, ['C4+E4+G4', 2], ['E4+G4+C5', 2], ['G4+C5+E5', 3]) }),
  sp('Il primo rivolto', [
    'Prendi il Do dal basso e portalo in alto, un’ottava sopra: resta <b>Mi, Sol, Do</b>.',
    'È il <b>primo rivolto</b>. Mano destra: dita 1, 2, 5.'],
    { ...kb('C4', 'E5', { E4: 1, G4: 2, C5: 5 }), audio: acc(66, ['C4+E4+G4', 2], ['E4+G4+C5', 3]) }),
  ta('Tocca il primo rivolto di Do maggiore, dal basso', ['E4', 'G4', 'C5'], { a: 'E5', perche: 'Mi in basso, poi Sol, poi il Do acuto.' }),
  sp('Il secondo rivolto', [
    'Ora porta in alto anche il Mi: resta <b>Sol, Do, Mi</b>.',
    'È il <b>secondo rivolto</b>. Mano destra: dita 1, 3, 5.'],
    { ...kb('C4', 'E5', { G4: 1, C5: 3, E5: 5 }), audio: acc(66, ['E4+G4+C5', 2], ['G4+C5+E5', 3]) }),
  ta('Tocca il secondo rivolto di Do maggiore, dal basso', ['G4', 'C5', 'E5'], { a: 'E5', perche: 'Sol in basso, poi Do, poi Mi.' }),
  pr('La scaletta dell’accordo', [
    'Con la destra: posizione fondamentale, primo rivolto, secondo rivolto, poi indietro. Quattro clic per ogni accordo.',
    'Dita: 1 3 5, poi 1 2 5, poi 1 3 5.'],
    ['La mano è già sopra l’accordo nuovo prima dell’“uno”.', 'Le tre note partono insieme.'],
    ['Usare sempre 1 3 5: nel primo rivolto il 2 sul Sol è più comodo.'], 90, { metro: { bpm: 56, bar: 4 }, audio: acc(66, ['C4+E4+G4', 2], ['E4+G4+C5', 2], ['G4+C5+E5', 2], ['E4+G4+C5', 2], ['C4+E4+G4', 3]) }),
  su('I rivolti, una nota alla volta', mel('C4 E4 G4h | E4 G4 C5h | G4 C5 E5h | E4 G4 C5h | C4 E4 G4h | C4w', '135 125 135 125 135 1'), 69,
    'Sulla nota lunga prepara già il pollice per il rivolto dopo.', ORIG),
  sc('Quale nota sta in basso nel primo rivolto di Do maggiore?', ['Il Mi', 'Il Do', 'Il Sol'],
    'Il Do è salito in alto, quindi la più bassa è la nota di mezzo, il Mi.'),
  sc('Un accordo ha, dal basso, Sol, Do, Mi. Che accordo è?', ['Do maggiore', 'Sol maggiore', 'La minore'],
    'Le note sono quelle di Do maggiore: l’ordine non cambia il nome.'),
  ab('Do maggiore: quali note, dal basso?', [['posizione fondamentale', 'Do, Mi, Sol'], ['primo rivolto', 'Mi, Sol, Do'], ['secondo rivolto', 'Sol, Do, Mi']])
] },

{ id: 'cambi-vicini', titolo: 'Cambi vicini', passi: [
  sp('Meno strada', [
    'Nel giro Do, La minore, Fa, Sol la mano saltava ogni volta. Con i rivolti, ogni dito va al tasto più vicino.',
    'Senti la differenza: prima a salti, poi con le note vicine.'],
    { audio: acc(92, ['C4+E4+G4', 2], ['A4+C5+E5', 2], ['F4+A4+C5', 2], ['G4+B4+D5', 3], ['C4+E4+G4', 2], ['C4+E4+A4', 2], ['C4+F4+A4', 2], ['B3+D4+G4', 3]) }),
  sp('Da Do a La minore', [
    'Parti da Do, Mi, Sol. Sposta solo la nota in alto, dal Sol al La: <b>Do, Mi, La</b>.',
    'È La minore, primo rivolto. Dita 1, 2, 5.'],
    { ...kb('C4', 'B4', { C4: 1, E4: 2, A4: 5 }), audio: acc(66, ['C4+E4+G4', 2], ['C4+E4+A4', 3]) }),
  ta('Tocca La minore vicino a Do, dal basso: Do, Mi, La', ['C4', 'E4', 'A4'], { perche: 'Do e Mi non si muovono: solo il Sol è diventato La.' }),
  sp('Fa e Sol, lì vicino', [
    'Fa: <b>Do, Fa, La</b>, dita 1, 3, 5. Il pollice resta sul Do.',
    'Sol: <b>Si, Re, Sol</b>, dita 1, 2, 5. Il pollice scende di un tasto, sul Si.'],
    { ...pent([['C4', 'E4', 'G4'], ['C4', 'E4', 'A4'], ['C4', 'F4', 'A4'], ['B3', 'D4', 'G4']].map(n => [n, 'w']), { nomi: true }), audio: acc(72, ['C4+F4+A4', 2], ['B3+D4+G4', 3]) }),
  ta('Tocca Fa vicino, dal basso: Do, Fa, La', ['C4', 'F4', 'A4'], { perche: 'È Fa maggiore con il Do in basso: secondo rivolto.' }),
  ta('Tocca Sol vicino, dal basso: Si, Re, Sol', ['B3', 'D4', 'G4'], { da: 'G3', a: 'B4', perche: 'È Sol maggiore con il Si in basso: primo rivolto.' }),
  sc('Da Do (Do, Mi, Sol) a La minore (Do, Mi, La): quante note cambiano?', ['Una', 'Due', 'Tre'],
    'Solo quella in alto: dal Sol al La.'),
  pr('Il giro senza salti', [
    'Mano destra, quattro clic per accordo: Do, La minore, Fa, Sol. Poi da capo.',
    'Dita: 1 3 5, 1 2 5, 1 3 5, 1 2 5.'],
    ['Il pollice si sposta solo per il Sol, di un tasto.', 'Le dita che non cambiano nota restano vicine al tasto.'],
    ['Alzare tutta la mano a ogni cambio.'], 90, { metro: { bpm: 56, bar: 4 }, audio: acc(84, ['C4+E4+G4', 4], ['C4+E4+A4', 4], ['C4+F4+A4', 4], ['B3+D4+G4', 4], ['C4+E4+G4', 4]) }),
  su('Il giro senza salti, spezzato', mel('C4 E4 G4 E4 | C4 E4 A4 E4 | C4 F4 A4 F4 | B3 D4 G4 D4 | C4w', '1353 1252 1353 1252 1'), 76,
    'Do, La minore, Fa, Sol e di nuovo Do, una nota alla volta. Il pollice lascia il Do solo per scendere sul Si.', ORIG),
  pr('Con i bassi della sinistra', [
    'La sinistra suona il nome dell’accordo, in basso: Do, La, Fa, Sol. Sta ferma: mignolo sul Fa, 4 sul Sol, 3 sul La, pollice sul Do.',
    'La destra suona gli accordi vicini.'],
    ['Le due mani arrivano insieme sull’“uno”.', 'Con il basso giusto ogni accordo suona pieno, anche se è un rivolto.'],
    ['Suonare sempre il Do a sinistra perché a destra il pollice sta sul Do.'], 120, { metro: { bpm: 56, bar: 4 }, audio: mani('C4+E4+G4w | C4+E4+A4w | C4+F4+A4w | B3+D4+G4w | C4+E4+G4w', 'C3w | A2w | F2w | G2w | C3w', 84) })
] },

{ id: 'settima-dominante', titolo: 'La settima di dominante', passi: [
  sp('Un accordo di quattro note', [
    'A Sol, Si, Re aggiungi ancora un tasto bianco sì e uno no: arriva il <b>Fa</b>.',
    'È <b>Sol settima</b> completo. In breve si scrive <b>Sol7</b>: dal Sol al Fa si contano sette note.',
    'Mano destra: dita 1, 2, 3, 5.'],
    { ...kb('F4', 'G5', { G4: 1, B4: 2, D5: 3, F5: 5 }), audio: acc(66, ['G4+B4+D5', 2], ['G4+B4+D5+F5', 3]) }),
  ta('Tocca le quattro note di Sol7, dal basso', ['G4', 'B4', 'D5', 'F5'], { da: 'F4', a: 'G5', perche: 'Sol, Si, Re e in più il Fa.' }),
  sp('Perché vuole tornare a Do', [
    'Dentro Sol7, il Si spinge verso il Do, il tasto accanto. Il Fa spinge verso il Mi, il tasto accanto dall’altra parte.',
    'Il Sol è la quinta nota della scala di Do, detta <b>dominante</b>. Per questo Sol7 è la <b>settima di dominante</b> di Do.'],
    { audio: acc(60, ['B4+F5', 2], ['C5+E5', 3], ['G4+B4+D5+F5', 2], ['G4+C5+E5', 3]) }),
  sc('Senti tre accordi. Come finisce?', ['In sospeso', 'A riposo'],
    'Si ferma su Sol7, che aspetta ancora il Do.', { audio: acc(66, ['C4+E4+G4', 2], ['C4+F4+A4', 2], ['B3+F4+G4', 3]) }),
  sp('La versione comoda, a destra', [
    'Con la sinistra conosci già Si, Fa, Sol. Funziona anche a destra, partendo da Do maggiore.',
    'Il pollice scende sul Si, il 4 va sul Fa, il mignolo resta sul Sol.'],
    { ...kb('A3', 'B4', { B3: 1, F4: 4, G4: 5 }), audio: acc(66, ['C4+E4+G4', 2], ['B3+F4+G4', 2], ['C4+E4+G4', 3]) }),
  pr('Tensione e riposo', [
    'Mano destra: Do per quattro clic, Sol7 comodo per quattro clic, Do per quattro clic.',
    'Poi aggiungi la sinistra: un Do grave sotto Do, un Sol grave sotto Sol7.'],
    ['Quando torna il Do senti che si è chiuso un discorso.'],
    ['Perdere il Sol del mignolo mentre il pollice si allunga.'], 90, { metro: { bpm: 56, bar: 4 }, audio: mani('C4+E4+G4w | B3+F4+G4w | C4+E4+G4w', 'C3w | G2w | C3w', 76) }),
  su('Do e Sol7, spezzati', mel('C4 E4 G4 E4 | B3 F4 G4 F4 | B3 F4 G4 F4 | C4 E4 G4 E4 | C4w', '1353 1454 1454 1353 1'), 76,
    'Ascolta come il Fa scende sul Mi e il Si sale sul Do.', ORIG),
  sp('Ogni tonalità ha la sua', [
    '<b>Do7</b> è Do, Mi, Sol, Si♭ e porta a Fa. <b>Re7</b> è Re, Fa♯, La, Do e porta a Sol.',
    'La regola è una: si parte dalla quinta nota della scala in cui vuoi arrivare.'],
    { audio: acc(66, ['C4+E4+G4+Bb4', 2], ['C4+F4+A4', 3], ['D4+F#4+A4+C5', 2], ['D4+G4+B4', 3]) }),
  ta('Tocca Do7, dal basso: Do, Mi, Sol, Si♭', ['C4', 'E4', 'G4', 'Bb4'], { perche: 'Do maggiore più il Si♭: vuole andare a Fa.' }),
  ab('Dove porta ogni settima di dominante?', [['Sol7', 'Do'], ['Do7', 'Fa'], ['Re7', 'Sol']])
] },

{ id: 'basso-albertino', titolo: 'Bassi, accordi e Mozart', passi: [
  sp('Prima il basso, poi l’accordo', [
    'Un accompagnamento leggero: la nota bassa sull’“uno”, le altre due insieme sul “tre”.',
    'In Do: Do con il 5, poi Mi e Sol con 3 e 1. In Fa: Do, poi Fa e La con 2 e 1. In Sol7: Si, poi Fa e Sol con 2 e 1.'],
    { audio: acc(92, ['C3', 2], ['E3+G3', 2], ['C3', 2], ['F3+A3', 2], ['B2', 2], ['F3+G3', 2], ['C3', 2], ['E3+G3', 2]) }),
  pr('Basso, accordo', [
    'Mano sinistra: Do, Fa, Sol7, Do, una battuta ciascuno. Basso sull’“uno”, accordo sul “tre”.',
    'Il mignolo si muove pochissimo: Do, Do, Si, Do.'],
    ['Il basso è un po’ più pesante dell’accordo.'],
    ['Suonare forte l’accordo: è solo un riempimento.'], 60, { metro: { bpm: 66, bar: 4 }, audio: acc(76, ['C3', 2], ['E3+G3', 2], ['C3', 2], ['F3+A3', 2], ['B2', 2], ['F3+G3', 2], ['C3', 2], ['E3+G3', 2]) }),
  sp('Il basso albertino, di nuovo', [
    'Lo conosci in Do: la più bassa, la più alta, quella di mezzo, la più alta. In crome suona molto più leggero.',
    'Funziona con ogni accordo. Con il Do in basso, Fa diventa Do, La, Fa, La.'],
    { ...pentFa(['C3', 'G3', 'E3', 'G3', 'C3', 'A3', 'F3', 'A3'].map(n => [n, 'e']), { nomi: true, tempo: '4/4' }), audio: son(`${ALB_DO} ${ALB_DO} | ${ALB_FA} ${ALB_FA}`, 88) }),
  or('Ascolta il basso albertino di Fa, con il Do in basso', ['Do', 'La', 'Fa', 'La'], { extra: ['Sol'], audio: son('C3 A3 F3 A3', 92), perche: 'Bassa, alta, media, alta: Do, La, Fa, La.' }),
  su('Basso albertino su tre accordi', mel(`${ALB_DO} ${ALB_DO} | ${ALB_FA} ${ALB_FA} | ${ALB_SOL} ${ALB_SOL} | ${ALB_DO} C3h`, '51315131 51215121 51215121 5131 5'), 52,
    'Do, Fa, Sol7, Do. Il polso ondeggia un po’, le dita restano vicine ai tasti.', ORIG),
  sc('Nel basso albertino, quale nota dell’accordo arriva per prima?', ['La più bassa', 'La più alta', 'Quella di mezzo'],
    'Poi vengono la più alta, quella di mezzo e ancora la più alta.'),
  su('Sonata K 545: la melodia', mel(MOZ, '135 1232 435 321'), 76,
    ['Una <b>sonata</b> è un brano in più parti per uno o due strumenti. K 545 è il suo numero nel catalogo di Mozart, che la scrisse per chi comincia.', 'Qui è un’ottava più in basso. Nella seconda battuta ci sono due semicrome: non correre.'], MOZART),
  su('Sonata K 545: la sinistra', mel(MOZS, '51315131 41215131 51215131 51315131'), 52,
    'Basso albertino quasi sempre uguale: cambiano solo poche note. Nella seconda battuta il Re è del 4.', 'Mozart, accompagnamento originale un’ottava sotto'),
  pr('Mozart a due mani', [
    'Una battuta alla volta, lentissimo. Ogni nota della destra cade insieme a una croma della sinistra, tranne la seconda semicroma.',
    'Poi unisci le battute a due a due.'],
    ['La sinistra scorre uguale, anche sotto le note lunghe.', 'La melodia si sente sopra.'],
    ['Fermare la sinistra quando la destra ha le semicrome: qui rallenta tutte e due.'], 120, { audio: mani(MOZ, MOZS, 88) })
] }
] },

/* ───────────────────────── 9. STILI ───────────────────────── */
{ id: 'stili-piano', titolo: 'Quattro stili', desc: 'Valzer, ballata, blues di dodici battute e boogie', livello: 'avanzato', lezioni: [

{ id: 'valzer', titolo: 'Il valzer', passi: [
  sp('Uno, due, tre', [
    'Nel <b>valzer</b> ogni battuta ha tre battiti: si scrive 3/4 e si legge <b>tre quarti</b>. Il primo è il più pesante.',
    'La minima col punto dura tre battiti: riempie la battuta da sola.'],
    { ...rit(['q', 'q', 'q', 'h.'], { tempo: '3/4' }), audio: { ritmo: ['q', 'q', 'q', 'h.'], bpm: 100, clic: true, tempo: '3/4' } }),
  ri('Batti in tre: lunga, corta, poi tre corte', ['h', 'q', 'q', 'q', 'q'], 84, 'Due più uno, poi uno più uno più uno: ogni battuta fa tre.', { tempo: '3/4' }),
  sp('Um-pa-pa', [
    'La sinistra fa quasi tutto il valzer: il basso sull’“uno”, l’accordo leggero sul “due” e sul “tre”.',
    'Usi le forme che conosci: Do, poi Mi e Sol. Per Sol7: Si, poi Fa e Sol.'],
    { audio: mani('rh. | rh. | rh. | rh. | rh.', `${V_DO} | ${V_SOL} | ${V_DO} | ${V_SOL} | C3 E3+G3h`, 132) }),
  pr('La sinistra del valzer', [
    'Do con il 5, poi due volte Mi e Sol con 3 e 1. Quattro battute.',
    'Poi Si con il 5 e due volte Fa e Sol con 2 e 1. Alterna.'],
    ['Il basso è pieno, i due accordi sono piccoli e leggeri.'],
    ['Tenere giù gli accordi: rimbalzano, quasi staccati.', 'Un “due” in ritardo: prepara le dita mentre suona il basso.'], 90, { metro: { bpm: 96, bar: 3 } }),
  sc('Quanti battiti ha ogni battuta in questo accompagnamento?', ['Tre', 'Quattro', 'Due'],
    'Un basso e due accordi: um, pa, pa.', { audio: mani('rh. | rh. | rh. | rh.', `${V_DO} | ${V_SOL} | ${V_SOL} | ${V_DO}`, 126) }),
  su('Ach, du lieber Augustin', mel(AUGUSTIN, '4543 211 511 211 4543 211 511 4'), 100,
    'Pollice sul Do acuto, 5 sul La. Per il Re la mano scende: 5 sul Re, pollice sul Sol. L’ultimo Do è del 4.', { brano: 'Canzone popolare viennese', ...TRE }),
  ta('Tocca la sinistra del valzer in Sol7: il basso, poi le due note dell’accordo', ['B2', 'F3', 'G3'], { da: 'A2', a: 'C4', perche: 'Si in basso, poi Fa e Sol, che nel valzer suoni insieme.' }),
  pr('Il valzer a due mani', [
    'La sinistra: Do, Do, Sol7, Do, e ancora Do, Do, Sol7, Do. Una battuta ciascuno.',
    'Prima solo i bassi con la melodia. Quando va, aggiungi i “pa-pa”.'],
    ['Potresti ballarci: il tempo non si ferma mai.'],
    ['Suonare gli accordi forti come la melodia.'], 120, { audio: mani(AUGUSTIN, AUGUSTINS, 120) }),
  sc('Nel valzer, che cosa suona la sinistra sull’“uno”?', ['Il basso', 'L’accordo', 'Niente'],
    'Il basso appoggia il primo battito, gli accordi rispondono sul due e sul tre.')
] },

{ id: 'ballata', titolo: 'La ballata', passi: [
  sp('Lenta e larga', [
    'Una <b>ballata</b> è una canzone lenta. Al pianoforte la sinistra riempie lo spazio con gli accordi spezzati.',
    'Senti: la melodia è semplice, il movimento sta sotto.'],
    { audio: mani(BALLATA.split(' | ').slice(0, 4).join(' | '), BALLATAS.split(' | ').slice(0, 4).join(' | '), 80, { pedale: 4 }) }),
  or('Ascolta i quattro bassi e mettili in ordine. Il primo è Do', ['Do', 'Sol', 'La', 'Fa'], { audio: son('C3h G2h A2h F2h', 84), perche: 'Do, Sol, La minore, Fa: uno dei giri più usati nelle canzoni.' }),
  sp('La mano aperta', [
    'La sinistra non usa la nota di mezzo dell’accordo, ma una forma larga: <b>Do, Sol, Do</b>, da un’ottava all’altra.',
    'Dita 5, 2, 1. La stessa forma va bene su Sol, La e Fa.'],
    { ...kb('C3', 'C4', { C3: 5, G3: 2, C4: 1 }), audio: son('C3 G3 C4 G3 | C3 G3 C4 G3', 92) }),
  ta('Tocca la mano aperta di La: La, Mi, La', ['A2', 'E3', 'A3'], { da: 'A2', a: 'C4', perche: 'Il mignolo sul La grave, il 2 sul Mi, il pollice sul La un’ottava sopra.' }),
  su('La sinistra aperta', mel(`${AP_DO} | ${AP_SOL} | ${AP_LA} | ${AP_FA} | C3w`, '5212 5212 5212 5212 5'), 72,
    'Se l’ottava ti sembra larga, lascia andare il mignolo dopo che ha suonato: il polso accompagna le dita.', ORIG),
  sp('Il pedale', [
    'Il <b>pedale di destra</b> tiene i suoni anche quando alzi le dita. È lui che fa respirare la ballata.',
    'Si cambia a ogni accordo: su il piede quando suoni il basso nuovo, subito giù di nuovo.',
    'Se non hai il pedale, tieni giù le dita un po’ più a lungo.'],
    { audio: mani('rw | rw', `${AP_DO} | ${AP_SOL}`, 72, { pedale: 4 }) }),
  sc('Quando si cambia il pedale in una ballata?', ['A ogni cambio di accordo', 'A ogni nota', 'Mai, resta sempre giù'],
    'Se resta giù, gli accordi si mescolano e il suono diventa confuso.'),
  su('Ballata: la melodia', mel(BALLATA, '244 144 125 543 244 135 5432 1'), 72,
    'Cantabile e tranquilla. Ogni nota lunga è un respiro.', 'Melodia originale'),
  pr('Ballata a due mani', [
    'La sinistra: Do, Sol, La minore, Fa, poi Do, Sol, Fa e un Do lungo. Una battuta ciascuno, una nota per battito.',
    'Prima impara la sinistra a memoria, poi appoggiaci sopra la melodia.'],
    ['La sinistra è più piano della destra.', 'A ogni accordo il suono torna pulito.'],
    ['Guardare sempre la sinistra: la sua forma non cambia, cambia solo il punto di partenza.'], 120, { audio: mani(BALLATA, BALLATAS, 100, { pedale: 4 }) }),
  sc('La mano aperta su Sol: quali note, dal basso?', ['Sol, Re, Sol', 'Sol, Si, Re', 'Sol, Do, Sol'],
    'La nota che dà il nome, la quinta nota contando da lì, e l’ottava.')
] },

{ id: 'blues-dodici', titolo: 'Il blues di dodici battute', passi: [
  sp('Dodici battute, tre accordi', [
    'Il <b>blues</b> è nato fra gli afroamericani del Sud degli Stati Uniti, verso la fine dell’Ottocento.',
    'Gira su dodici battute: quattro di Do, due di Fa, due di Do, una di Sol, una di Fa, due di Do. Poi si ricomincia.'],
    { audio: mani(['C4+E4+G4h', 'C4+E4+G4h', 'C4+E4+G4h', 'C4+E4+G4h', 'C4+F4+A4h', 'C4+F4+A4h', 'C4+E4+G4h', 'C4+E4+G4h', 'B3+D4+G4h', 'C4+F4+A4h', 'C4+E4+G4h', 'C4+E4+G4h'].join(' '), 'C3h C3h C3h C3h F2h F2h C3h C3h G2h F2h C3h C3h', 84) }),
  or('Le ultime quattro battute del giro: un accordo per battuta', ['Sol', 'Fa', 'Do', 'Do'], { perche: 'Il Sol dà la spinta, il Fa scende, il Do riporta a casa.' }),
  sp('Il basso che cammina', [
    'La sinistra suona una nota per battito, come se passeggiasse: <b>Do, Mi, Sol, La</b>. Dita 5, 3, 2, 1.',
    'Su Fa e su Sol la forma è la stessa: sposti la mano e usi le stesse dita.'],
    { ...kb('C3', 'C4', { C3: 5, E3: 3, G3: 2, A3: 1 }), audio: son(`${P_DO} | ${P_FA} | ${P_SOL} | C3w`, 120) }),
  su('Il passo su tre accordi', mel(`${P_DO} | ${P_FA} | ${P_SOL} | C3w`, '5321 5321 5321 5'), 80,
    'Il mignolo cerca Do, poi Fa grave, poi Sol grave. Le altre dita vengono da sole.', ORIG),
  su('Blues: tutto il giro', mel(BLUES, `${'5321'.repeat(11)} 535`), 88,
    'Dodici battute. Conta ad alta voce a quale battuta sei.', BASSA),
  sp('Lo swing', [
    'Nel blues due crome non sono uguali: la prima è più lunga, la seconda più corta. Dondolano: è lo <b>swing</b>.',
    'Prima senti le crome uguali, poi con lo swing.'],
    { audio: { seq: [...voci('C4e D4e E4e F4e G4e F4e E4e D4e C4h'), [null, 1], ...dondola(voci('C4e D4e E4e F4e G4e F4e E4e D4e C4h'))], bpm: 96, strum: 'piano' } }),
  sc('Quale dei due ha lo swing?', [{ audio: { seq: dondola(voci('G4e E4e G4e E4e C4e E4e G4')), bpm: 92, strum: 'piano' } }, { audio: son('G4e E4e G4e E4e C4e E4e G4', 92) }],
    'Nello swing le crome vanno a coppie: lunga e corta.'),
  su('Il riff della destra', mel(`${RIFF} | ${RIFF} | ${RIFF} | ${RISP}`, '12321 12321 12321 1234321'), 80,
    ['Un <b>riff</b> è una frase corta che si ripete. Nell’ultima battuta c’è la sua versione lunga.', 'Il Mi♭ sopra Do maggiore è una <b>nota blu</b>: stride un po’, ed è il suo bello.'], ORIG),
  sc('Nel giro di blues in Do, quale accordo arriva alla quinta battuta?', ['Fa', 'Do', 'Sol'],
    'Dopo quattro battute di Do ne vengono due di Fa.'),
  pr('Blues a due mani', [
    'La sinistra cammina, la destra ripete il riff a ogni battuta, uguale su tutti e tre gli accordi. Alla quarta e all’ottava battuta usa la versione lunga.',
    'L’esempio corre: tu parti a metà velocità.'],
    ['La sinistra non inciampa quando la destra ha le crome.', 'Arrivi alla dodicesima battuta senza perderti.'],
    ['Pensare a tutte le note insieme: impara a memoria la sinistra, poi pensa solo alla destra.'], 120, { audio: mani([RIFF, RIFF, RIFF, RISP, RIFF, RIFF, RIFF, RISP, RIFF, RIFF, RIFF, 'C4w'].join(' | '), BLUES, 146, { swing: true }) })
] },

{ id: 'boogie', titolo: 'Un boogie semplice', passi: [
  sp('La sinistra non si ferma mai', [
    'Il <b>boogie-woogie</b> è un blues veloce per pianoforte, nato negli Stati Uniti per far ballare.',
    'La sinistra ripete sempre la stessa figura: si chiama <b>ostinato</b>. Cambia solo il punto di partenza.'],
    { audio: mani(`${volte(H_DO, 4)} | ${volte(H_FA, 2)} | ${volte(H_DO, 2)}`, `${B_DO} | ${B_DO} | ${B_FA} | ${B_DO}`, 152) }),
  sp('Due battute, su e giù', [
    'Sali Do, Mi, Sol, La, tocca il <b>Si♭</b> e torna indietro.',
    'Dita 5, 3, 2, 1. Poi il 2 scavalca il pollice e prende il Si♭.'],
    { ...kb('C3', 'C4', { C3: 5, E3: 3, G3: 2, A3: 1, Bb3: 2 }), audio: son(B_DO, 120) }),
  su('La figura del boogie', mel(`${B_DO} | ${B_DO} | C3w`, '53212123 53212123 5'), 84,
    'Una nota per battito, tutte uguali. In discesa: pollice sul La, 2 sul Sol, 3 sul Mi.', ORIG),
  sc('Nella figura del boogie, quale dito della sinistra suona il Si♭?', ['Il 2, che scavalca il pollice', 'Il pollice, che si allunga', 'Il mignolo, che si sposta'],
    'Il pollice è sul La, quindi per salire ancora il 2 gli passa sopra.'),
  ta('La stessa figura partendo da Fa: Fa, La, Do, Re, Mi♭', ['F2', 'A2', 'C3', 'D3', 'Eb3'], { da: 'F2', a: 'E3', perche: 'Stessa forma e stesse dita, solo più in basso.' }),
  su('Boogie: tutto il giro', mel(BOOGIE, '53212123 53212123 53212123 53212123 5321 5321 5321 235'), 92,
    'È il giro del blues. Alla nona e alla decima battuta, su Sol e Fa, la figura sale soltanto. L’ultima scende e chiude sul Do.', BASSA),
  pr('Due colpi per nota', [
    'Nel boogie vero ogni nota si suona due volte, con lo swing: Do-Do, Mi-Mi, Sol-Sol, La-La.',
    'Prima lento e uguale, poi dondolando.'],
    ['Il polso rimbalza morbido, il braccio non si stanca.'],
    ['Irrigidirti per andare veloce: se il braccio si indurisce, rallenta di venti.'], 90, { metro: { bpm: 72, bar: 4 }, audio: { seq: dondola(voci('C3e C3e E3e E3e G3e G3e A3e A3e | Bb3e Bb3e A3e A3e G3e G3e E3e E3e | C3w')), bpm: 116, strum: 'piano' } }),
  sp('Due note per la destra', [
    'Nel blues e nel boogie di solito tutti e tre gli accordi hanno la settima. Alla destra bastano due note per accordo, dita 2 e 5.',
    'Do7: <b>Mi e Si♭</b>. Per Fa7 scendi di un tasto: <b>Mi♭ e La</b>. Per Sol7 parti da Do7 e sali di un tasto: <b>Fa e Si</b>.'],
    { audio: acc(80, ['E4+Bb4', 2], ['Eb4+A4', 2], ['E4+Bb4', 2], ['F4+B4', 2], ['E4+Bb4', 3]) }),
  ta('Tocca le due note di Do7, poi le due di Fa7: Mi, Si♭, Mi♭, La', ['E4', 'Bb4', 'Eb4', 'A4'], { perche: 'Tutte e due le note scendono di un solo tasto.' }),
  pr('Boogie a due mani', [
    'La sinistra fa l’ostinato. La destra suona le sue due note sul “due” e sul “quattro”, corte.',
    'Parti a 60 e sali piano piano.'],
    ['La sinistra va da sola, come un motore.', 'La destra cade precisa sul due e sul quattro.'],
    ['Aggiungere la destra troppo presto: prima la sinistra deve andare mentre parli.'], 120, { metro: { bpm: 60, bar: 4 }, audio: mani(`${volte(H_DO, 4)} | ${volte(H_FA, 2)} | ${volte(H_DO, 2)} | ${H_SOL} | ${H_FA} | ${H_DO} | rh E4+Bb4h`, BOOGIE, 150) })
] }
] },

/* ───────────────────────── 10. PRIMI BRANI VERI ───────────────────────── */
{ id: 'brani-veri', titolo: 'Quattro brani veri', desc: 'Brahms, Greensleeves, Petzold e Beethoven, a pezzi e poi interi', livello: 'avanzato', lezioni: [

{ id: 'ninna-nanna-brahms', titolo: 'Ninna nanna di Brahms', passi: [
  sp('La rincorsa', [
    'Johannes Brahms pubblicò questa ninna nanna nel 1868. È in tre quarti.',
    'Comincia con due crome <b>prima</b> del primo “uno”, come una rincorsa: si chiama <b>levare</b>.',
    'Per non partire nel vuoto, qui la sinistra suona due note: “uno, due”, e sul tre entra la destra.'],
    { audio: son(`C3 G3 E4e E4e | ${NINNA1} | A4 G4h`, 80) }),
  sc('Che cos’è il levare?', ['Le note prima del primo “uno”', 'L’ultima nota del brano', 'Le note della mano sinistra'],
    'È lo slancio che porta al primo battito forte.'),
  su('Ninna nanna: prima frase', mel(`C3 G3 E4e E4e | ${NINNA1} | A4 G4h`, '5111 311 312 543 32'), 72,
    'Le prime due note sono della sinistra, dita 5 e 1. Poi la destra: pollice sul Mi.', { brano: BRAHMS, ...TRE }),
  su('Ninna nanna: seconda frase', mel(`B2 G3 D4e E4e | ${NINNA2} | C5h.`, '5112 3112 312 4324 5'), 72,
    'La sinistra parte dal Si. A destra il pollice è sul Re. Verso la fine la mano sale: 4 sul Si, poi il mignolo sul Do acuto.', { brano: BRAHMS, ...TRE }),
  su('Ninna nanna: seconda parte', mel(`C3 G3 C4e C4e | ${NINNA3}`, '5111 542 321 345 411 542 321 432 1'), 72,
    'C’è un salto di un’ottava, da Do a Do: pollice e mignolo. La mano resta aperta e comoda.', { brano: BRAHMS, ...TRE }),
  sc('In una battuta di questa ninna nanna ci sono due crome e due semiminime. Tornano i conti?', ['Sì, fanno tre battiti', 'No, fanno quattro battiti', 'No, fanno due battiti'],
    'Due crome fanno un battito, più due semiminime: tre in tutto.'),
  su('Ninna nanna: tutto intero', mel(`C3 G3 E4e E4e | ${NINNA1} | A4 G4 D4e E4e | ${NINNA2} | C5h C4e C4e | ${NINNA3}`, '5111 311 312 543 3212 3112 312 4324 511 542 321 345 411 542 321 432 1'), 76,
    'Molto dolce e sempre uguale: deve far dormire qualcuno.', { brano: BRAHMS, ...TRE }),
  pr('La prima parte, due mani', [
    'La sinistra fa un valzer piano piano. Quattro battute di Do più quella d’inizio, tre di Sol7, una di Do.',
    'Do: Do, poi due volte Mi e Sol. Sol7: Si, poi due volte Fa e Sol.'],
    ['La sinistra culla, la destra canta.'],
    ['Accelerare sulle crome: sono la rincorsa, non una corsa.'], 120, { audio: mani(`rh E4e E4e | ${NINNA1} | A4 G4 D4e E4e | ${NINNA2} | C5h.`, `${volte(V_DO, 5)} | ${volte(V_SOL, 3)} | C3 E3+G3h`, 84) }),
  pr('La seconda parte, due mani', [
    'Dopo la battuta d’inizio, un accordo per battuta: Fa, Do, Sol7, Do, poi ancora Fa, Do, Sol7, Do.',
    'Fa è la forma con il Do in basso: Do, poi due volte Fa e La.'],
    ['Il cambio arriva sempre sull’“uno”.'],
    ['Fermarti a cercare Fa: il mignolo resta sul Do, si spostano solo le altre due dita.'], 120, { audio: mani(`rh C4e C4e | ${NINNA3}`, `${[V_DO, V_FA, V_DO, V_SOL, V_DO, V_FA, V_DO, V_SOL].join(' | ')} | C3 E3+G3h`, 84) })
] },

{ id: 'greensleeves-piano', titolo: 'Greensleeves', passi: [
  sp('Una melodia antica', [
    'Nessuno sa chi l’ha scritta: in Inghilterra la cantavano già alla fine del Cinquecento.',
    'La nota di casa è il La e l’accordo di casa è La minore: il brano è <b>in La minore</b>.',
    'Ha una <b>strofa</b>, che racconta, e un <b>ritornello</b>, che torna sempre uguale.'],
    { audio: son(`A2h A4 | ${VERDI_A} | ${VERDI_B} | E4h.`, 112) }),
  ta('Servono due tasti neri: tocca Fa♯, poi Sol♯', ['F#4', 'G#4'], { perche: 'Sono il primo e il secondo dei tre neri: portano al La.' }),
  su('Greensleeves: prima frase', mel(`A2h A4 | ${VERDI_A} | ${VERDI_B} | E4h.`, '51 23 454 32 123 42 323 42 1'), 80,
    'La sinistra dà il La grave, la destra parte in levare sul tre.', { brano: VERDI, ...TRE }),
  su('Greensleeves: seconda frase', mel(`A2h A4 | ${VERDI_A} | ${VERDI_C} | A2 E3 A3`, '51 23 454 32 123 431 323 1 521'), 80,
    'Comincia uguale. Verso la fine il 3 scavalca il pollice per prendere il Sol♯. Chiude la sinistra: dita 5, 2, 1.', { brano: VERDI, ...TRE }),
  sc('In quale dei due finali la melodia arriva a casa?', [{ audio: son(`G4q. A4e B4 | ${VERDI_C}`, 104) }, { audio: son(`G4q. A4e B4 | ${VERDI_B} | E4h.`, 104) }],
    'La casa è il La: uno finisce lì, l’altro resta in sospeso sul Mi.'),
  su('Greensleeves: ritornello', mel(`${VERDI_R} | ${VERDI_B} | E4h. | ${VERDI_R} | ${VERDI_C}`, '5 321 42 123 42 323 42 1 5 321 42 123 431 323 1'), 80,
    'Parte dal Sol acuto con il mignolo. Lo stesso Sol poi lo riprende il 3: così la mano può scendere. Sul Re il 4 scavalca il pollice.', { brano: VERDI, ...TRE }),
  pr('La sinistra: accordi aperti', [
    'Una nota per battito, dita 5, 2, 1. La minore: La, Mi, La. Sol: Sol, Re, Sol. Mi: Mi, Si, Mi.',
    'Due battute di La minore, due di Sol, due di La minore, due di Mi.'],
    ['Il mignolo trova la nota nuova senza rallentare.'],
    ['Suonare le tre note con lo stesso peso: la prima è la più importante.'], 90, { metro: { bpm: 80, bar: 3 }, audio: son('A2 E3 A3 | A2 E3 A3 | G2 D3 G3 | G2 D3 G3 | A2 E3 A3 | A2 E3 A3 | E2 B2 E3 | E2 B2 E3', 112) }),
  pr('La prima frase, due mani', [
    'Sotto la melodia metti gli accordi aperti che hai appena imparato, uno per battuta.',
    'Se è troppo, comincia con un solo basso lungo per battuta.'],
    ['Le crome della melodia cadono fra una nota e l’altra della sinistra.'],
    ['Far combaciare la croma con la nota dopo: conta “due e”.'], 120, { audio: mani(`rh A4 | ${VERDI_A} | ${VERDI_B} | E4h.`, 'A2h. | A2 E3 A3 | A2 E3 A3 | G2 D3 G3 | G2 D3 G3 | A2 E3 A3 | A2 E3 A3 | E2 B2 E3 | E2h.', 104) }),
  su('Greensleeves: tutto intero', mel(`A2h A4 | ${VERDI_A} | ${VERDI_B} | E4h A4 | ${VERDI_A} | ${VERDI_C} | A2 E3 A3 | ${VERDI_R} | ${VERDI_C}`, '51 23 454 32 123 42 323 42 11 23 454 32 123 431 323 1 521 5 321 42 123 431 323 1'), 84,
    'Tutta la strofa, poi il ritornello in versione breve, con il suo finale.', { brano: VERDI, ...TRE })
] },

{ id: 'minuetto-sol', titolo: 'Minuetto in Sol', passi: [
  sp('Un ballo di corte', [
    'Il <b>minuetto</b> è una danza elegante in tre quarti. Questo stava nel quaderno di musica che Bach regalò alla moglie nel 1725.',
    'Per molto tempo si è creduto che fosse di Bach. È di <b>Christian Petzold</b>.',
    'È in Sol maggiore: tutti i Fa sono Fa♯. Qui impari le sedici battute della prima parte.'],
    { audio: son(`${MIN1} | ${MIN2} | ${MIN3}`, 126) }),
  su('Minuetto in Sol: l’inizio', mel(MIN1, MIN1D), 72,
    'Mignolo sul Re, pollice sul Sol. Alla terza battuta la mano sale: pollice sul Do.', { brano: PETZOLD, ...TRE }),
  sc('Le note ripetute in fondo alle battute 2 e 4 si suonano spesso staccate. Quali sono?', ['I due Sol', 'I due Re', 'I due Mi'],
    'Dopo il Re acuto, e dopo il Sol acuto, tornano due Sol leggeri, come due passetti.', { audio: son(MIN1, 112) }),
  su('Minuetto in Sol: prima frase', mel(`${MIN1} | ${MIN2} | ${MIN3}`, `${MIN1D} ${MIN2D} 21231 2`), 76,
    'Settima battuta: il 2 scavalca il pollice per il Fa♯, poi il pollice riprende il Sol.', { brano: PETZOLD, ...TRE }),
  su('Minuetto in Sol: il finale', mel(`${MIN2} | ${MIN4}`, `${MIN2D} 23212 1`), 76,
    'La seconda frase comincia come la prima. Cambiano solo le ultime due battute, e si finisce sul Sol.', { brano: PETZOLD, ...TRE }),
  sc('La prima frase finisce sul La, la seconda sul Sol. Perché la seconda sembra finita?', ['Il Sol è la nota di casa', 'Il Sol è più lungo del La', 'Il Sol si suona più forte'],
    'Il brano è in Sol maggiore, quindi sul Sol si riposa.', { audio: son(`${MIN2} | ${MIN4}`, 120) }),
  su('Minuetto in Sol: la sinistra', mel(`${MINS1} | ${MINS2}`, '43 2 1 2 3 1 5 5 12 3 1 2 3 1 54 1'), 92,
    'Quasi sempre una nota per battuta. Scendendo dal Do, il pollice passa sotto il 3 e prende il Sol.', { brano: 'Petzold, accompagnamento semplificato', ...TRE }),
  pr('La prima frase, due mani', [
    'Due battute alla volta. La sinistra tiene la sua nota lunga mentre la destra danza.',
    'Quando otto battute vanno, prova la seconda frase: a sinistra cambia poco.'],
    ['Le note lunghe della sinistra durano tutta la battuta.', 'Le crome della destra sono tutte uguali.'],
    ['Rallentare solo nei punti difficili: scegli una velocità che va bene ovunque.'], 120, { metro: { bpm: 66, bar: 3 }, audio: mani(`${MIN1} | ${MIN2} | ${MIN3}`, MINS1, 108) }),
  su('Minuetto in Sol: tutto intero', mel(`${MIN1} | ${MIN2} | ${MIN3} | ${MIN1} | ${MIN2} | ${MIN4}`, `${MIN1D} ${MIN2D} 21231 2 ${MIN1D} ${MIN2D} 23212 1`), 80,
    'Le sedici battute della prima parte, con la destra. Nell’originale segue una seconda parte, altrettanto lunga.', { brano: PETZOLD, ...TRE })
] },

{ id: 'per-elisa', titolo: 'Per Elisa, l’inizio', passi: [
  sp('Un foglietto per Elise', [
    'Beethoven scrisse questo pezzo nel 1810. Uscì solo nel 1867, quarant’anni dopo la sua morte. Chi fosse Elise non lo sappiamo con certezza.',
    'Senti l’inizio con le due mani: si passano le note come una palla.'],
    { audio: mani(ELISAD, ELISAS, 62) }),
  sp('Tre ottavi', [
    'All’inizio c’è scritto 3/8, <b>tre ottavi</b>: ogni battuta dura tre crome, cioè sei semicrome.',
    'Il primo segno è una <b>pausa</b>: silenzio. Poi due semicrome in levare, e la battuta intera.',
    'Il Re♯ è il nero accanto al Mi. Verso la fine c’è il bequadro: torna il Re bianco.'],
    { ...pent([['rq'], ['E5', 's'], ['D#5', 's'], ['E5', 's'], ['D#5', 's'], ['E5', 's'], ['B4', 's'], ['D5', 's'], ['C5', 's']], { tempo: '3/8', bequadri: [7] }), audio: son(`rq E5s D#5s | ${E1} | A4q.`, 50) }),
  or('Ascolta il motivo, senza il levare, e metti in ordine le note', ['Mi', 'Re♯', 'Mi', 'Si', 'Re', 'Do'], { audio: son('E5s D#5s E5s B4s D5s C5', 32), extra: ['Fa'], perche: 'Il motivo dondola fra Mi e Re♯, salta giù al Si, poi Re e Do.' }),
  su('Per Elisa: il motivo', mel(`A2 E5s D#5s | ${E1} | A4q.`, '554 545243 1'), 44,
    'Al posto della pausa la sinistra suona un La grave: l’abbiamo aggiunto noi, per darti il via. Poi la destra: 5 e 4 dondolano.', { brano: ELISA, tempo: '3/8' }),
  sc('Nel motivo c’è un Re♯ e, poco dopo, un Re con il bequadro. Che cosa suoni la seconda volta?', ['Il Re bianco', 'Il Re♯ nero', 'Il Mi'],
    'Il bequadro cancella il diesis scritto prima nella stessa battuta.'),
  su('Per Elisa: le risposte', mel(`${E2} | ${E3} | ${E4} | E5q.`, '121124 521124 521154 5'), 44,
    'Una nota della destra, due della sinistra, tre della destra. Due pentagrammi: sotto suona la sinistra, dita 2 e 1.', { brano: ELISA, tempo: '3/8' }),
  sc('Dopo il motivo le mani si alternano. Che cosa suona la sinistra nella prima risposta?', ['Note di La minore', 'Note di Do maggiore', 'Note di Sol7'],
    'Suona Mi e La, e la destra continua con Do, Mi, La: è La minore spezzato.', { audio: son(`${E2} | B4e`, 40) }),
  su('Per Elisa: l’inizio', mel(`A2 E5s D#5s | ${E1} | ${E2} | ${E3} | ${E4} | ${E1} | ${E2} | ${E5} | A4q.`, '554 545243 121124 521124 521154 545243 121124 521154 3'), 48,
    'Tutto di seguito. L’ultima risposta cambia: Mi, Do, Si e finisce sul La.', { brano: ELISA, tempo: '3/8' }),
  pr('Con il basso di Beethoven', [
    'Nell’originale, insieme alla prima nota di ogni risposta la sinistra suona anche un basso grave.',
    'Le sue tre note sono <b>La, Mi, La</b>, poi <b>Mi, Mi, Sol♯</b>, poi ancora <b>La, Mi, La</b>. Dita 5, 2, 1. Prima da sole, poi con la destra.'],
    ['Il passaggio da una mano all’altra non si sente: sembra una mano sola.', 'Il volume resta basso: Beethoven all’inizio ha scritto <b>pp</b>, molto piano.'],
    ['Correre nel motivo e frenare nelle risposte: parti dalla velocità delle risposte.'], 120, { audio: mani(ELISAD, ELISAS, 50) })
] }
] }
] });
}
