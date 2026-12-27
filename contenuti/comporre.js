/* Comporre: inventare melodie, giri e canzoni. Musica originale, salvo i temi di pubblico dominio indicati nei testi.
   Regola del file: dove si può, la risposta giusta è controllata sulle stesse note che si sentono (vedi trova). */
{
const M = Musica;
const sp = (titolo, testo, altro) => ({ t: 'spiega', titolo, testo, ...altro });
const sc = (d, opz, perche, altro) => ({ t: 'scelta', d, opz, perche, ...altro });
const ab = (d, coppie, altro) => ({ t: 'abbina', d, coppie, ...altro });
const or = (d, giusto, altro) => ({ t: 'ordina', d, giusto, ...altro });
const ta = (d, note, altro) => ({ t: 'tasti', d, note: note.split(' '), da: 'C4', a: 'C5', nomi: true, ...altro });
const pr = (titolo, testo, ok, errori, sec, altro) => ({ t: 'pratica', titolo, testo, ok, errori, sec, ...altro });
const kb = (evid, altro) => ({ k: 'tastiera', da: 'C4', a: 'B4', evid: evid.split(' '), nomi: true, ...altro });

/* ── melodie scritte in breve: 'E4 G4:2 -:1' = Mi un battito, Sol due, silenzio uno ── */
const L = s => s.trim().split(/\s+/).map(x => { const [n, d] = x.split(':'); return [n === '-' ? null : n, d ? +d : 1]; });
const mel = (s, bpm = 110, altro) => ({ seq: L(s), bpm, strum: 'piano', ...altro });
const suoni = s => L(s).filter(v => v[0]).map(v => v[0]);
const durate = s => L(s).map(v => v[1]).join();
const ultima = s => suoni(s).at(-1);
const aCasa = s => M.leggi(ultima(s)).l === 'C';
const mosse = s => suoni(s).slice(1).map((n, i) => M.grado(n) - M.grado(suoni(s)[i]));
const semitoni = s => suoni(s).slice(1).map((n, i) => M.midi(n) - M.midi(suoni(s)[i])).join();
const vuoti = s => L(s).filter(v => !v[0]).reduce((a, v) => a + v[1], 0);
const cime = s => { const m = suoni(s).map(M.midi), x = Math.max(...m); return m.filter(y => y === x).length; };
const alza = (n, k) => k ? M.daMidi(M.midi(n) + k) : n;
const sposta = (s, k) => L(s).map(([n, d]) => (n ? alza(n, k) : '-') + ':' + d).join(' ');
/* fra più melodie solo la prima deve rispettare la condizione, altrimenti il file si ferma */
const trova = (d, cond, l, perche, altro, fai = mel) => {
  l.forEach((s, i) => { if (!!cond(s) !== (i === 0)) throw new Error('trova: ' + d + ' / ' + s); });
  return sc(d, l.map(s => ({ audio: fai(s) })), perche, altro);
};

/* ── accompagnamenti ── */
const VOCI = { C: ['E3', 'G3', 'C4'], F: ['F3', 'A3', 'C4'], G: ['D3', 'G3', 'B3'], Am: ['E3', 'A3', 'C4'], Dm: ['F3', 'A3', 'D4'], Em: ['E3', 'G3', 'B3'], E: ['E3', 'G#3', 'B3'] };
const BASSI = { C: 'C3', F: 'F2', G: 'G2', Am: 'A2', Dm: 'D3', Em: 'E2', E: 'E2', B: 'B2' };
const TOC = { c: ['piatto', .3], r: ['rullante', .5], g: ['cassa', .85] };
/* m melodia, m2 seconda voce, a accordi (‘G/B’ = Sol con il Si al basso), per battiti per accordo, modo, bat griglia di una battuta;
   dal {m,s,a,b} = battito in cui entra ogni parte; muta = battute senza basso e batteria */
const brano = ({ m, m2, a = '', per = 4, modo = 'fermo', basso = true, su = 0, bat, bpm = 110, dal = {}, muta = [], corte = 0, altro }) => {
  const ev = [], acc = a ? a.split(' ') : []; let tot = acc.length * per;
  const linea = (s, t, v) => { L(s).forEach(([n, d]) => { if (n) ev.push({ t, n, d: corte || d, v }); t += d; }); tot = Math.max(tot, t); };
  if (m) linea(m, dal.m || 0, .95);
  if (m2) linea(m2, 0, .5);
  acc.forEach((x, i) => {
    const [k, b] = x.split('/'), t = i * per, zitti = muta.includes(Math.floor(t / 4)), v = VOCI[k].map(n => alza(n, su));
    if (basso && !zitti && t >= (dal.s || 0)) ev.push({ t, n: BASSI[b || k], d: per, v: .62 });
    if (t < (dal.a || 0)) return;
    if (modo === 'fermo') v.forEach(n => ev.push({ t, n, d: per, v: .36 }));
    if (modo === 'battiti') for (let j = 0; j < per; j++) v.forEach(n => ev.push({ t: t + j, n, d: .7, v: .36 }));
    if (modo === 'spezzato') for (let j = 0; j < per * 2; j++) ev.push({ t: t + j / 2, n: v[[0, 1, 2, 1][j % 4]], d: 1, v: .46 });
  });
  if (bat) for (let q = 0; q < Math.floor(tot / 4 + .01); q++) if (!muta.includes(q) && q * 4 >= (dal.b || 0)) Object.entries(bat).forEach(([k, p]) => [...p].forEach((c, i) => { if (c === 'x') ev.push({ t: q * 4 + i / 2, n: TOC[k][0], d: .5, v: TOC[k][1] }); }));
  const tempi = [...new Set(ev.map(e => e.t))].sort((x, y) => x - y), seq = tempi[0] > 0 ? [[null, tempi[0]]] : [];
  tempi.forEach((t, i) => { const qui = ev.filter(e => e.t === t); qui.forEach((e, j) => seq.push([e.n, j === qui.length - 1 ? (tempi[i + 1] ?? tot) - t : 0, e.v, e.d])); });
  return { seq, bpm, strum: 'piano', ...altro };
};
/* più ascolti di fila, con un silenzio in mezzo; piano = volume; sfuma = quattro volte, sempre più piano; largo = durate moltiplicate */
const poi = (pausa, ...l) => ({ seq: l.flatMap((a, i) => i ? [[null, pausa], ...a.seq] : a.seq), bpm: l[0].bpm, strum: 'piano' });
const piano = (a, v) => ({ ...a, seq: a.seq.map(x => [x[0], x[1], (x[2] ?? 1) * v, x[3] ?? x[1]]) });
const sfuma = (s, bpm) => poi(0, ...[1, .6, .35, .15].map(v => piano(mel(s, bpm), v)));
const largo = (a, k) => ({ ...a, seq: a.seq.map(x => [x[0], x[1] * k, x[2] ?? 1, (x[3] ?? x[1]) * k]) });
const accordo = (note, bpm = 90) => ({ seq: [...note.split(' ').map(n => [n, 1]), [note.split(' '), 3]], bpm, strum: 'piano' });
const colpi = (...l) => ({ seq: l.map(x => [x, 1]), bpm: 80 });

/* ritmi di batteria */
const BASE = { r: '..x...x.', g: 'x...x...' }, CH = { c: 'xxxxxxxx', ...BASE };
const gri = p => ({ k: 'griglia', pista: p, per: 2, bar: 4 });
const batti = (p, bpm = 84) => brano({ bat: p, a: '', m: '-:8', bpm });

/* temi di pubblico dominio */
const INNO_D = 'E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4:1.5 D4:.5 D4:2';
const INNO_R = 'E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4:1.5 C4:.5 C4:2';
const MAMAN = 'C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2';

Corsi.aggiungi({ id: 'comporre', unita: [

/* ───────────────────────── 1. UN’IDEA PICCOLA ───────────────────────── */
{ id: 'idea-piccola', titolo: 'Un’idea piccola', desc: 'Tre note, un ritmo, una domanda e una risposta', livello: 'base', lezioni: [

{ id: 'tre-note', titolo: 'Tre note bastano', passi: [
  sp('Si comincia da poco', [
    '<b>Comporre</b> vuol dire inventare musica. Il materiale sono le <b>note</b>: suoni che possono stare più in basso o più in alto.',
    'Più note una dopo l’altra, da seguire come una frase, fanno una <b>melodia</b>.',
    'Per cominciare ne bastano tre: Do, Re, Mi. Ascolta che cosa ci si può fare.'],
    { fig: kb('C4 D4 E4'), audio: mel('E4 D4 C4 D4 E4 E4 D4:2 E4 D4 C4 E4 D4 D4 C4:2', 130) }),
  ta('Tocca le tre note: Do, Re, Mi', 'C4 D4 E4', { a: 'G4', perche: 'Il Do è a sinistra dei due tasti neri vicini, il Re sta in mezzo, il Mi a destra.' }),
  sp('Il motivo', [
    'Un’idea musicale piccola e riconoscibile si chiama <b>motivo</b>. Può avere tre o quattro note.',
    'Uno dei più famosi ne ha quattro: apre la Quinta sinfonia di Beethoven. Tre colpi rapidi e uno lungo, poi di nuovo, un po’ più in basso.'],
    { audio: mel('-:.5 G4:.5 G4:.5 G4:.5 Eb4:3 -:.5 F4:.5 F4:.5 F4:.5 D4:4', 180) }),
  sc('Quante note ha questo motivo?', ['Tre', 'Quattro', 'Cinque'], 'Mi, Re, Do: tre suoni, e l’ultimo è più lungo.', { audio: mel('E4 D4 C4:2', 90) }),
  trova('In quale motivo le tre note sono tutte diverse?', s => new Set(suoni(s)).size === 3, ['D4 E4 C4:2', 'D4 D4 C4:2', 'E4 C4 E4:2'], 'Negli altri due una nota si sente due volte.'),
  ta('Ascolta il motivo e rifallo. La prima nota è il Mi', 'E4 C4 D4', { a: 'G4', audio: true }),
  ab('Stesse tre note, ordine diverso: abbina', [['Do Re Mi', 'C4 D4 E4'], ['Mi Re Do', 'E4 D4 C4'], ['Mi Do Re', 'E4 C4 D4']].map(([n, s]) => [n, { audio: mel(s, 90) }])),
  sc('Che cos’è un motivo?', ['Un’idea piccola e riconoscibile', 'Una canzone intera', 'Uno strumento musicale'], 'Bastano tre o quattro note, se poi si riconoscono quando tornano.'),
  pr('Il tuo primo motivo', [
    'Apri il <b>Laboratorio</b>, che trovi in Strumenti, e comincia una canzone nuova. È una griglia: tocchi un quadretto e metti una nota. Sotto c’è già un accompagnamento: per ora lascialo stare.',
    'Scrivi un motivo di tre o quattro note, solo con Do, Re e Mi. Premi “Solo questa” e poi Ascolta: lo senti girare. Cambia una nota, riascoltalo.',
    'Se preferisci, inventalo a voce o sul tuo strumento.'],
    ['Riesci a canticchiare il motivo senza guardare.'], ['Mettere subito tante note: per oggi ne bastano tre o quattro.', 'Cancellare tutto al primo dubbio: cambia una nota alla volta.'], 90)
] },

{ id: 'ritmo-frase', titolo: 'Il ritmo di una frase', passi: [
  sp('Quando arrivano le note', [
    'Batti il piede in modo regolare: ogni colpo è un <b>battito</b>. Una nota può durare un battito, due, oppure mezzo.',
    'L’insieme delle durate è il <b>ritmo</b>. Nel disegno il segno nero dura un battito, quello vuoto due.',
    'Qui senti la stessa nota: corta, corta, lunga.'],
    { fig: { k: 'ritmo', tempo: '4/4', figure: ['q', 'q', 'h'], conta: true }, audio: mel('G4 G4 G4:2', 80, { clic: true }) }),
  { t: 'ritmo', d: 'Batti: corta, corta, lunga', figure: ['q', 'q', 'h'], tempo: '4/4', bpm: 75, ascolta: true, nascosto: false, perche: 'L’ultima nota dura due battiti: tocchi una volta sola e aspetti.' },
  sc('Senti due melodie, una dopo l’altra. Che cosa cambia?', ['Solo il ritmo', 'Solo le note', 'Niente'], 'Le note sono le stesse, nello stesso ordine: cambia quanto durano.', { audio: poi(1.5, mel('C4 D4 E4 C4', 100), mel('C4:.5 D4:.5 E4:2 C4:1', 100)) }),
  trova('Quale ritmo fa “corta, corta, lunga”?', s => durate(s) === '1,1,2', ['G4 G4 G4:2', 'G4:2 G4 G4', 'G4 G4:2 G4'], 'La nota lunga arriva per ultima.', {}, s => mel(s, 85)),
  sp('Contare a gruppi', [
    'I battiti si contano a gruppi, molto spesso di quattro: uno, due, tre, quattro. Ogni gruppo è una <b>battuta</b>.',
    'Un’idea completa occupa spesso due battute. Prima senti quattro clic a vuoto, poi due battute di melodia.',
    'Nel disegno, due segni uniti da una barra durano mezzo battito ciascuno.'],
    { fig: { k: 'ritmo', tempo: '4/4', figure: ['q', 'q', 'e', 'e', 'q', 'h', 'h'], conta: true }, audio: mel('E4 E4 D4:.5 E4:.5 F4 G4:2 E4:2', 95, { clic: true }) }),
  sc('Dopo i primi quattro clic, quante battute da quattro senti?', ['Due', 'Una', 'Tre'], 'I battiti sono otto: due gruppi da quattro.', { audio: mel('C4 E4 D4 E4 F4 D4 C4:2', 95, { clic: true }) }),
  or('Ascolta e scrivi le durate nell’ordine giusto', ['Lunga', 'Corta', 'Corta'], { extra: ['Lunga'], audio: mel('A4:2 A4 A4', 85), perche: 'Quella che dura il doppio è la prima.' }),
  { t: 'ritmo', d: 'Ascolta e ripeti. In mezzo ci sono due note rapide', figure: ['q', 'e', 'e', 'h'], tempo: '4/4', bpm: 70, ascolta: true, nascosto: true, perche: 'Le due note rapide durano mezzo battito ciascuna.' },
  pr('Un ritmo preso dalle parole', [
    'Di’ ad alta voce una frase di tutti i giorni, per esempio “domani piove, prendi l’ombrello”. Batti le mani su ogni sillaba: quello è un ritmo.',
    'Usalo per una melodia di una o due battute con Do, Re e Mi. Cantala, oppure scrivila nel Laboratorio: per allungare una nota trascinala verso destra.'],
    ['La melodia si può cantare con le parole da cui sei partito.'], ['Fare tutte le note uguali: parlando, alcune sillabe durano di più.'], 90)
] },

{ id: 'ripetere-cambiare', titolo: 'Ripetere e cambiare', passi: [
  sp('Perché ripetere', [
    'Chi ascolta una melodia nuova non la conosce ancora. Se un motivo torna, lo riconosce.',
    'In “Fra Martino”, canzone tradizionale francese, ogni pezzetto si sente due volte di fila.'],
    { audio: mel('C4 D4 E4 C4 C4 D4 E4 C4 E4 F4 G4:2 E4 F4 G4:2', 130) }),
  or('Senti un motivo e poi altri tre. Rispetto al primo, ognuno è uguale o diverso?', ['Uguale', 'Uguale', 'Diverso'], { extra: ['Diverso'], audio: poi(1, mel('E4 D4 C4', 110), mel('E4 D4 C4'), mel('E4 D4 C4'), mel('E4 D4 G4')), perche: 'Cambia solo l’ultimo: finisce in alto invece che in basso.' }),
  sp('Uguale, uguale, diverso', [
    'Se una cosa torna sempre identica, l’attenzione cala. Se cambia sempre, è difficile ricordarla.',
    'Una ricetta semplice: fai sentire il motivo due volte uguale. La terza volta comincia allo stesso modo e poi cambia.'],
    { audio: mel('E4 G4 A4:2 E4 G4 A4:2 E4 G4 C5 A4 G4:4', 125) }),
  trova('In quale melodia il motivo si ripete una volta e poi cambia?', s => { const n = suoni(s); return n.slice(0, 3).join() === n.slice(3, 6).join() && n.slice(0, 3).join() !== n.slice(6, 9).join(); },
    ['D4 E4 G4:2 D4 E4 G4:2 D4 E4 A4:2', 'D4 E4 G4:2 D4 E4 G4:2 D4 E4 G4:2', 'D4 E4 G4:2 C4 A4 E4:2 F4 D4 C4:2'], 'Due volte uguale, la terza finisce più in alto.', {}, s => mel(s, 130)),
  sp('Cambiare poco', [
    'Per cambiare senza perdere l’idea, tocca una cosa sola: l’ultima nota, il ritmo, oppure l’altezza di tutto il motivo.',
    'Qui il motivo riparte ogni volta una nota più su. Questo si chiama <b>progressione</b>.'],
    { fig: { k: 'gradi', note: ['C4', 'D4', 'E4', 'F4', 'G4'] }, audio: mel('C4 D4 E4 C4 D4 E4 F4 D4 E4 F4 G4:2', 125) }),
  sc('Il motivo torna, ma con una differenza. Quale?', ['Cambia l’ultima nota', 'Cambia la prima nota', 'Cambia il ritmo'], 'La seconda volta l’ultima nota è più in alto.', { audio: poi(1, mel('E4 D4 C4:2', 100), mel('E4 D4 A4:2')) }),
  sc('Senti un motivo due volte. Che cosa è cambiato?', ['Il ritmo', 'L’ultima nota', 'La prima nota'], 'Le note sono le stesse, ma le prime due diventano rapide e l’ultima più lunga.', { audio: poi(1, mel('G4 E4 D4 C4', 100), mel('G4:.5 E4:.5 D4 C4:2')) }),
  ta('Completa la progressione. Do Re Mi, Re Mi Fa, e poi?', 'E4 F4 G4', { perche: 'Ogni volta si parte una nota più su: Mi, Fa, Sol.' }),
  pr('Due uguali, una diversa', [
    'Nel Laboratorio scrivi un motivo di una battuta. Premi Copia, vai alla seconda battuta e premi Incolla.',
    'Incollalo anche nella terza, poi cambia una cosa sola. Nella quarta metti una nota lunga.',
    'Funziona anche a voce, battendo il piede.'],
    ['La terza battuta somiglia alle prime due, ma non è uguale.'], ['Cambiare note e ritmo insieme: l’idea non si riconosce più.'], 90)
] },

{ id: 'domanda-risposta', titolo: 'Domanda e risposta', passi: [
  sp('Frasi che si parlano', [
    'Una <b>frase</b> musicale è un pezzo di melodia che si può cantare in un fiato.',
    'Spesso le frasi vanno a coppie. La prima resta aperta: è la <b>domanda</b>. La seconda chiude: è la <b>risposta</b>.',
    'Ascolta l’“Inno alla gioia” di Beethoven: prima la domanda, poi la risposta.'],
    { audio: mel(INNO_D + ' ' + INNO_R, 150) }),
  sc('Nell’“Inno alla gioia” la risposta ripete quasi tutta la domanda. Che cosa cambia?', ['La fine', 'L’inizio', 'Il pezzo in mezzo'], 'Cambiano solo le ultime note: è lì che si capisce se la frase è chiusa.', { audio: mel(INNO_D + ' ' + INNO_R, 160) }),
  sp('La nota di casa', [
    'La risposta chiude perché finisce sulla <b>nota di casa</b>: quella dove la melodia si riposa.',
    'In questo corso, se non diciamo altro, casa è il Do.'],
    { fig: kb('C4'), audio: mel('G4 F4 E4 D4 C4:4', 100) }),
  trova('Il primo suono è il Do, la nota di casa. Quale frase finisce lì?', aCasa, ['G4 E4 F4 D4 C4:4', 'G4 E4 F4 E4 D4:4', 'G4 E4 F4 A4 G4:4'], 'L’ultima nota è di nuovo il Do: la frase si ferma.', { audio: mel('C4:3', 90) }),
  sc('Questa frase è una domanda o una risposta?', ['Una domanda: finisce lontano da casa', 'Una risposta: finisce a casa'], 'L’ultima nota è il Re, non il Do: resta in sospeso.', { audio: mel('C4 E4 G4 E4 D4:4', 110) }),
  trova('Ascolta la domanda. Quale frase le risponde e torna a casa?', aCasa, ['E4:1.5 F4:.5 G4 D4 C4:4', 'E4:1.5 F4:.5 G4 E4 D4:4', 'E4:1.5 F4:.5 G4 C5 A4:4'], 'Comincia come la domanda e finisce sul Do.', { audio: mel('E4:1.5 F4:.5 G4 E4 D4:4', 110) }),
  ta('Ascolta la risposta e suonala. La prima nota è il Mi', 'E4 G4 F4 D4 C4', { audio: true, a: 'G4', perche: 'Mi, Sol, Fa, Re e poi casa: Do.' }),
  ta('Sol, Fa, Mi, Re… Manca una nota per tornare a casa: toccala', 'C4', { a: 'G4', perche: 'Il Do chiude la frase.' }),
  ab('Abbina ogni parola al suo significato', [['Domanda', 'Finisce lontano da casa'], ['Risposta', 'Finisce sulla nota di casa'], ['Motivo', 'Un’idea di poche note'], ['Battuta', 'Un gruppo di battiti']]),
  pr('Fai una domanda, poi rispondi', [
    'Apri il Laboratorio in Strumenti. Scrivi una domanda di due battute che finisce lontano da casa, per esempio sul Re o sul Sol.',
    'Nelle due battute dopo scrivi la risposta: comincia allo stesso modo e finisce sul Do. Nell’ultima battuta premi Do anche sotto la griglia, così pure l’accompagnamento torna a casa.',
    'A voce: fai la domanda, prendi fiato, rispondi.'],
    ['La prima frase sembra in sospeso, la seconda si ferma.'], ['Rispondere con una frase del tutto diversa: riusa almeno l’inizio.'], 120)
] }

] },

/* ───────────────────────── 2. LA MELODIA ───────────────────────── */
{ id: 'melodia', titolo: 'La melodia', desc: 'Casa, passi e salti, punto più alto, respiro', livello: 'base', lezioni: [

{ id: 'casa-tensione', titolo: 'Tensione e riposo', passi: [
  sp('Sette note e una casa', [
    'Do, Re, Mi, Fa, Sol, La, Si, e poi un altro Do più in alto. Questa fila ordinata si chiama <b>scala</b>.',
    'Sul Do, la nota di casa, la melodia è in <b>riposo</b>. Su altre note senti <b>tensione</b>: l’orecchio aspetta che si muovano.'],
    { fig: { k: 'gradi', note: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'] }, audio: mel('C4 D4 E4 F4 G4 A4 B4 C5:2', 130) }),
  sc('Questa melodia si ferma in tensione o in riposo?', ['In tensione', 'In riposo'], 'Si ferma sul Si, la nota appena sotto il Do: manca l’ultimo passo.', { audio: mel('C4 E4 G4 E4 F4 A4 B4:3', 120) }),
  ta('Sciogli la tensione: tocca il Si e poi il Do più in alto', 'B4 C5', { perche: 'Il Si è vicinissimo al Do e ci scivola sopra.' }),
  sp('Quali note stanno tranquille', [
    'Oltre al Do, anche Mi e Sol suonano abbastanza tranquille. Le altre sono in movimento e vanno volentieri verso una vicina.',
    'Il Re scende al Do, il Fa scende al Mi, il La scende al Sol, il Si sale al Do. Le senti in quest’ordine.'],
    { fig: kb('C4 E4 G4'), audio: mel('D4 C4:2 -:1 F4 E4:2 -:1 A4 G4:2 -:1 B4 C5:2', 110) }),
  sc('Casa è il Do. Quale di queste note è in movimento?', ['Fa', 'Mi', 'Sol'], 'Mi e Sol stanno tranquille, il Fa tende a scendere sul Mi.'),
  or('Senti tre finali. Casa è il Do: riposo o tensione?', ['Riposo', 'Tensione', 'Riposo'], { extra: ['Tensione'], audio: poi(1.5, mel('E4 F4 D4 C4:2', 115), mel('E4 F4 E4 D4:2'), mel('G4 A4 B4 C5:2')), perche: 'Il primo e il terzo finiscono su un Do, il secondo sul Re.' }),
  trova('Il primo suono è casa. Quale melodia finisce in riposo sul Do?', aCasa, ['E4 F4 G4 A4 G4 D4 C4:2', 'E4 F4 G4 A4 G4 E4 F4:2', 'E4 F4 G4 A4 G4 A4 B4:2'], 'Le altre due si fermano sul Fa e sul Si, che vogliono ancora muoversi.', { audio: mel('C4:3', 90) }, s => mel(s, 120)),
  ab('Dove va a riposare di solito ogni nota?', [['Re', 'Do in basso'], ['Fa', 'Mi'], ['La', 'Sol'], ['Si', 'Do in alto']]),
  pr('Tieni sospeso, poi sciogli', [
    'Nel Laboratorio apri “Suono, velocità, tonalità” e spegni “Solo note sicure”: compaiono anche il Fa e il Si.',
    'Scrivi quattro battute senza mai usare il Do. Fermati spesso su Re, Fa o Si. Solo alla fine metti un Do lungo, e in quella battuta premi Do anche sotto la griglia.',
    'Con uno strumento o a voce: gira intorno al Do senza toccarlo, poi arrivaci.'],
    ['Quando arriva il Do senti che la melodia si ferma.'], ['Toccare il Do a metà: la tensione si scarica troppo presto.'], 90)
] },

{ id: 'cinque-note', titolo: 'La scala di cinque note', passi: [
  sp('Due note in meno', [
    'Togli dalla scala il Fa e il Si. Restano Do, Re, Mi, Sol, La: è la <b>scala pentatonica</b>, cioè di cinque note.',
    'Fa e Si sono le note che tirano di più. Senza di loro quasi ogni combinazione scorre: per questo è comoda per inventare.'],
    { fig: kb('C4 D4 E4 G4 A4'), audio: mel('C4 D4 E4 G4 A4 G4 E4 D4 C4:2', 120) }),
  sc('Quali note mancano nella scala di cinque note che parte dal Do?', ['Fa e Si', 'Re e La', 'Mi e Sol'], 'Restano Do, Re, Mi, Sol, La.'),
  ta('Suona la scala di cinque note, dal Do in su', 'C4 D4 E4 G4 A4', { perche: 'Dopo il Mi si scavalca il Fa.' }),
  sc('Quale melodia usa solo la scala di cinque note?', ['Do Mi Sol La Sol', 'Do Mi Fa La Sol', 'Do Re Mi Si Do'], 'Le altre contengono un Fa o un Si.'),
  sp('Poche note, umori diversi', [
    'Le stesse cinque note possono raccontare cose lontane fra loro. Cambiano il ritmo e la direzione.',
    'Ascolta: prima una melodia lenta che scende, poi una svelta che saltella verso l’alto.'],
    { audio: poi(1.5, mel('A4:2 G4 E4 G4 E4 D4:2', 110), mel('C4:.5 C4:.5 E4:.5 E4:.5 G4:.5 G4:.5 A4 G4:.5 A4:.5 C5:2')) }),
  sc('Senti due frasi. Quale torna sul Do?', ['La seconda', 'La prima', 'Tutte e due'], 'La prima si ferma sul Re, la seconda sul Do.', { audio: poi(1.5, mel('G4 A4 G4 E4 D4:2', 110), mel('G4 A4 E4 D4 C4:2')) }),
  ta('Ascolta e ripeti. La prima nota è il Sol', 'G4 A4 G4 E4', { audio: true, perche: 'Sol, La, Sol, Mi: tutte note della scala di cinque.' }),
  or('Metti in fila le cinque note, dalla più bassa alla più alta, partendo dal Do', ['Do', 'Re', 'Mi', 'Sol', 'La'], { extra: ['Fa', 'Si'], perche: 'Fa e Si restano fuori.' }),
  pr('Cinque note libere', [
    'Nel Laboratorio, con “Solo note sicure” acceso, la griglia mostra solo queste cinque note. Riempi due battute senza pensarci troppo, poi ascolta.',
    'Tieni quello che ti convince e cambia il resto. L’ultima nota è un Do: in quella battuta premi Do anche sotto la griglia.',
    'Su una tastiera o una chitarra vera puoi usare le stesse cinque note.'],
    ['Nella melodia non ci sono né Fa né Si.', 'L’ultima nota è il Do.'], ['Usare per forza tutte e cinque le note: anche tre bastano.'], 90)
] },

{ id: 'passi-salti', titolo: 'Passi e salti', passi: [
  sp('Camminare o saltare', [
    'Dal Do al Re c’è un <b>passo</b>: due note vicine nella scala. Dal Do al Sol c’è un <b>salto</b>: scavalchi quelle in mezzo.',
    'I passi scorrono e si cantano facilmente. I salti si fanno notare.',
    'Ascolta: prima solo passi, poi solo salti.'],
    { audio: poi(1.5, mel('C4 D4 E4 F4 E4 D4 C4:2', 120), mel('C4 G4 E4 C5 G4 E4 C4:2')) }),
  trova('Quale melodia va solo a passi?', s => mosse(s).every(x => Math.abs(x) === 1), ['E4 F4 G4 F4 E4 D4 C4:2', 'E4 G4 C4 G4 E4 G4 C4:2', 'C4 F4 D4 A4 G4 D4 C4:2'], 'Non scavalca mai nessuna nota.', {}, s => mel(s, 120)),
  sc('Senti quattro note. Dov’è il salto?', ['Fra la terza e la quarta', 'Fra la prima e la seconda', 'Fra la seconda e la terza'], 'Do, Re, Mi camminano. Poi si salta al Do in alto.', { audio: mel('C4 D4 E4 C5:2', 90) }),
  sp('Dopo un salto, torna indietro', [
    'Un salto lascia un vuoto. Un’abitudine antica: dopo un salto in su, scendi a passi e riempi quel vuoto.',
    '“Ah! vous dirai-je, maman”, tradizionale francese, salta dal Do al Sol, tocca il La e poi scende piano fino al Do.'],
    { audio: mel(MAMAN, 135) }),
  trova('Quale melodia fa un salto in su e poi scende a passi?', s => { const x = mosse(s); return x[0] > 1 && x.slice(1).every(y => y === -1); }, ['C4 G4 F4 E4 D4 C4:3', 'C4 D4 E4 F4 G4 C4:3', 'C4 G4 D4 A4 E4 C4:3'], 'Un salto solo, all’inizio, poi una discesa senza buchi.', {}, s => mel(s, 120)),
  or('Senti cinque note, quattro mosse. Scrivi se sono passi o salti', ['Passo', 'Salto', 'Passo', 'Passo'], { extra: ['Salto'], audio: mel('C4 D4 A4 G4 F4:2', 75), perche: 'Do, Re è un passo, Re, La è un salto, poi si scende a passi.' }),
  ta('Tocca il Do, salta al Sol e torna al Do a passi', 'C4 G4 F4 E4 D4 C4', { a: 'G4', perche: 'La discesa passa da tutte le note scavalcate dal salto.' }),
  sc('Dopo un salto in su, qual è il modo tradizionale di proseguire?', ['Scendere a passi', 'Saltare ancora più su', 'Fermarsi subito'], 'Così si riempie il vuoto lasciato dal salto.'),
  pr('Un salto solo', [
    'Nel Laboratorio spegni “Solo note sicure”, così le righe della griglia sono tutte a un passo l’una dall’altra.',
    'Scrivi una melodia di quattro battute che si muove a passi. Metti un salto solo, nel punto che vuoi far notare. Dopo, torna indietro a passi.',
    'Se la inventi a voce, scegli altezze comode. Se la gola ti dà fastidio, fermati.'],
    ['Il salto è il momento che si nota di più.'], ['Mettere molti salti di fila: la melodia diventa difficile da cantare e nessun salto spicca.'], 90)
] },

{ id: 'punto-alto-respiro', titolo: 'Il punto più alto e il respiro', passi: [
  sp('Una cima', [
    'In molte melodie c’è una nota più alta di tutte, toccata una volta sola: è il <b>culmine</b>. Spesso arriva dopo la metà.',
    'Sul foglio della musica, più una nota è in alto e più suona alta. Qui il culmine è la nota colorata.'],
    { fig: { k: 'pentagramma', chiave: 'sol', note: ['C4', 'E4', 'D4', 'G4', 'C5', 'A4', 'E4', 'C4'], nomi: true, evid: [4] }, audio: mel('C4:1.5 E4:.5 D4:2 G4:4 C5:2 A4 E4 C4:4', 125) }),
  sc('Dove senti la nota più alta?', ['All’inizio', 'A metà', 'Verso la fine'], 'La prima nota è la più alta, poi si scende.', { ordine: true, g: 0, audio: mel('C5:2 A4 G4 E4 G4 E4 D4 C4:4', 115) }),
  sc('Dove si trova il culmine di questa melodia?', ['Verso la fine', 'A metà', 'All’inizio'], 'Si sale a poco a poco e la cima arriva poco prima dell’ultima nota.', { audio: mel('C4 D4 E4 C4 D4 E4 F4 D4 E4 F4 G4 E4 G4 C5 C4:2', 130) }),
  sp('Le frasi respirano', [
    'Un silenzio dentro la musica si chiama <b>pausa</b>. Fa capire dove finisce una frase e lascia il tempo di respirare.',
    'Ascolta la stessa melodia: prima tutta attaccata, poi con le pause.'],
    { audio: poi(2.5, mel('E4:.5 F4:.5 G4 E4 D4:.5 E4:.5 F4 D4 E4:.5 D4:.5 C4:2', 110), mel('E4:.5 F4:.5 G4 E4 -:1 D4:.5 E4:.5 F4 D4 -:1 E4:.5 D4:.5 C4:2')) }),
  sc('Quante pause senti dentro la melodia?', ['Due', 'Una', 'Tre'], 'C’è un silenzio dopo il primo gruppo di note e uno dopo il secondo.', { audio: mel('G4 A4 G4 -:1.5 E4 F4 E4 -:1.5 D4 B3 C4:2', 110) }),
  trova('In quale melodia la nota più alta si sente una volta sola?', s => cime(s) === 1, ['C4 E4 G4 C5 A4 G4 E4 C4:2', 'C5 G4 C5 E4 C5 G4 D4 C4:2', 'E4 G4 A4 G4 A4 G4 A4 C4:2'], 'Nelle altre due la nota più alta si sente tre volte.', {}, s => mel(s, 125)),
  { t: 'ritmo', d: 'Ascolta e ripeti. Il silenzio dura un battito', figure: ['q', 'q', 'q', 'rq', 'q', 'q', 'h'], tempo: '4/4', bpm: 78, ascolta: true, nascosto: true, perche: 'Il quarto battito è vuoto: è lì che si prende fiato.' },
  ta('Ascolta e ripeti. La prima nota è il Mi, la terza è la più alta', 'E4 G4 C5 A4 G4', { audio: true, perche: 'Mi, Sol, poi la cima sul Do in alto, e si scende.' }),
  sc('Una melodia da cantare non ha nemmeno una pausa. Qual è il problema?', ['Chi canta non sa dove respirare', 'Le note diventano più basse', 'Non ha più una nota di casa'], 'Le pause servono anche al corpo, oltre che all’orecchio.'),
  pr('Una cima e un respiro', [
    'Riprendi una tua melodia nel Laboratorio, oppure scrivine una di quattro battute.',
    'Fai in modo che la nota più alta compaia una volta sola, nella terza battuta. Lascia vuoto l’ultimo battito della seconda.',
    'Poi cantala: il respiro va in quel vuoto.'],
    ['Cantandola trovi il posto per respirare.', 'La nota più alta si sente una volta sola.'], ['Mettere la nota più alta subito: dopo resta solo da scendere.'], 100)
] }

] },

/* ───────────────────────── 3. GLI ACCORDI ───────────────────────── */
{ id: 'accordi', titolo: 'Gli accordi', desc: 'Che cosa mettere sotto una melodia', livello: 'base', lezioni: [

{ id: 'tre-accordi', titolo: 'Tre accordi bastano', passi: [
  sp('Note insieme', [
    'Un <b>accordo</b> è un gruppo di almeno tre note suonate insieme.',
    'Per costruirne uno parti da una nota della scala, scavalca la vicina, prendi quella dopo, e ancora una volta. Dal Do: Do, Mi, Sol. È l’<b>accordo di Do</b>.'],
    { fig: kb('C4 E4 G4'), audio: accordo('C4 E4 G4') }),
  ta('Costruisci l’accordo di Do, una nota alla volta: Do, Mi, Sol', 'C4 E4 G4', { perche: 'Si scavalcano il Re e il Fa.' }),
  sp('Casa, lontano, tensione', [
    'L’accordo di Do è casa. Quello di <b>Fa</b> (Fa, La, Do) si allontana. Quello di <b>Sol</b> (Sol, Si, Re) crea tensione e tira verso il Do.',
    'Con questi tre si accompagnano moltissime canzoni. Li senti così: Do, Fa, Sol, Do.'],
    { audio: brano({ a: 'C F G C', bpm: 120, modo: 'battiti' }) }),
  ab('Abbina ogni accordo alle sue note', [['Accordo di Do', 'Do, Mi, Sol'], ['Accordo di Fa', 'Fa, La, Do'], ['Accordo di Sol', 'Sol, Si, Re']]),
  sc('Il primo accordo è casa. L’ultimo?', ['È lontano da casa', 'È di nuovo casa'], 'Si ferma sull’accordo di Sol: l’orecchio aspetta quello di Do.', { audio: brano({ a: 'C F C G', per: 2, bpm: 80 }) }),
  sc('Tutte cominciano dall’accordo di Do. Quale fila torna a casa alla fine?', ['C F G C', 'C F C F', 'C G F G'].map(a => ({ audio: brano({ a, per: 2, bpm: 85 }) })), 'L’ultimo accordo è uguale al primo.'),
  ta('Costruisci l’accordo di Fa: parti dal Fa e scavalca una nota ogni volta', 'F4 A4 C5', { perche: 'Fa, La, Do: si scavalcano il Sol e il Si.' }),
  sc('Quale accordo crea la tensione che riporta al Do?', ['Quello di Sol', 'Quello di Fa', 'Quello di Do'], 'Contiene il Si, la nota che vuole salire al Do.'),
  pr('Quattro battute di accordi', [
    'Nel Laboratorio comincia una canzone nuova. Sotto la griglia scegli un accordo per battuta: Do, Fa, Sol, Do. Ascoltali senza melodia.',
    'Poi aggiungi sopra poche note, anche una sola per battuta.',
    'Se suoni chitarra o pianoforte, fai gli stessi accordi e canta una nota tenuta.'],
    ['Alla quarta battuta senti che si torna a casa.'], ['Riempire subito di note: prima senti bene come si muovono gli accordi.'], 90)
] },

{ id: 'accordo-nota', titolo: 'Quale accordo sotto quale nota', passi: [
  sp('Dentro o fuori', [
    'Se la nota della melodia fa parte dell’accordo che suona sotto, le due cose si fondono. Se non ne fa parte, senti attrito.',
    'Qui l’accordo di Do suona due volte. Sopra c’è prima il Mi, che è dentro, poi il Fa, che è fuori.'],
    { fig: kb('C4 E4 G4'), audio: poi(.5, brano({ a: 'C', m: 'E4:4', bpm: 90 }), brano({ a: 'C', m: 'F4:4' })) }),
  sc('Quale nota fa parte dell’accordo di Do?', ['Sol', 'Fa', 'La', 'Si'], 'L’accordo di Do è Do, Mi, Sol.'),
  sc('In quale suono la nota più alta fa parte dell’accordo?', [['C', 'E4:4'], ['C', 'F4:4'], ['G', 'C5:4']].map(([a, m]) => ({ audio: brano({ a, m, bpm: 90 }) })), 'Il Mi sta dentro Do, Mi, Sol. Negli altri due la nota urta con una vicina.'),
  sp('Come si sceglie', [
    'In ogni battuta guarda la nota più lunga, o quella sul primo battito. Cerca un accordo che la contiene.',
    'Le altre possono stare fuori: sono <b>note di passaggio</b>, scivolano da una nota dell’accordo alla successiva.',
    'Qui, sull’accordo di Do, Re e Fa sono di passaggio.'],
    { audio: brano({ a: 'C C', m: 'C4 D4 E4 F4 G4:4', bpm: 100 }) }),
  sc('Nella battuta c’è un La lungo. Quale accordo lo contiene?', ['Fa', 'Do', 'Sol'], 'Fa, La, Do contiene il La, gli altri due no.', { audio: mel('G4 A4:3', 90) }),
  sc('Quale accordo contiene tutte le note di questa melodia: Si, Re, Si?', ['Sol', 'Do', 'Fa'], 'L’accordo di Sol è Sol, Si, Re.', { audio: mel('B4 D5 B4:2', 90) }),
  ab('Abbina ogni coppia di note all’accordo che le contiene', [['Do e Mi', 'Accordo di Do'], ['Fa e La', 'Accordo di Fa'], ['Si e Re', 'Accordo di Sol']]),
  or('Note lunghe: Mi, La, Si, Mi. Scrivi per ognuna l’accordo che la contiene', ['Do', 'Fa', 'Sol', 'Do'], { extra: ['Sol', 'Fa'], audio: mel('E4:2 A4:2 B4:2 E4:2', 90), perche: 'Il Mi sta in Do Mi Sol, il La in Fa La Do, il Si in Sol Si Re.' }),
  sc('La melodia è sempre la stessa. In quale suono ogni nota fa parte del suo accordo?', ['C F G C', 'G C F G', 'F G C F'].map(a => ({ audio: brano({ a, per: 2, m: 'E4:2 A4:2 B4:2 G4:2', bpm: 80 }) })), 'Mi, La, Si, Sol stanno dentro gli accordi di Do, Fa, Sol, Do.'),
  pr('Dai gli accordi alla tua melodia', [
    'Apri nel Laboratorio una tua melodia, o scrivine una di quattro battute.',
    'Per ogni battuta guarda la prima nota, o la più lunga. Scegli fra Do, Fa e Sol un accordo che la contiene: ogni nota della scala sta in almeno uno dei tre.',
    'Le righe colorate della griglia sono le note dell’accordo scelto.'],
    ['In ogni battuta sai dire quale nota sta dentro l’accordo.'], ['Scegliere a caso: se una battuta stride, guarda prima se la nota lunga è nell’accordo.'], 120)
] },

{ id: 'giri', titolo: 'Maggiore, minore e due giri', passi: [
  sp('Due colori', [
    'Do, Fa e Sol sono accordi <b>maggiori</b>: il suono è aperto e chiaro. Gli accordi <b>minori</b> suonano più scuri.',
    'Cambia solo la nota in mezzo, un tasto più in basso. Qui senti l’accordo di Do maggiore, poi quello di Do minore.'],
    { audio: poi(.5, accordo('C4 E4 G4', 100), accordo('C4 Eb4 G4')) }),
  sc('Questo accordo è maggiore o minore?', ['Minore', 'Maggiore'], 'È La minore: La, Do, Mi, dal suono più scuro.', { audio: accordo('A3 C4 E4', 100) }),
  sc('Quale di questi accordi è minore?', ['D4 F4 A4', 'F4 A4 C5', 'G4 B4 D5'].map(a => ({ audio: accordo(a, 110) })), 'È Re minore: Re, Fa, La.'),
  sp('Il giro di Do', [
    'Un <b>giro</b> è una fila di accordi che si ripete.',
    'Il <b>giro di Do</b> è Do, La minore, Re minore, Sol. In Italia è fra i primi che si imparano sulla chitarra.',
    'Due accordi maggiori e due minori: La minore è La, Do, Mi. Re minore è Re, Fa, La.'],
    { audio: brano({ a: 'C Am Dm G C', modo: 'battiti', bpm: 115 }) }),
  or('Metti in ordine il giro di Do', ['Do', 'La minore', 'Re minore', 'Sol'], { audio: brano({ a: 'C Am Dm G', bpm: 120 }), perche: 'Parte da casa e arriva al Sol, che chiede di ricominciare.' }),
  sp('Il giro pop', [
    'Un altro giro, usatissimo nella musica pop: Do, Sol, La minore, Fa.',
    'Tre accordi maggiori e uno minore. Finisce sul Fa, lontano da casa, e così si può ripetere quanto vuoi.'],
    { audio: brano({ a: 'C G Am F C G Am F', per: 2, modo: 'battiti', bpm: 95 }) }),
  sc('Quale giro senti?', ['Do, Sol, La minore, Fa', 'Do, La minore, Re minore, Sol'], 'L’accordo minore arriva per terzo. Nel giro di Do arriva già per secondo.', { audio: brano({ a: 'C G Am F', bpm: 110 }) }),
  ta('Costruisci l’accordo di La minore: La, Do, Mi', 'A3 C4 E4', { da: 'A3', a: 'A4', perche: 'Con Do e Mi in comune, somiglia molto all’accordo di Do.' }),
  sc('Nel giro pop Do, Sol, La, Fa, quale accordo è minore?', ['Quello di La', 'Quello di Sol', 'Quello di Fa'], 'Gli altri tre sono maggiori.'),
  pr('Una melodia sopra un giro', [
    'Nel Laboratorio una canzone nuova ha già il giro pop. “Lam” vuol dire La minore, “Rem” Re minore. Se vuoi, metti al suo posto il giro di Do.',
    'Sopra usa le cinque note Do, Re, Mi, Sol, La. Prova a tenere la stessa nota mentre l’accordo sotto cambia: ascolta che effetto fa.',
    'A voce: premi Ascolta, senti il giro di Do e canta sopra.'],
    ['Riconosci il momento in cui il giro ricomincia.'], ['Cambiare melodia a ogni ripetizione: tieni un motivo e lascia che cambino gli accordi.'], 120,
    { audio: brano({ a: 'C Am Dm G C Am Dm G', bpm: 110, modo: 'spezzato' }) })
] },

{ id: 'basso', titolo: 'Il basso', passi: [
  sp('La nota che sta sotto', [
    'Il <b>basso</b> è la nota più bassa che suona in quel momento. Si chiama basso anche lo strumento che spesso la suona.',
    'Di solito è la nota che dà il nome all’accordo: si chiama <b>fondamentale</b>.',
    'Ecco il basso da solo, sotto Do, La minore, Fa, Sol e di nuovo Do.'],
    { audio: mel('C3:2 A2:2 F2:2 G2:2 C3:4', 100) }),
  sc('Sotto l’accordo di Fa, quale nota è la fondamentale?', ['Fa', 'La', 'Do'], 'È la nota che dà il nome all’accordo.'),
  sc('In quale suono c’è anche il basso?', [{ audio: brano({ a: 'C Am F G', per: 2, su: 12, bpm: 90 }) }, { audio: brano({ a: 'C Am F G', per: 2, su: 12, basso: false, bpm: 90 }) }], 'Sotto agli accordi senti una nota profonda che cambia con loro.'),
  sp('Il basso che cammina', [
    'Il basso può anche suonare un’altra nota dell’accordo. Così si muove a passi invece di saltare.',
    'Qui scende: Do, Si, La, Sol, Fa. Sopra ci sono Do, Sol, La minore, <b>Mi minore</b> (Mi, Sol, Si) e Fa. Poi Sol e Do per chiudere.'],
    { audio: brano({ a: 'C G/B Am Em/G F G C', per: 2, bpm: 80 }) }),
  sc('Senti il basso da solo. Come si muove?', ['Scende a passi', 'Sale a passi', 'Resta fermo'], 'Do, Si, La, Sol: ogni nota è vicina alla precedente.', { audio: mel('C3:2 B2:2 A2:2 G2:4', 100) }),
  sc('Gli accordi cambiano. E il basso?', ['Resta sempre fermo', 'Scende a passi', 'Sale a passi'], 'Tiene il Do sotto a tutti gli accordi: un basso fermo così si chiama pedale.', { audio: brano({ a: 'C F/C G/C C', per: 2, bpm: 80, modo: 'battiti' }) }),
  ta('Suona il basso del giro di Do: Do, La, Re, Sol', 'C4 A3 D4 G3', { da: 'G3', a: 'G4', perche: 'Sono le fondamentali dei quattro accordi.' }),
  or('Il basso suona le fondamentali: Do, Sol, La, Fa. Ricostruisci il giro pop', ['Do', 'Sol', 'La minore', 'Fa'], { extra: ['Re minore'], perche: 'Dal nome della nota risali all’accordo: nel giro pop quello di La è minore.' }),
  ab('Abbina ogni parola al suo significato', [['Basso', 'La nota più bassa che suona'], ['Fondamentale', 'Dà il nome all’accordo'], ['Giro', 'Accordi in fila che si ripetono'], ['Accordo', 'Almeno tre note insieme']]),
  pr('Canta il basso', [
    'Fai suonare un giro nel Laboratorio, oppure premi Ascolta: è il giro di Do.',
    'Canta solo il nome di ogni accordo: Do, La, Re, Sol. Una nota per battuta, all’altezza che ti è comoda.'],
    ['La tua nota cambia insieme all’accordo.'], ['Spingere la voce troppo in basso: scegli un’altezza comoda.', 'Cambiare in ritardo: preparati un battito prima.'], 80,
    { audio: brano({ a: 'C Am Dm G C Am Dm G', bpm: 105, modo: 'battiti' }) })
] }

] },

/* ───────────────────────── 4. RITMO E ACCOMPAGNAMENTO ───────────────────────── */
{ id: 'accompagnamento', titolo: 'Ritmo e accompagnamento', desc: 'Batteria, accordi spezzati, vuoti, velocità', livello: 'base', lezioni: [

{ id: 'ritmo-batteria', titolo: 'Un ritmo di batteria', passi: [
  sp('Tre suoni', [
    'La <b>cassa</b> è il tamburo grande: “bum”. Il <b>rullante</b> fa un suono secco: “ciac”.',
    'Il <b>charleston</b> è una coppia di piatti: “ts”. Li senti in quest’ordine.'],
    { audio: colpi('cassa', 'cassa', null, 'rullante', 'rullante', null, 'piatto', 'piatto') }),
  ab('Abbina il suono al tamburo', [['Cassa', { audio: colpi('cassa', 'cassa') }], ['Rullante', { audio: colpi('rullante', 'rullante') }], ['Charleston', { audio: colpi('piatto', 'piatto') }]]),
  sp('Il ritmo di base', [
    'Cassa sul battito 1 e sul 3, rullante sul 2 e sul 4. Il charleston segna ogni mezzo battito.',
    'Nella griglia ogni riga è un tamburo. Quadretto pieno, colpo. Le “e” sono i mezzi battiti fra un numero e l’altro.'],
    { fig: gri(CH), audio: batti(CH) }),
  { t: 'batteria', d: 'Cassa e rullante, senza fretta', pista: BASE, per: 2, bar: 4, bpm: 64, giri: 2, perche: 'Bum, ciac, bum, ciac: uno per battito.' },
  sc('Quale griglia corrisponde a quello che senti?', [{ r: '..x...x.', g: 'x.x.x.x.' }, BASE, { r: 'x...x...', g: '..x...x.' }].map(p => ({ fig: gri(p) })), 'La cassa suona su tutti e quattro i battiti, il rullante sul 2 e sul 4.', { audio: batti({ r: '..x...x.', g: 'x.x.x.x.' }) }),
  sc('L’accordo cambia sull’1. In quale suono il rullante cade solo sul 2 e sul 4?', [CH, { c: 'xxxxxxxx', r: 'x...x...', g: '..x...x.' }, { c: 'xxxxxxxx', r: 'x.x.x.x.', g: 'x...x...' }].map(bat => ({ audio: brano({ a: 'C G', bat, bpm: 95 }) })), 'Prima la cassa, insieme all’accordo, poi il rullante risponde.'),
  { t: 'batteria', d: 'Il ritmo di base, tutto intero', pista: CH, per: 2, bar: 4, bpm: 54, giri: 2, testo: 'Se è troppo, tieni il charleston con una mano e pensa solo a quello.', perche: 'Con questo ritmo puoi già accompagnare un giro di accordi.' },
  sc('Nel ritmo di base, quale tamburo suona sul primo battito insieme al charleston?', ['La cassa', 'Il rullante', 'Nessuno'], 'La cassa segna l’inizio della battuta.'),
  pr('Una batteria per il tuo giro', [
    'Nel Laboratorio apri “Batteria” e scegli “Nessuna”. Poi ricostruisci il ritmo di base toccando i quadretti: cassa sull’1 e sul 3, rullante sul 2 e sul 4, charleston dappertutto.',
    'Ascoltalo con gli accordi. Poi aggiungi un solo colpo di cassa e senti come cambia.',
    'Senza schermo: mano destra sulla coscia per la cassa, sinistra per il rullante, mentre canti la melodia.'],
    ['Senti chiaramente dove comincia ogni battuta.'], ['Riempire anche le righe di cassa e rullante: non si sente più dove comincia la battuta.'], 90)
] },

{ id: 'accordi-spezzati', titolo: 'Accordi fermi e spezzati', passi: [
  sp('Tre modi per lo stesso accordo', [
    '<b>Fermo</b>: tutte le note insieme, lasciate suonare. <b>A battiti</b>: l’accordo si ripete a ogni battito.',
    '<b>Spezzato</b>: una nota alla volta. Si chiama anche <b>arpeggio</b>.',
    'Li senti in quest’ordine, sempre con l’accordo di Do.'],
    { audio: poi(.5, brano({ a: 'C', bpm: 95 }), brano({ a: 'C', modo: 'battiti' }), brano({ a: 'C', modo: 'spezzato' })) }),
  sc('Come è suonato questo accordo?', ['Spezzato', 'Fermo', 'A battiti'], 'Le note arrivano una alla volta.', { audio: brano({ a: 'Am Am', modo: 'spezzato', bpm: 90 }) }),
  ab('Ascolta e abbina: è sempre l’accordo di Sol', [['Fermo', 'fermo'], ['A battiti', 'battiti'], ['Spezzato', 'spezzato']].map(([n, modo]) => [n, { audio: brano({ a: 'G', modo, bpm: 90 }) }])),
  ta('Spezza l’accordo di Do: Do, Mi, Sol, Mi', 'C4 E4 G4 E4', { perche: 'Su, su e indietro: è un disegno che si può ripetere all’infinito.' }),
  sp('Stessa melodia, altro vestito', [
    'Gli accordi a battiti spingono in avanti. Quelli spezzati scorrono. Quelli fermi lasciano spazio.',
    'Ascolta la stessa melodia: prima con accordi fermi, poi spezzati.'],
    { audio: poi(1, brano({ a: 'C Am', m: 'G4 E4 G4:2 A4 G4 E4:2', bpm: 105 }), brano({ a: 'C Am', m: 'G4 E4 G4:2 A4 G4 E4:2', modo: 'spezzato' })) }),
  sc('In quale suono gli accordi sotto la melodia sono spezzati?', ['spezzato', 'fermo', 'battiti'].map(modo => ({ audio: brano({ a: 'F C', m: 'A4:2 C5:2 G4:4', modo, bpm: 100 }) })), 'Sotto la melodia senti le note scorrere una alla volta.'),
  or('Senti tre accordi di fila. Scrivi come sono suonati', ['A battiti', 'Fermo', 'Spezzato'], { audio: poi(1, brano({ a: 'F', modo: 'battiti', bpm: 100 }), brano({ a: 'G' }), brano({ a: 'C', modo: 'spezzato' })), perche: 'Prima si ripete quattro volte, poi resta tenuto, poi si scioglie in note singole.' }),
  sc('Che cos’è un arpeggio?', ['Un accordo una nota alla volta', 'Una nota molto lunga', 'Un colpo di batteria'], 'Il nome viene dall’arpa, che spesso suona gli accordi così.'),
  pr('Tre vestiti per la tua melodia', [
    'Apri nel Laboratorio una tua melodia. In “Suono, velocità, tonalità” cambia l’accompagnamento: “Accordi lunghi”, poi “A ritmo”, poi “Una nota alla volta”.',
    'Ascolta ogni volta tutto il pezzo e scegli quello che lascia sentire meglio la melodia.',
    'Con chitarra o pianoforte: tieni un accordo che conosci, suonalo prima intero, poi una nota dopo l’altra.'],
    ['Riconosci a orecchio quale dei tre modi sta suonando.'], ['Con lo strumento, correre negli accordi spezzati: tutte le note durano uguale.'], 100)
] },

{ id: 'vuoti-pieni', titolo: 'Vuoti e pieni', passi: [
  sp('Lasciare spazio', [
    'Se tutti suonano tanto, non si distingue niente. Quando la melodia ha molte note, l’accompagnamento può averne poche. E viceversa.',
    'Qui la melodia si ferma e nel vuoto risponde un’altra voce, più in alto e più piano.'],
    { audio: brano({ a: 'C G C', m: 'E4:.5 F4:.5 G4 -:2 D4:.5 E4:.5 F4 -:2 E4 D4 C4:2', m2: '-:2 G5:.5 E5:.5 C5 -:2 F5:.5 D5:.5 B4 -:4', bpm: 95 }) }),
  sc('Dopo i primi quattro clic senti tre battute. Quale è vuota?', ['La seconda', 'La prima', 'La terza'], 'Nella seconda battuta si sentono solo i clic.', { audio: mel('G4 A4 G4 E4 -:4 F4 D4 C4:2', 100, { clic: true }) }),
  trova('Quale melodia ha più silenzio?', s => vuoti(s) >= 4, ['E4 G4 -:2 D4 F4 -:2', 'E4 G4 F4 E4 D4 F4 E4 D4', 'E4 G4 F4 -:1 D4 F4 E4 D4'], 'Metà del tempo è vuota: due note, due battiti di silenzio, e di nuovo.', {}, s => mel(s, 105)),
  { t: 'batteria', d: 'L’ultimo battito resta vuoto: non riempirlo', pista: { r: '..x.....', g: 'x...x...' }, per: 2, bar: 4, bpm: 70, giri: 2, perche: 'Il vuoto sul 4 fa parte del ritmo quanto i colpi.' },
  sp('Riempire a poco a poco', [
    'Per dare movimento a un pezzo puoi tenere gli stessi accordi e cambiare quanti suoni li riempiono.',
    'Qui lo stesso giro si sente due volte: prima solo accordi fermi, poi accordi a battiti, basso e batteria.'],
    { audio: poi(0, brano({ a: 'C G Am F', per: 2, basso: false, bpm: 100 }), brano({ a: 'C G Am F', per: 2, modo: 'battiti', bat: CH })) }),
  sc('Il giro si ripete due volte. La seconda volta che cosa succede?', ['Si svuota', 'Si riempie', 'Resta uguale'], 'Spariscono batteria e basso, restano solo gli accordi tenuti.', { audio: poi(0, brano({ a: 'C Am F G', per: 2, modo: 'battiti', bat: CH, bpm: 100 }), brano({ a: 'C Am F G', per: 2, basso: false })) }),
  { t: 'ritmo', d: 'Ascolta e ripeti. Il secondo battito è vuoto', figure: ['q', 'rq', 'q', 'q'], tempo: '4/4', bpm: 72, ascolta: true, nascosto: true, perche: 'Un colpo, un silenzio, due colpi.' },
  sc('La melodia ha tantissime note. Quale accompagnamento la lascia sentire?', ['Accordi fermi, poche note', 'Arpeggi veloci', 'Batteria fitta e accordi a battiti'], 'Se la melodia è piena, sotto serve spazio.'),
  pr('Togli tre note', [
    'Apri nel Laboratorio una melodia che hai già scritto. Togli tre note, quelle che ti sembrano meno utili: per toglierle basta toccarle.',
    'Togli anche un colpo di batteria. Ascolta, poi decidi se rimettere qualcosa.',
    'A voce: canta la tua melodia e taci dove prima c’erano quelle note.'],
    ['Riconosci ancora la melodia di partenza.'], ['Togliere l’ultima nota della frase: è quella che la chiude.'], 90)
] },

{ id: 'velocita-carattere', titolo: 'Velocità e carattere', passi: [
  sp('Quanto va veloce', [
    'La velocità si misura in <b>battiti al minuto</b>: 60 vuol dire un battito al secondo. I musicisti la chiamano anche <b>tempo</b>.',
    'Ascolta la stessa melodia, prima a 60 e poi a 140.'],
    { audio: poi(1.5, largo(mel('E4 G4 A4 G4 E4 D4 C4:2', 140), 140 / 60), mel('E4 G4 A4 G4 E4 D4 C4:2')) }),
  sc('La stessa melodia, due volte. Quando è più veloce?', ['La prima volta', 'La seconda volta', 'Sono uguali'], 'La seconda volta passa più tempo fra una nota e l’altra.', { audio: poi(2, mel('C4 E4 G4 E4 D4 E4 C4:2', 160), largo(mel('C4 E4 G4 E4 D4 E4 C4:2'), 2)) }),
  sc('A 60 battiti al minuto, quanto dura un battito?', ['Un secondo', 'Mezzo secondo', 'Un minuto'], 'In un minuto ci sono 60 secondi: uno per battito.'),
  ab('Battiti al minuto: abbina il numero al suono', [60, 100, 160].map(b => [String(b), { audio: { seq: Array(b === 60 ? 4 : 6).fill(['x', 1]), bpm: b } }])),
  sp('Il carattere', [
    'Il <b>carattere</b> di un pezzo nasce da più cose insieme: velocità, accompagnamento, note corte e staccate oppure lunghe e legate.',
    'Qui la stessa melodia suona prima come una marcia, poi come una ninna nanna.'],
    { audio: poi(1.5, brano({ a: 'C F G C', per: 2, m: 'C4 E4 F4 A4 G4 D4 C4:2', modo: 'battiti', bat: { r: '..x...x.', g: 'x...x...' }, bpm: 130, corte: .4 }), largo(brano({ a: 'C F G C', per: 2, m: 'C4 E4 F4 A4 G4 D4 C4:2', modo: 'spezzato', bpm: 130 }), 2)) }),
  sc('In questa melodia le note sono…', ['corte e staccate', 'lunghe e legate'], 'Fra una nota e l’altra c’è un piccolo silenzio.', { audio: brano({ m: 'E4 G4 A4 G4 F4 D4 C4:2', bpm: 110, corte: .3 }) }),
  sc('Stesse note, stessa velocità. In quale suono le note sono legate?', [{ audio: mel('G4 E4 F4 D4 E4 C4:2', 100) }, { audio: brano({ m: 'G4 E4 F4 D4 E4 C4:2', bpm: 100, corte: .25 }) }], 'Ogni nota dura fino all’arrivo della successiva.'),
  sc('Scrivi una ninna nanna. Quale velocità è più adatta?', ['Circa 60 battiti al minuto', 'Circa 140 battiti al minuto', 'Circa 190 battiti al minuto'], 'Una ninna nanna culla: servono battiti lenti.'),
  { t: 'ritmo', d: 'Ascolta e ripeti: questo è svelto', figure: ['e', 'e', 'q', 'e', 'e', 'q'], tempo: '4/4', bpm: 92, ascolta: true, nascosto: true, perche: 'Due rapide e una normale, due volte.' },
  pr('Tre velocità', [
    'Apri nel Laboratorio una tua melodia. In “Suono, velocità, tonalità” sposta la velocità: ascoltala a 60, a 100 e a 140. Poi tieni quella che va bene per il carattere che cerchi.',
    'Oppure cantala seguendo il battito qui sotto: parti da 60 e sali un po’ alla volta.'],
    ['Alla fine hai scelto una velocità e sai dire perché.'], ['Correre nella versione lenta: conta i battiti anche quando tieni una nota.'], 90, { metro: { bpm: 60, bar: 4 } })
] }

] },

/* ───────────────────────── 5. LA FORMA ───────────────────────── */
{ id: 'forma', titolo: 'La forma', desc: 'Strofa, ritornello, ponte: una canzone intera', livello: 'avanzato', lezioni: [

{ id: 'strofa-ritornello', titolo: 'Strofa e ritornello', passi: [
  sp('I pezzi di una canzone', [
    'La <b>strofa</b> racconta: quando torna, la musica è la stessa ma le parole di solito cambiano.',
    'Il <b>ritornello</b> torna uguale, musica e parole. È quello che tutti ricordano.',
    'Qui senti una strofa di quattro battute e poi il suo ritornello.'],
    { audio: poi(0, brano({ a: 'Am F C G', m: 'E4:.5 E4:.5 D4 E4:2 C4:.5 C4:.5 D4 C4:2 E4:.5 E4:.5 D4 E4 G4 D4:3 -:1', bpm: 132 }), brano({ a: 'C F G C', m: 'G4:1.5 G4:.5 C5:2 A4 C5 A4:2 B4:1.5 A4:.5 G4 D5 C5:3 -:1', modo: 'battiti', bat: CH })) }),
  sc('Quale pezzo torna di solito con le stesse parole?', ['Il ritornello', 'La strofa', 'Nessuno dei due'], 'Nella strofa la musica torna, ma il testo va avanti.'),
  sp('Come si distinguono', [
    'Spesso il ritornello sta più in alto, è più pieno e ripete la sua idea. La strofa sta più in basso e lascia spazio alle parole.',
    'Non è una regola fissa: conta che i due pezzi siano diversi.'],
    { audio: poi(0, brano({ a: 'C G', m: 'C4 D4 E4 C4 D4:2 -:2', bpm: 115 }), brano({ a: 'F C', m: 'A4 A4 C5:2 G4 G4 C5:2', modo: 'battiti', bat: CH })) }),
  sc('Senti una strofa e un ritornello. Quale dei due pezzi ha le note più alte?', ['Il secondo', 'Il primo', 'Sono alti uguale'], 'Il primo si muove vicino al Do in basso, il secondo intorno al Do in alto.', { audio: poi(0, brano({ a: 'Am G', m: 'C4 C4 D4 E4 D4:2 -:2', bpm: 115 }), brano({ a: 'F C', m: 'C5 A4 C5:2 C5 G4 C5:2', modo: 'battiti', bat: CH })) }),
  or('Il primo pezzo che senti è la strofa, quello diverso è il ritornello. Scrivi l’ordine', ['Strofa', 'Strofa', 'Ritornello', 'Strofa'], { extra: ['Ritornello'], audio: poi(1, mel('C4 D4 E4:2', 110), mel('C4 D4 E4:2'), mel('C5 A4 G4:2'), mel('C4 D4 E4:2')), perche: 'Solo il terzo pezzo parte dall’alto.' }),
  trova('Un ritornello ripete spesso la sua idea. In quale suono la seconda metà è uguale alla prima?', s => { const n = L(s).map(String); return n.slice(0, n.length / 2).join() === n.slice(n.length / 2).join(); }, ['G4 A4 C5:2 G4 A4 C5:2', 'G4 A4 C5:2 B4 G4 D4:2', 'G4 A4 C5:2 C5 A4 G4:2'], 'Le stesse tre note, due volte.', {}, s => mel(s, 115)),
  sc('Che cosa cambia di solito fra la prima e la seconda strofa?', ['Le parole', 'La melodia', 'Gli accordi'], 'La musica resta, la storia va avanti.'),
  or('La canzone comincia con la strofa e alterna i due pezzi. Scrivi la sua forma', ['Strofa', 'Ritornello', 'Strofa', 'Ritornello'], { perche: 'È una delle forme più usate nelle canzoni.' }),
  pr('Un ritornello per la tua strofa', [
    'Apri nel Laboratorio quattro battute che hai già scritto: saranno la strofa. In “Suono, velocità, tonalità” passa a 8 battute: le prime quattro si copiano da sole.',
    'Riscrivi le ultime quattro come ritornello: note più alte e un’idea che si ripete. Cambia anche qualche accordo.',
    'A voce: canta la strofa piano e il ritornello più deciso.'],
    ['Senti il punto in cui comincia il ritornello.'], ['Fare due pezzi troppo simili: cambia almeno altezza o ritmo.'], 120)
] },

{ id: 'ponte-sorpresa', titolo: 'Il ponte e la sorpresa', passi: [
  sp('Il ponte', [
    'Dopo qualche giro di strofa e ritornello, l’orecchio sa già che cosa arriva. Il <b>ponte</b> porta qualcosa di nuovo.',
    'Di solito si sente una volta sola, verso la fine, e riporta al ritornello. Qui: ritornello, ponte, ritornello.'],
    { audio: poi(0, brano({ a: 'C G', m: 'G4 A4 C5:2 B4 A4 G4:2', bpm: 118, modo: 'battiti', bat: CH }), brano({ a: 'Dm G', m: 'F4:1.5 F4:.5 F4 E4 D4:2 G4:2', modo: 'spezzato' }), brano({ a: 'C C', m: 'G4 A4 C5:2 C5:4', modo: 'battiti', bat: CH })) }),
  sc('Quante volte si sente di solito il ponte?', ['Una volta', 'Dopo ogni strofa', 'Dopo ogni ritornello'], 'Serve a rinfrescare l’ascolto: se tornasse spesso, non sarebbe più una novità.'),
  or('Il primo pezzo che senti è il ritornello, quello nuovo è il ponte. Scrivi l’ordine', ['Ritornello', 'Ritornello', 'Ponte', 'Ritornello'], { extra: ['Ponte'], audio: poi(1, mel('C5 G4 A4:2', 115), mel('C5 G4 A4:2'), mel('D4:.5 E4:.5 F4 D4:2'), mel('C5 G4 A4:2')), perche: 'Il terzo pezzo sta più in basso e ha un altro ritmo.' }),
  sp('Prima l’abitudine, poi la sorpresa', [
    'Una sorpresa si sente solo se prima c’è un’abitudine. Ripeti, poi cambia una cosa: un accordo, un silenzio, una nota più lunga.',
    'Qui la frase torna due volte. La seconda, al posto dell’accordo di Do, arriva La minore.'],
    { audio: poi(0, brano({ a: 'C F G C', per: 2, m: 'E4 G4 A4 F4 G4 D4 C4:2', bpm: 95 }), brano({ a: 'C F G Am', per: 2, m: 'E4 G4 A4 F4 G4 D4 C4:2' })) }),
  sc('Quattro volte la stessa idea, ma una è diversa. Quale?', ['La terza', 'La seconda', 'La quarta'], 'La terza volta il motivo sale invece di scendere.', { audio: poi(1, mel('G4 F4 E4', 115), mel('G4 F4 E4'), mel('G4 A4 C5'), mel('G4 F4 E4')) }),
  sc('Il motivo si ripete. Che sorpresa c’è alla fine?', ['Un silenzio improvviso', 'Una nota più alta', 'Un ritmo più veloce'], 'La nota di casa si fa aspettare: prima c’è un vuoto.', { audio: mel('G4 E4 D4 C4 G4 E4 D4 C4 G4 E4 D4 -:3 C4:2', 115) }),
  sc('Tre file di accordi: due tornano al Do. Quale invece ti sorprende alla fine?', ['C F G Am', 'C F G C', 'C G F C'].map(a => ({ audio: brano({ a, per: 2, bpm: 85 }) })), 'Al posto dell’accordo di Do arriva La minore.'),
  sc('Perché prima di una sorpresa conviene ripetere?', ['Per creare un’attesa', 'Per riposare le dita', 'Per andare più veloce'], 'Se l’orecchio non si aspetta niente, niente lo può sorprendere.'),
  pr('Quattro battute di ponte', [
    'Nel Laboratorio comincia una canzone nuova: saranno le quattro battute del tuo ponte. Parti da un accordo diverso dal Do, per esempio Fa o La minore.',
    'Finisci sull’accordo di Sol: l’orecchio aspetterà il Do del ritornello. Usa un ritmo diverso dalle tue altre melodie.'],
    ['Alla fine delle quattro battute senti che deve arrivare qualcosa.'], ['Finire sul Do: il ponte si chiude e non porta più al ritornello.'], 120)
] },

{ id: 'cominciare-finire', titolo: 'Cominciare e finire', passi: [
  sp('L’introduzione', [
    'L’<b>introduzione</b> prepara l’orecchio prima che entri la melodia. Può bastare il giro di accordi suonato una volta.',
    'Qui ci sono due battute di accordi, poi la melodia.'],
    { audio: brano({ a: 'C G C G C', m: 'E4:1.5 F4:.5 G4 E4 D4:2 B3:2 C4:4', dal: { m: 8 }, modo: 'spezzato', bpm: 112 }) }),
  sc('L’accordo cambia a ogni battuta. Quante battute passano prima della melodia?', ['Due', 'Una', 'Quattro'], 'Senti due accordi, uno per battuta, poi comincia la melodia.', { audio: brano({ a: 'Am F G C', m: 'B4 A4 G4 D4 E4:4', dal: { m: 8 }, modo: 'battiti', bpm: 105 }) }),
  sp('Partire con la rincorsa', [
    'Una melodia può cominciare un po’ prima del battito 1, con una o due note di rincorsa. Si chiama <b>anacrusi</b>.',
    'Dopo i primi quattro clic, conta: uno, due, tre, e sul quattro partono due note rapide. L’1 cade sulla nota lunga.'],
    { audio: mel('-:3 D4:.5 E4:.5 G4:2 E4 D4 C4:4', 95, { clic: true }) }),
  sc('Il clic più forte è l’1. In quale suono la melodia parte prima dell’1, con la rincorsa?', ['-:3 G4 C5:2 G4 E4 D4:2 C4:2', 'C5:2 G4 E4 D4:2 C4:2'].map(s => ({ audio: mel(s, 110, { clic: true }) })), 'La prima nota arriva sul 4, poi quella lunga cade sull’1.'),
  sp('Tre modi di finire', [
    '<b>Chiuso</b>: nota di casa e accordo di casa insieme. <b>Aperto</b>: ti fermi lontano da casa, e resta una domanda.',
    '<b>Sfumando</b>: il motivo continua e il volume scende fino al silenzio. Li senti in quest’ordine.'],
    { audio: poi(1.5, brano({ a: 'G C', per: 2, m: 'B3 D4 C4:2', bpm: 100 }), brano({ a: 'F G', per: 2, m: 'A4 C5 B4:2' }), sfuma('E4:.5 G4:.5 A4')) }),
  ab('Ascolta tre finali e abbina', [['Chiuso', { audio: brano({ a: 'F G C', per: 2, m: 'A4 F4 G4 B4 C5:2', bpm: 100 }) }], ['Aperto', { audio: brano({ a: 'C F G', per: 2, m: 'E4 G4 A4 F4 D4:2', bpm: 100 }) }], ['Sfumando', { audio: sfuma('C5:.5 G4:.5 E4', 100) }]]),
  sc('Come finisce questo pezzo?', ['Aperto', 'Chiuso', 'Sfumando'], 'Si ferma sull’accordo di Sol, in tensione, e il volume non cala.', { audio: brano({ a: 'C Am F G', per: 2, m: 'G4 E4 A4 E4 F4 A4 G4:2', bpm: 90 }) }),
  ta('Chiudi il pezzo: Sol, La, Si e poi la nota di casa in alto', 'G4 A4 B4 C5', { perche: 'Il Si tira verso il Do, e il Do chiude.' }),
  pr('Un inizio e una fine', [
    'Nel Laboratorio usa 8 battute. Nelle prime due lascia solo l’accompagnamento. Nelle quattro in mezzo scrivi la melodia.',
    'Le ultime due sono il finale. Scegli: chiuso, sul Do, oppure aperto, sull’accordo di Sol.'],
    ['Si capisce quando comincia la melodia.', 'Sai dire se il tuo finale è chiuso o aperto.'], ['Introduzione più lunga del resto: due battute bastano.'], 120)
] },

{ id: 'chi-suona-cosa', titolo: 'Chi suona cosa', passi: [
  sp('Arrangiare', [
    'Decidere quali strumenti suonano, e quando, si chiama <b>arrangiare</b>.',
    'Ogni parte ha un compito. La melodia parla, gli accordi colorano, il basso dà peso, la batteria tiene il passo.',
    'Qui entrano una alla volta: batteria, basso, accordi, melodia.'],
    { audio: brano({ a: 'C C C C G C', m: 'E4 G4 E4 C5 B4 G4 D5:2 C5:4', bat: CH, modo: 'battiti', bpm: 125, dal: { s: 4, a: 8, m: 12 } }) }),
  or('In che ordine entrano le parti?', ['Accordi', 'Batteria', 'Melodia'], { extra: ['Basso'], audio: brano({ a: 'Am F Am F', m: 'E4:.5 A4:.5 C5 A4:2 A4:.5 G4:.5 F4 A4:2', basso: false, bat: CH, bpm: 115, dal: { b: 4, m: 8 } }), perche: 'Prima gli accordi tenuti, poi i tamburi, infine la melodia.' }),
  ab('Abbina ogni parte al suo compito', [['Melodia', 'La parte che canticchi'], ['Accordi', 'Danno il colore'], ['Basso', 'Dà peso, sta sotto a tutto'], ['Batteria', 'Tiene il passo']]),
  sc('Melodia, accordi, basso, batteria: chi manca qui?', ['La batteria', 'La melodia', 'Gli accordi'], 'Senti la melodia, gli accordi e il basso, ma nessun tamburo.', { audio: brano({ a: 'C F G C', per: 2, m: 'G4 E4 F4 A4 G4 B4 C5:2', modo: 'battiti', bpm: 95 }) }),
  sp('Togliere per far notare', [
    'Se vuoi che un momento si noti, svuota quello subito prima.',
    'Qui, nella terza battuta, basso e batteria tacciono. Quando rientrano, la quarta sembra più grande.'],
    { audio: brano({ a: 'Am F G C', m: 'E4 E4 A4:2 A4 A4 C5:2 B4:2 D5:2 C5:4', modo: 'battiti', bat: CH, muta: [2], bpm: 112 }) }),
  sc('Quattro battute, un accordo ciascuna. In quale sparisce la batteria?', ['Nella seconda', 'Nella prima', 'Nella quarta'], 'Nella seconda restano solo gli accordi, poi i tamburi rientrano.', { audio: brano({ a: 'C G Am F', modo: 'battiti', bat: CH, muta: [1], bpm: 105 }) }),
  sc('In quale suono la melodia è la parte più alta?', [{ audio: brano({ a: 'C F', m: 'E5 G5 E5:2 F5 E5 C5:2', bpm: 95 }) }, { audio: brano({ a: 'C F', m: 'E3 G3 E3:2 F3 E3 C3:2', su: 12, basso: false, bpm: 95 }) }], 'Gli accordi stanno sotto e la melodia si stacca bene.'),
  { t: 'batteria', d: 'Una battuta che annuncia il ritornello', pista: { r: '....xxxx', g: 'x.x.....' }, per: 2, bar: 4, bpm: 62, giri: 2, testo: 'Due colpi di cassa sull’1 e sul 2, poi quattro colpi rapidi di rullante.', perche: 'I colpi di rullante che si infittiscono avvisano che sta per cambiare qualcosa.' },
  pr('Entrano uno alla volta', [
    'Nel Laboratorio comincia una canzone nuova e in “Batteria” scegli “Nessuna”: restano gli accordi e il basso. Ascolta.',
    'Aggiungi una melodia di poche note e riascolta. Per ultima rimetti la batteria.',
    'Oppure fallo con la voce e il corpo: batti il ritmo, poi canta il basso, poi la melodia.'],
    ['Sai dire che cosa aggiunge ogni parte.'], ['Mettere tutto insieme subito: non senti più il lavoro di ciascuna parte.'], 120)
] }

] },

/* ───────────────────────── 6. MESTIERE ───────────────────────── */
{ id: 'mestiere', titolo: 'Mestiere', desc: 'Variare, scrivere in minore, usare le parole, finire', livello: 'avanzato', lezioni: [

{ id: 'variare-tema', titolo: 'Variare un tema', passi: [
  sp('Il tema e le variazioni', [
    'Un <b>tema</b> è la melodia principale di un pezzo. <b>Variarlo</b> vuol dire cambiarlo lasciandolo riconoscibile.',
    'Mozart scrisse dodici variazioni su questo tema: è “Ah! vous dirai-je, maman”, tradizionale francese.'],
    { audio: mel(MAMAN, 135) }),
  sc('Che cos’è una variazione?', ['Un tema cambiato ma riconoscibile', 'Una canzone del tutto nuova', 'Un errore di chi suona'], 'Se il tema non si riconosce più, è un’altra melodia.'),
  sp('Quattro modi', [
    '<b>Ritmo</b>: stesse note, durate diverse. <b>Note in più</b>: riempi i salti con dei passi.',
    '<b>Specchio</b>: dove il tema sale tu scendi, e viceversa. <b>Durate doppie</b>: ogni nota dura il doppio.',
    'Qui senti un tema breve, poi lo stesso con note in più.'],
    { audio: poi(1.5, mel('C4 E4 G4 E4 F4 D4 C4:2', 115), mel('C4:.5 D4:.5 E4:.5 F4:.5 G4:.5 F4:.5 E4 F4:.5 E4:.5 D4 C4:2')) }),
  sc('Prima il tema, poi la variazione. Che cosa è cambiato?', ['Il ritmo', 'Ci sono note in più', 'È allo specchio'], 'Le note sono le stesse sei, ma alcune si allungano e altre si accorciano.', { audio: poi(1.5, mel('G4 A4 G4 E4 D4:2 C4:2', 115), mel('G4:1.5 A4:.5 G4:1.5 E4:.5 D4:.5 C4:3.5')) }),
  sc('Senti un tema e la sua variazione. Che cosa è successo?', ['È allo specchio', 'Durate doppie', 'Ci sono note in più'], 'Dove il tema saliva la variazione scende, della stessa misura.', { audio: poi(1.5, mel('G4 A4 B4 G4 C5:4', 115), mel('G4 F4 E4 G4 D4:4')) }),
  ta('Fai lo specchio. Il tema sale: Mi, Fa, Sol. Tu parti dal Mi e scendi', 'E4 D4 C4', { a: 'G4', perche: 'Due passi in su diventano due passi in giù.' }),
  ta('Il tema salta: Do, Sol. Aggiungi tutte le note in mezzo', 'C4 D4 E4 F4 G4', { a: 'G4', perche: 'Il salto diventa una salita a passi.' }),
  or('Senti un tema, poi tre variazioni. Scrivi che cosa fa ognuna', ['Durate doppie', 'Specchio', 'Note in più'], { extra: ['Uguale al tema'], audio: poi(1.5, mel('E4 F4 E4 G4', 130), mel('E4:2 F4:2 E4:2 G4:2'), mel('E4 D4 E4 C4'), mel('E4:.5 F4:.5 E4:.5 F4:.5 G4:2')), perche: 'Prima il tema si allarga, poi si capovolge, poi riempie il salto fra Mi e Sol.' }),
  pr('Una tua variazione', [
    'Nel Laboratorio scrivi un tema di due battute, o riprendine uno tuo. Con Copia e Incolla ripetilo nella terza e nella quarta.',
    'Adesso trasforma la copia in una variazione. Scegli un modo solo: ritmo diverso, note in più oppure specchio.',
    'A voce: canta il tema due volte uguale, poi due volte variato.'],
    ['Nella variazione riconosci ancora il tema.'], ['Usare tutti i modi insieme: diventa un’altra melodia.'], 120)
] },

{ id: 'minore-tonalita', titolo: 'In minore, e cambiare casa', passi: [
  sp('Una casa più scura', [
    'Finora casa era il Do e l’accordo di casa era maggiore: eravamo in <b>Do maggiore</b>.',
    'Con le stesse note puoi scegliere un’altra casa, il La, con l’accordo di La minore. Sei in <b>La minore</b> e il colore si fa più scuro.'],
    { audio: brano({ a: 'Am F G Am', m: 'A4:1.5 B4:.5 C5:2 A4 G4 F4:2 G4:1.5 A4:.5 B4:2 A4:4', bpm: 112 }) }),
  sc('Dov’è casa in questa melodia?', ['Sul La: è in La minore', 'Sul Do: è in Do maggiore'], 'Comincia e finisce con l’accordo di La minore, e l’ultima nota è il La.', { audio: brano({ a: 'Am G Am', m: 'E4 A4 C5 A4 B4:2 G4:2 A4:4', bpm: 105 }) }),
  sc('Ascolta come comincia e come finisce. Dov’è casa?', ['Sul Do: è in Do maggiore', 'Sul La: è in La minore'], 'Comincia e finisce con l’accordo di Do, e l’ultima nota è il Do.', { audio: brano({ a: 'C G C', m: 'E4 G4 C5 G4 B4:2 G4:2 C5:4', bpm: 105 }) }),
  sp('Il tasto che tira', [
    'In La minore si usa spesso l’accordo di <b>Mi maggiore</b>: Mi, Sol diesis, Si. <b>Diesis</b> vuol dire il tasto subito a destra.',
    'Il Sol diesis è attaccato al La e tira verso casa. Qui senti La minore, Re minore, Mi maggiore, La minore.'],
    { fig: kb('E4 G#4 B4'), audio: brano({ a: 'Am Dm E Am', m: 'C5 B4 A4:2 D5 C5 A4:2 G#4:2 B4:2 A4:4', bpm: 112 }) }),
  ta('Costruisci l’accordo di Mi maggiore: Mi, Sol diesis (nero), Si', 'E4 G#4 B4', { perche: 'Il Sol diesis è il tasto nero subito a destra del Sol.' }),
  sp('Spostare tutto', [
    'La <b>tonalità</b> dice dov’è casa. Se sposti tutte le note della stessa distanza, la melodia si riconosce ma casa cambia: si dice <b>trasportare</b>.',
    'Serve, per esempio, quando una canzone è troppo alta per la tua voce. Qui la stessa melodia parte dal Do e poi dal Re.'],
    { audio: poi(1.5, mel('C4 E4 G4 E4 F4 D4 C4:2', 120), mel(sposta('C4 E4 G4 E4 F4 D4 C4:2', 2))) }),
  trova('Ascolta il modello. Quale suono è la stessa melodia, trasportata più in alto?', s => semitoni(s) === semitoni('E4 G4 A4 G4 E4:2'), [sposta('E4 G4 A4 G4 E4:2', 5), 'A4 C5 D5 E5 A4:2', 'A4 G4 E4 G4 A4:2'], 'Parte più in alto, ma sale e scende delle stesse distanze.', { audio: mel('E4 G4 A4 G4 E4:2', 105) }, s => mel(s, 105)),
  ta('Do, Re, Mi trasportato sul Sol diventa Sol, La, Si. Suona prima l’uno e poi l’altro', 'C4 D4 E4 G4 A4 B4', { perche: 'Le distanze fra le note sono identiche: cambia solo il punto di partenza.' }),
  sc('Una canzone è troppo alta per la tua voce. Che cosa fai?', ['La trasporto più in basso', 'La suono più piano', 'La suono più lenta'], 'Si spostano tutte le note insieme, e gli accordi con loro.'),
  pr('Quattro battute in minore', [
    'Nel Laboratorio comincia una canzone nuova. In “Suono, velocità, tonalità” scegli La minore. Metti gli accordi La minore, Fa, Sol, La minore e scrivi una melodia che finisce sul La.',
    'Poi cambia la tonalità in Re minore: note e accordi si spostano tutti insieme.',
    'A voce: canta una tua melodia, poi ricantala partendo più in basso.'],
    ['Con il La alla fine la melodia sembra arrivata.', 'Dopo lo spostamento riconosci la stessa melodia.'], ['Finire sul Do: in La minore la casa è il La.'], 120)
] },

{ id: 'parole-melodia', titolo: 'Parole e melodia', passi: [
  sp('Gli accenti', [
    'Ogni parola ha un <b>accento</b>: la sillaba che dici più forte. LU-na, cit-TÀ, MU-si-ca.',
    'Anche nella battuta i battiti non pesano uguale: il primo è il più forte, poi viene il terzo. Gli accenti delle parole stanno bene lì.'],
    { audio: { seq: [1, .35, .7, .35, 1, .35, .7, .35].map(v => ['x', 1, v]), bpm: 90 } }),
  sc('Dove cade l’accento nella parola “finestra”?', ['fi-NE-stra', 'FI-ne-stra', 'fi-ne-STRA'], 'Dilla ad alta voce: la sillaba più forte è quella in mezzo.'),
  ab('Il colpo forte è la sillaba in maiuscolo: abbina', [['LU-na', [[1, 1], [1, .3]]], ['cit-TÀ', [[.5, .3], [1.5, 1]]], ['MU-si-ca', [[1, 1], [.5, .3], [1, .3]]]].map(([n, l]) => [n, { audio: { seq: l.map(([d, v]) => ['G4', d, v]), bpm: 90, strum: 'piano' } }])),
  sp('Una nota per sillaba', [
    'Ecco una frase inventata: “la BAR-ca VA nel POR-to”. Una nota per sillaba, e gli accenti sui battiti forti.',
    '“La” non ha accento, quindi fa da rincorsa: cade sul battito 4, prima dell’1. Dopo i primi quattro clic conta: uno, due, tre, <b>la</b>.'],
    { audio: mel('-:3 G4 C5 A4 G4 E4 D4:2 C4:2', 95, { clic: true }) }),
  sc('Una nota per sillaba: quante ne servono per “domani parto presto”?', ['Sette', 'Cinque', 'Tre'], 'Do-ma-ni par-to pre-sto: sette sillabe.'),
  sc('Quale suono segue l’accento di “do-MA-ni”?', [[.3, 1, .3], [1, .3, .3], [.3, .3, 1]].map(l => ({ audio: { seq: l.map(v => ['G4', v === 1 ? 1.5 : .75, v]), bpm: 95, strum: 'piano' } })), 'Debole, forte, debole: la seconda sillaba pesa di più.'),
  sc('In “domani parto presto”, quale sillaba metti sul battito 1?', ['ma', 'do', 'ni'], '“Ma” è la prima sillaba accentata, e “do” fa da rincorsa.'),
  { t: 'ritmo', d: 'Batti le sillabe: SOle CALdo sul MAre', figure: ['q', 'q', 'q', 'e', 'e', 'h', 'h'], tempo: '4/4', bpm: 68, ascolta: true, nascosto: false, perche: '“So”, “cal” e “ma” cadono sui battiti forti. “Do” e “sul” sono le due note rapide.' },
  sc('Una sillaba debole cade sul battito 1, lunga e forte. Che effetto fa?', ['La parola sembra detta male', 'La parola diventa più alta', 'La parola non si sente più'], 'È come dire “lu-NA”: si capisce, ma suona storto.'),
  pr('Una frase tua', [
    'Scrivi su un foglio una frase corta su una cosa che vedi adesso. Dilla ad alta voce e sottolinea gli accenti.',
    'Batti il piede e ripetila finché gli accenti cadono sui battiti forti.',
    'Poi dai una nota a ogni sillaba, cantando o nel Laboratorio.'],
    ['Cantata, la frase si capisce come quando la dici.'], ['Stringere troppe sillabe in un battito: accorcia la frase.', 'Partire sempre sull’1: se la prima sillaba è debole, usa la rincorsa.'], 120)
] },

{ id: 'finire-canzone', titolo: 'Copiare, imparare, finire', passi: [
  sp('Copiare per imparare', [
    'Per secoli chi componeva ha imparato ricopiando la musica degli altri. Puoi farlo anche tu: ritrova a orecchio una melodia che ami e guarda com’è fatta.',
    'Poi tieni solo lo scheletro. Qui senti l’inizio dell’“Inno alla gioia” di Beethoven, e dopo una melodia nuova con lo stesso ritmo.'],
    { audio: poi(1.5, mel(INNO_D, 150), mel('C4 E4 D4 C4 E4 G4 F4 E4 A4 G4 F4 E4 D4:1.5 E4:.5 C4:2')) }),
  trova('Ascolta il modello. Quale suono ha lo stesso ritmo ma note diverse?', s => durate(s) === '1,0.5,0.5,1,1', ['E4 F4:.5 G4:.5 C5 A4', 'C4 E4 G4 E4', 'C4:2 E4:.5 G4:.5 E4'], 'Lunga, due rapide, due lunghe: lo stesso disegno, con altre note.', { audio: mel('G4 E4:.5 D4:.5 C4 D4', 90) }, s => mel(s, 90)),
  sp('Di chi è una canzone', [
    'La melodia e il testo appartengono a chi li ha scritti: è il <b>diritto d’autore</b>. In Italia, di norma, dura fino a settant’anni dopo la morte dell’autore.',
    'Le idee generali invece sono di tutti: la forma strofa e ritornello, un giro di accordi molto comune, un tipo di ritmo.',
    'Sono indicazioni di massima, non consigli legali. Se vuoi pubblicare qualcosa che viene da altri, chiedi a una persona esperta.']),
  sc('Che cosa puoi prendere da una canzone recente senza copiarla?', ['La forma, cioè l’ordine dei pezzi', 'Le parole del ritornello', 'La melodia, nota per nota'], 'La forma è un’idea generale, melodia e testo sono di chi li ha scritti.'),
  sc('Su quale melodia puoi scrivere liberamente le tue variazioni?', ['Un tema di Beethoven, morto nel 1827', 'Una canzone uscita l’anno scorso', 'La sigla di una serie di oggi'], 'Sono passati molto più di settant’anni dalla morte dell’autore.'),
  ab('La canzone non funziona? Abbina il problema al rimedio', [['Non ti resta in testa', 'Ripeti di più il motivo'], ['Sembra non finire mai', 'Chiudi sulla nota di casa'], ['Manca il fiato per cantarla', 'Aggiungi delle pause'], ['Il ritornello non si distingue', 'Portalo più in alto']]),
  sp('Arrivare in fondo', [
    'Finire è un’abilità a parte. Si impara arrivando in fondo, anche con una canzone molto semplice.',
    'Un piano possibile: strofa, ritornello, strofa, ritornello, ponte, ritornello. Qui lo senti in miniatura.'],
    { audio: poi(0, ...['S', 'R', 'S', 'R', 'P', 'F'].map(k => ({ S: brano({ a: 'Am', m: 'C4 D4 E4:2', bpm: 105 }), R: brano({ a: 'F G', per: 2, m: 'A4 C5 B4:2', modo: 'battiti', bat: CH, bpm: 105 }), P: brano({ a: 'Dm G', per: 2, m: 'F4:.5 E4:.5 D4 G4:2', modo: 'spezzato', bpm: 105 }), F: brano({ a: 'F G C C', per: 2, m: 'A4 C5 B4:2 C5:4', modo: 'battiti', bat: CH, bpm: 105 }) }[k]))) }),
  or('Strofa e ritornello si alternano, il ponte arriva prima dell’ultimo ritornello. Scrivi la forma', ['Strofa', 'Ritornello', 'Strofa', 'Ritornello', 'Ponte', 'Ritornello'], { perche: 'Con tre idee sole hai già sei pezzi.' }),
  sc('Questa è l’ultima frase di una canzone. Che cosa le manca per chiudere?', ['La nota di casa alla fine', 'Una nota più alta', 'Un ritmo più svelto'], 'Si ferma sul Re, con l’accordo di Sol: il Do non arriva.', { audio: brano({ a: 'C F G', per: 2, m: 'G4 E4 F4 A4 D4:2', bpm: 90 }) }),
  pr('Finisci una canzone', [
    'Apri il Laboratorio e scegli il pezzo che ti convince di più. Completalo: un accordo in ogni battuta, una melodia che torna a casa, la batteria.',
    'Dagli un titolo: il resto si salva da solo. Poi fallo sentire a qualcuno, o cantalo e registralo con il telefono.',
    'Domani riascoltalo e cambia una cosa sola.'],
    ['Ha un inizio, una fine e un titolo.'], ['Ricominciare ogni volta da capo: correggi quello che c’è.', 'Aspettare l’idea perfetta: la prossima canzone ti insegnerà il resto.'], 120)
] }

] }

] });
}
