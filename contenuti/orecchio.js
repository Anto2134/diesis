/* Allenamento dell’orecchio, livello base.
   Regola del file: la risposta giusta è calcolata dalle stesse note che si sentono, mai scritta a parte. */
{
const M = Musica;
const sp = (titolo, testo, altro) => ({ t: 'spiega', titolo, testo, ...altro });
const sc = (d, opz, perche, altro) => ({ t: 'scelta', d, opz, perche, ...altro });
const au = (seq, bpm = 90, altro) => ({ seq, bpm, strum: 'piano', ...altro });
const fila = (note, bpm = 90, altro) => au(note.map(n => [n, 1]), bpm, altro);
const lente = (note, altro) => au(note.map(n => [n, 2]), 100, altro);
const una = (n, altro) => au([[n, 2]], 90, altro);
const tast = (evid, altro) => ({ k: 'tastiera', da: 'C4', a: 'B4', evid, nomi: false, ...altro });

/* ── altezze ── */
const spiegaCoppia = (a, b) => {
  const su = M.midi(b) > M.midi(a), d = Math.abs(M.midi(b) - M.midi(a));
  return d >= 12 ? `Il secondo è molto più ${su ? 'alto e sottile' : 'basso e profondo'} del primo.`
    : d >= 5 ? `Per imitare il secondo la voce deve ${su ? 'salire' : 'scendere'} parecchio.`
    : `Per imitare il secondo la voce ${su ? 'sale' : 'scende'} di poco.`;
};
const conf = (a, b, altro) => sc('Il secondo suono, rispetto al primo, è…',
  M.midi(b) > M.midi(a) ? ['più acuto', 'più grave'] : ['più grave', 'più acuto'], spiegaCoppia(a, b), { audio: lente([a, b]), ...altro });
const quale = (che, note, altro) => {
  const ord = [...note].sort((x, y) => che === 'acuto' ? M.midi(y) - M.midi(x) : M.midi(x) - M.midi(y));
  return sc(`Quale di questi suoni è il più ${che}?`, ord.map(n => ({ audio: una(n, altro) })),
    che === 'acuto' ? 'Il più acuto è quello che ti fa salire di più con la voce.' : 'Il più grave è quello che ti fa scendere di più con la voce.');
};
const ORDINALI = ['Il primo', 'Il secondo', 'Il terzo', 'Il quarto'];
const posizione = (che, note) => {
  const m = note.map(M.midi), k = m.indexOf(che === 'acuto' ? Math.max(...m) : Math.min(...m));
  return sc(`Senti ${['', '', 'due', 'tre', 'quattro'][note.length]} suoni di fila. Qual è il più ${che}?`, [ORDINALI[k], ...ORDINALI.slice(0, note.length).filter((_, i) => i !== k)],
    `Riascolta e aspetta il suono più ${che === 'acuto' ? 'alto' : 'basso'}: è ${ORDINALI[k].toLowerCase()}.`, { audio: lente(note) });
};
const NOMI3 = ['Grave', 'Medio', 'Acuto'];
const ordine3 = note => {
  const o = [...note].map(M.midi).sort((a, b) => a - b);
  return { t: 'ordina', d: 'Ascolta i tre suoni e scrivi l’ordine in cui arrivano', giusto: note.map(n => NOMI3[o.indexOf(M.midi(n))]), audio: lente(note) };
};
const abbina3 = note => ({ t: 'abbina', d: 'Ascolta e abbina', coppie: [...note].sort((a, b) => M.midi(a) - M.midi(b)).map((n, i) => [NOMI3[i], { audio: una(n) }]) });

/* ── uguale o diverso, sale o scende ── */
const uguali = (a, b, bpm = 110) => {
  const no = a.map((n, i) => n === b[i] ? -1 : i).filter(i => i >= 0), corto = a.length === 1;
  return sc(corto ? 'I due suoni sono…' : 'Le due melodie sono…', no.length ? [corto ? 'diversi' : 'diverse', 'uguali'] : ['uguali', corto ? 'diversi' : 'diverse'],
    no.length ? (corto ? spiegaCoppia(a[0], b[0]) : `Nella seconda cambia ${['il primo', 'il secondo', 'il terzo', 'il quarto', 'il quinto'][no[0]]} suono.`) : corto ? 'Il suono torna identico, alla stessa altezza.' : 'Ogni suono torna identico, alla stessa altezza.',
    { audio: au([...a.map(n => [n, corto ? 2 : 1]), [null, corto ? .5 : 1.5], ...b.map(n => [n, corto ? 2 : 1])], bpm) });
};
const cambiata = (a, b) => {
  const k = a.findIndex((n, i) => n !== b[i]);
  return sc('Due melodie quasi uguali. Quale suono è cambiato?', [ORDINALI[k], ...ORDINALI.slice(0, a.length).filter((_, i) => i !== k)],
    `Nella seconda melodia ${ORDINALI[k].toLowerCase()} suono è più ${M.midi(b[k]) > M.midi(a[k]) ? 'acuto' : 'grave'}.`,
    { audio: au([...a.map(n => [n, 1]), [null, 2], ...b.map(n => [n, 1])], 100) });
};
const coppieInFila = coppie => ({ t: 'ordina', d: 'Senti tre coppie di suoni. Per ognuna scrivi se i due suoni sono uguali o diversi', giusto: coppie.map(([a, b]) => a === b ? 'Uguali' : 'Diversi'), extra: ['Uguali', 'Diversi'], audio: au(coppie.flatMap(([a, b]) => [[a, 1], [b, 1], [null, 1.5]]), 85) });
const mossa = (a, b) => M.midi(b) > M.midi(a) ? 'Sale' : M.midi(b) < M.midi(a) ? 'Scende' : 'Resta uguale';
const mosse = note => note.slice(1).map((n, i) => mossa(note[i], n));
const direzione = (note, bpm = 100) => {
  const g = [...new Set(mosse(note))]; if (g.length !== 1) throw new Error('direzione non unica: ' + note);
  return sc('Che cosa fa questa melodia?', [g[0], ...['Sale', 'Scende', 'Resta uguale'].filter(x => x !== g[0])],
    { Sale: 'Ogni suono è più acuto di quello prima.', Scende: 'Ogni suono è più grave di quello prima.', 'Resta uguale': 'È sempre lo stesso suono, ripetuto.' }[g[0]], { audio: fila(note, bpm) });
};
const FORME = { 'Sale,Scende': 'Sale e poi scende', 'Scende,Sale': 'Scende e poi sale', Sale: 'Sale sempre', Scende: 'Scende sempre' };
const formaDi = note => FORME[mosse(note).filter((x, i, a) => x !== a[i - 1]).join()];
const forma = (note, bpm = 100) => {
  const g = formaDi(note); if (!g) throw new Error('forma: ' + note);
  return sc('Che forma ha questa melodia?', [g, ...Object.values(FORME).filter(x => x !== g)], 'Segui la melodia con un dito nell’aria: il dito fa lo stesso disegno.', { audio: fila(note, bpm) });
};
/* fra più melodie, una sola ha la forma chiesta */
const trovaForma = (d, g, melodie, perche) => {
  const si = melodie.filter(n => formaDi(n) === g); if (si.length !== 1) throw new Error('trovaForma: ' + g);
  return sc(d, [si[0], ...melodie.filter(n => n !== si[0])].map(n => ({ audio: fila(n) })), perche);
};
const percorso = note => ({ t: 'ordina', d: 'Quattro suoni, tre mosse. Scrivi che cosa fa la melodia', giusto: mosse(note), extra: ['Sale', 'Scende', 'Resta uguale'].filter(x => !mosse(note).includes(x)), audio: fila(note, 70) });
/* la prima opzione è la copia del modello */
const copia = (note, altre, bpm = 100) => sc('Ascolta il modello, poi trova la melodia identica', [note, ...altre].map(n => ({ audio: fila(n, bpm) })), 'Tieni a mente il primo e l’ultimo suono del modello: spesso basta.', { audio: fila(note, bpm) });

/* ── ritmi detti con le sillabe: ta = 1 battito, ta-a = 2, ti-ti = due colpi in un battito, sst = silenzio ── */
const rit = (figs, bpm = 80) => au(figs.map(f => [f[0] === 'r' ? null : 'G4', M.durata(f)]), bpm, { clic: true });
const sill = figs => { const o = []; for (let i = 0; i < figs.length; i++) { const f = figs[i]; if (f === 'e') { o.push('ti-ti'); i++; } else o.push({ q: 'ta', h: 'ta-a', w: 'ta-a-a-a', rq: 'sst' }[f]); } return o; };
const dillo = figs => sill(figs).join(' ');
const cheRitmo = (figs, altri, perche, bpm) => sc('Che ritmo senti?', [figs, ...altri].map(dillo), perche, { audio: rit(figs, bpm) });
const qualeSuono = (figs, altri, perche, bpm) => sc(`Quale suono fa “${dillo(figs)}”?`, [figs, ...altri].map(f => ({ audio: rit(f, bpm) })), perche);
const scrivi = (figs, extra, bpm = 70) => ({ t: 'ordina', d: 'Ascolta e ricostruisci il ritmo', giusto: sill(figs), extra, audio: rit(figs, bpm) });
const batti = (figure, d, altro) => ({ t: 'ritmo', d, figure, tempo: '4/4', bpm: 70, ascolta: true, nascosto: true, ...altro });

/* ── distanze intuitive ── */
const TIPI = { 1: 'Un passo', 2: 'Un salto piccolo', 7: 'Un’ottava' };
const tipo = (a, b) => { const d = Math.abs(M.grado(b) - M.grado(a)); if (TIPI[d]) return TIPI[d]; if (d >= 4 && d <= 6) return 'Un salto grande'; throw new Error('distanza ambigua ' + a + b); };
const PERCHE = { 'Un passo': 'Il secondo suono è proprio lì accanto.', 'Un salto piccolo': 'Il secondo suono scavalca una nota sola.', 'Un salto grande': 'Il secondo suono è lontano, e non somiglia al primo.', 'Un’ottava': 'Sembra lo stesso suono, solo più in alto o più in basso.' };
const duo = (a, b) => ({ audio: au([[a, 1.5], [b, 2]], 90) });
const passoSalto = (a, b) => { const p = Math.abs(M.grado(b) - M.grado(a)) === 1; return sc('Passo o salto?', p ? ['Un passo', 'Un salto'] : ['Un salto', 'Un passo'], p ? PERCHE['Un passo'] : 'Fra i due suoni ne resta scavalcato almeno uno.', duo(a, b)); };
const passiSalti = note => ({ t: 'ordina', d: 'Quattro suoni, tre mosse. Per ognuna scrivi se è un passo o un salto', giusto: note.slice(1).map((n, i) => Math.abs(M.grado(n) - M.grado(note[i])) === 1 ? 'Passo' : 'Salto'), extra: ['Passo', 'Salto'], audio: fila(note, 60) });
const filaDistanze = coppie => ({ t: 'ordina', d: 'Senti tre coppie. Scrivi le distanze nell’ordine in cui arrivano', giusto: coppie.map(c => tipo(...c).replace(/^Un[ ’]/, '').replace(/^./, x => x.toUpperCase())), extra: ['Ottava'], audio: au(coppie.flatMap(([a, b]) => [[a, 1], [b, 1.5], [null, 1.5]]), 90) });
const distanza = (a, b, altri) => { const g = tipo(a, b); return sc('Che distanza senti?', [g, ...altri.filter(x => x !== g)], PERCHE[g], duo(a, b)); };
const trovaDistanza = (d, coppie, perche) => { const g = coppie.map(c => tipo(...c)); if (g.slice(1).includes(g[0])) throw new Error('trovaDistanza'); return sc(d, coppie.map(c => duo(...c)), perche); };

/* ── dettati sulla tastiera ── */
const detta = (d, note, altro) => ({ t: 'tasti', d, note, da: 'C4', a: 'G4', nomi: true, audio: true, ...altro });
const CASA = ['Sì, è arrivata a casa', 'No, resta in sospeso'];
const aCasa = note => M.leggi(note.at(-1)).l === 'C';
const conFine = note => au([...note.slice(0, -1).map(n => [n, 1]), [note.at(-1), 2]], 105);
const finale = note => sc('Questa melodia sembra finita?', aCasa(note) ? CASA : [...CASA].reverse(),
  aCasa(note) ? 'L’ultimo suono è la nota di casa: senti che si riposa.' : 'L’ultimo suono non è la nota di casa: l’orecchio ne aspetta ancora uno.', { audio: conFine(note) });

Corsi.aggiungi({ id: 'orecchio', unita: [

/* ───────────────────────── 1. ALTO O BASSO ───────────────────────── */
{ id: 'alto-basso', titolo: 'Alto o basso', desc: 'Riconoscere il suono più acuto, da lontanissimi a vicinissimi', livello: 'base', lezioni: [

{ id: 'lontanissimi', titolo: 'Suoni lontanissimi', passi: [
  sp('Qui si usano le orecchie', [
    'Un suono può essere <b>grave</b>, cioè basso e profondo, oppure <b>acuto</b>, cioè alto e sottile.',
    'Ascolta: prima uno grave, poi uno acuto.',
    'Se puoi usa le cuffie, a volume moderato. E riascolta tutte le volte che vuoi.'],
    { audio: lente(['C3', 'C6']) }),
  conf('C3', 'C6'),
  conf('A5', 'E3'),
  quale('acuto', ['D3', 'C6']),
  sp('Il trucco della voce', [
    'Se non sai decidere, imita il suono con la voce, anche solo nella mente.',
    'Se la voce deve salire, il suono è più acuto. Se deve scendere, è più grave.'],
    { audio: lente(['E3', 'E5']) }),
  quale('grave', ['F5', 'E3', 'C7']),
  ordine3(['C3', 'C6', 'C4']),
  abbina3(['D3', 'E4', 'G6']),
  posizione('acuto', ['G3', 'D4', 'C6']),
  ordine3(['A5', 'D3', 'F4'])
] },

{ id: 'lontani', titolo: 'Suoni lontani', passi: [
  sp('A destra sale', [
    'Quanto un suono è acuto o grave si chiama <b>altezza</b>.',
    'Sul pianoforte l’altezza cresce andando a destra. Qui senti i due tasti colorati: prima il sinistro, poi il destro.'],
    { fig: tast(['D4', 'B4']), audio: lente(['D4', 'B4']) }),
  conf('D4', 'C5'),
  conf('A4', 'B3'),
  quale('grave', ['A3', 'G4', 'F5']),
  sp('Forte non vuol dire acuto', [
    'Un suono può essere forte e grave, oppure debole e acuto.',
    'Il volume qui non conta: ascolta solo l’altezza.'],
    { audio: au([['D3', 2, 1], ['D5', 2, .3]], 100) }),
  conf('E5', 'F4', { audio: au([['E5', 2, .35], ['F4', 2, 1]], 100) }),
  conf('G3', 'F4', { audio: au([['G3', 2, 1], ['F4', 2, .35]], 100) }),
  posizione('grave', ['E4', 'F3', 'D5']),
  ordine3(['G4', 'F5', 'A3']),
  sc('Quale chitarra suona più in alto?', ['A4', 'C4', 'E3'].map(n => ({ audio: una(n, { strum: 'chitarra' }) })), 'Con un altro strumento il trucco è lo stesso: segui l’altezza, non il tipo di suono.')
] },

{ id: 'vicini', titolo: 'Suoni vicini', passi: [
  sp('La distanza si accorcia', [
    'Adesso i due suoni sono più vicini. La domanda resta la stessa.',
    'Ascolta con calma, poi canticchiali tutti e due prima di rispondere.'],
    { audio: lente(['E4', 'A4']) }),
  conf('E4', 'A4'),
  conf('C5', 'G4'),
  quale('acuto', ['G4', 'C4', 'E4']),
  conf('D4', 'F4'),
  ordine3(['E4', 'B4', 'G4']),
  conf('A4', 'F4'),
  posizione('acuto', ['D4', 'A4', 'F4', 'C4']),
  abbina3(['C4', 'F4', 'B4']),
  ordine3(['C5', 'F4', 'A4'])
] },

{ id: 'vicinissimi', titolo: 'Suoni vicinissimi', passi: [
  sp('Due tasti attaccati', [
    'Questi due suoni vengono da due tasti uno accanto all’altro.',
    'Più vicini di così, sul pianoforte, non si può. Eppure la differenza c’è.'],
    { fig: tast(['E4', 'F4']), audio: au([['E4', 2], ['F4', 2], ['E4', 2], ['F4', 2]], 100) }),
  conf('G4', 'A4'),
  conf('D5', 'C5'),
  ordine3(['D4', 'E4', 'C4']),
  conf('E4', 'F4'),
  quale('grave', ['F4', 'G4', 'A4']),
  conf('C5', 'B4'),
  abbina3(['G4', 'A4', 'B4']),
  conf('F#4', 'F4'),
  posizione('acuto', ['A4', 'B4', 'G4'])
] }

] },

/* ───────────────────────── 2. SALE O SCENDE ───────────────────────── */
{ id: 'sale-scende', titolo: 'Sale o scende', desc: 'Uguale o diverso, e il disegno di una melodia', livello: 'base', lezioni: [

{ id: 'uguale-diverso', titolo: 'Uguale o diverso', passi: [
  sp('Uguale o diverso?', [
    'A volte un suono torna identico, a volte cambia di pochissimo.',
    'Accorgersene è la base per cantare e per accordare uno strumento.',
    'Qui i primi due sono uguali, il terzo no.'],
    { audio: au([['G4', 1.5], ['G4', 1.5], ['A4', 2]]) }),
  uguali(['A4'], ['A4']),
  uguali(['C4'], ['E4']),
  coppieInFila([['F4', 'F4'], ['F4', 'G4'], ['D4', 'D4']]),
  sp('Dalle coppie alle melodie', [
    'Tanti suoni uno dopo l’altro, da seguire come una frase, fanno una <b>melodia</b>.',
    'Ne senti due, con un silenzio in mezzo. Confrontale suono per suono.'],
    { audio: au([['C4', 1], ['E4', 1], ['G4', 1], [null, 1.5], ['C4', 1], ['E4', 1], ['G4', 1]], 110) }),
  uguali(['C4', 'E4', 'G4'], ['C4', 'E4', 'C5']),
  uguali(['G4', 'E4', 'D4'], ['G4', 'E4', 'D4']),
  coppieInFila([['A4', 'G#4'], ['A4', 'A4'], ['A4', 'A#4']]),
  uguali(['D4', 'F4', 'A4'], ['D4', 'G4', 'A4']),
  copia(['E4', 'G4', 'E4'], [['E4', 'C4', 'E4'], ['G4', 'E4', 'G4']])
] },

{ id: 'direzione', titolo: 'Sale o scende', passi: [
  sp('Segui la strada', [
    'Quando i suoni diventano sempre più acuti, la melodia <b>sale</b>. Quando diventano più gravi, <b>scende</b>.',
    'Prova a seguirla con un dito nell’aria. Questa sale.'],
    { audio: fila(['C4', 'E4', 'G4', 'C5']) }),
  direzione(['C4', 'D4', 'E4', 'F4', 'G4']),
  direzione(['C5', 'A4', 'F4', 'D4']),
  sc('Quale melodia scende?', [['G4', 'F4', 'E4', 'D4'], ['D4', 'E4', 'F4', 'G4'], ['E4', 'E4', 'E4', 'E4']].map(n => ({ audio: fila(n) })), 'È quella in cui la voce va verso il basso.'),
  direzione(['A4', 'A4', 'A4', 'A4']),
  { t: 'abbina', d: 'Ascolta e abbina', coppie: [['D4', 'F#4', 'A4'], ['A4', 'F#4', 'D4'], ['F#4', 'F#4', 'F#4']].map(n => [mossa(n[0], n[1]), { audio: fila(n) }]) },
  direzione(['E4', 'F4', 'G4']),
  trovaForma('Quale melodia sale?', 'Sale sempre', [['A3', 'C4', 'E4'], ['E4', 'C4', 'A3'], ['C4', 'E4', 'A3']], 'È quella in cui ogni suono è più acuto del precedente.'),
  direzione(['C5', 'B4', 'A4', 'G4', 'F4'], 120),
  direzione(['B4', 'C5', 'D5'], 120)
] },

{ id: 'forma-melodia', titolo: 'La forma di una melodia', passi: [
  sp('Su e giù', [
    'Una melodia spesso cambia direzione: sale e poi scende, come una collina.',
    'Oppure scende e poi sale, come una valle. Questa è una collina.'],
    { audio: fila(['C4', 'E4', 'G4', 'E4', 'C4']) }),
  forma(['D4', 'F4', 'A4', 'F4', 'D4']),
  forma(['G4', 'E4', 'C4', 'E4', 'G4']),
  forma(['C4', 'D4', 'E4', 'G4', 'A4']),
  percorso(['C4', 'E4', 'G4', 'D4']),
  sp('Adesso la tua voce', [
    'Cantare ti aiuta a sentire. Usa una “a” comoda, senza spingere, all’altezza che ti viene bene.',
    'L’app ascolta un suono solo alla volta. Se la gola ti dà fastidio, fermati.',
    'Se non puoi cantare adesso, salta il passo.']),
  { t: 'canta', note: ['G4'], d: 'Ascolta il suono e cantalo, anche più in basso se ti è comodo' },
  percorso(['G4', 'G4', 'E4', 'A4']),
  forma(['B4', 'G4', 'E4', 'F4', 'A4']),
  trovaForma('Quale melodia sale e poi scende?', 'Sale e poi scende', [['C4', 'F4', 'A4', 'F4'], ['A4', 'F4', 'C4', 'F4'], ['C4', 'E4', 'F4', 'A4']], 'È quella con la punta in alto, come una collina.')
] },

{ id: 'suono-cambiato', titolo: 'Quale suono è cambiato?', passi: [
  sp('Trova la differenza', [
    'Due melodie quasi uguali: cambia un suono solo.',
    'Ascoltale contando: uno, due, tre. Qui cambia l’ultimo.'],
    { audio: au([['C4', 1], ['D4', 1], ['E4', 1], [null, 2], ['C4', 1], ['D4', 1], ['G4', 1]], 100) }),
  uguali(['C4', 'D4', 'E4'], ['C4', 'D4', 'E4']),
  cambiata(['C4', 'E4', 'G4'], ['C4', 'E4', 'A4']),
  cambiata(['G4', 'E4', 'C4'], ['G4', 'A4', 'C4']),
  copia(['C4', 'E4', 'D4'], [['C4', 'D4', 'E4'], ['E4', 'D4', 'C4']]),
  percorso(['E4', 'D4', 'D4', 'G4']),
  cambiata(['E4', 'F4', 'G4'], ['C4', 'F4', 'G4']),
  uguali(['A4', 'G4', 'E4', 'G4'], ['A4', 'G4', 'F4', 'G4']),
  copia(['G4', 'A4', 'G4', 'E4'], [['G4', 'A4', 'G4', 'C4'], ['G4', 'F4', 'G4', 'E4']]),
  cambiata(['C4', 'D4', 'E4', 'C4'], ['C4', 'D4', 'F4', 'C4'])
] }

] },

/* ───────────────────────── 3. RITMO A ORECCHIO ───────────────────────── */
{ id: 'ritmo-orecchio', titolo: 'Ritmo a orecchio', desc: 'Sentire, riconoscere e ripetere un ritmo', livello: 'base', lezioni: [

{ id: 'segui-battito', titolo: 'Segui il battito', passi: [
  sp('Il battito', [
    'Il <b>battito</b> è il colpo regolare che il piede segue da solo quando c’è musica.',
    'Prima di ogni ritmo l’app conta quattro clic: servono a farti sentire la velocità.'],
    { audio: au(Array(8).fill(['x', 1]), 85) }),
  sc('In quale suono il battito è regolare?', [{ audio: au(Array(7).fill(['x', 1]), 95) }, { audio: au([.6, 1.5, .8, 1.4, .5, 1.2, 1].map(d => ['x', d]), 95) }], 'Tra un colpo e l’altro passa sempre lo stesso tempo.'),
  batti(['q', 'q', 'q', 'q'], 'Ascolta quattro colpi, poi ripetili'),
  sc('Quale battito è più lento?', [{ audio: au(Array(4).fill(['x', 1]), 60) }, { audio: au(Array(8).fill(['x', 1]), 120) }], 'Fra un colpo e l’altro passa più tempo.'),
  sc('Che cosa fa questo battito?', ['Rallenta', 'Accelera', 'Resta uguale'], 'Lo spazio fra i colpi si allunga ogni volta.', { audio: au([.4, .5, .6, .75, .95, 1.2, 1.5].map(d => ['x', d]), 80) }),
  { t: 'pratica', titolo: 'Il piede tiene, le mani giocano', testo: ['Fai partire il <b>metronomo</b>, l’apparecchio che batte colpi regolari. Batti il piede a ogni colpo.', 'Quando il piede va da solo, aggiungi le mani: un battito sì e uno no.'],
    ok: ['Il piede non si ferma quando entrano le mani.', 'Le mani arrivano insieme al piede, non dopo.'], errori: ['Partire subito con le mani: prima il piede deve andare da solo.', 'Trattenere il respiro.'], sec: 45, metro: { bpm: 70, bar: 4 } },
  batti(Array(8).fill('q'), 'Otto colpi uguali: non correre', { bpm: 75 }),
  sc('Conta i colpi. Quanti sono?', ['Cinque', 'Quattro', 'Sei'], 'Contare mentre ascolti ti aiuterà a ricordare i ritmi.', { audio: au(Array(5).fill(['x', 1]), 100) })
] },

{ id: 'ta-e-taa', titolo: 'Corti e lunghi', passi: [
  sp('Dai un nome alle durate', [
    'I suoni possono durare tempi diversi. Messi in fila, formano un <b>ritmo</b>.',
    'Per ricordarlo dillo a voce: <b>ta</b> dura un battito, <b>ta-a</b> dura due battiti.',
    'Questo è “ta ta ta-a”.'],
    { audio: rit(['q', 'q', 'h']) }),
  cheRitmo(['h', 'h'], [['q', 'q', 'q', 'q'], ['q', 'q', 'h']], 'Due suoni lunghi: ta-a, ta-a.'),
  batti(['q', 'q', 'h'], 'Ascolta e ripeti: tocca quando comincia ogni suono'),
  cheRitmo(['h', 'q', 'q'], [['q', 'q', 'h'], ['q', 'h', 'q']], 'Il suono lungo è il primo.'),
  qualeSuono(['q', 'q', 'h'], [['h', 'q', 'q'], ['h', 'h']], 'Prima due corti, poi uno lungo.'),
  scrivi(['h', 'q', 'q'], ['ta-a']),
  batti(['h', 'q', 'q'], 'Dillo a voce, poi battilo'),
  cheRitmo(['q', 'h', 'q'], [['h', 'q', 'q'], ['q', 'q', 'h'], ['q', 'q', 'q', 'q']], 'Quello lungo sta in mezzo ai due corti.'),
  scrivi(['q', 'h', 'q'], ['ta-a']),
  batti(['h', 'h', 'q', 'q', 'h'], 'Otto battiti: ta-a ta-a, ta ta ta-a')
] },

{ id: 'ti-ti', titolo: 'Due colpi in un battito', passi: [
  sp('Più veloce del battito', [
    'In un battito ci possono stare due colpi rapidi e uguali. Li chiamiamo <b>ti-ti</b>.',
    'Ti-ti occupa lo stesso tempo di un ta. Questo è “ta ti-ti ta ta”.'],
    { audio: rit(['q', 'e', 'e', 'q', 'q'], 75) }),
  cheRitmo(['e', 'e', 'q', 'q', 'q'], [['q', 'q', 'q', 'e', 'e'], ['q', 'q', 'q', 'q']], 'I due colpi rapidi sono subito all’inizio.', 75),
  batti(['q', 'q', 'e', 'e', 'q'], 'Ta ta ti-ti ta'),
  qualeSuono(['q', 'e', 'e', 'h'], [['e', 'e', 'q', 'h'], ['q', 'q', 'h']], 'I due colpi rapidi arrivano per secondi, poi c’è il suono lungo.', 75),
  scrivi(['e', 'e', 'q', 'h'], ['ti-ti']),
  sc('Quale ritmo ha più suoni?', [['e', 'e', 'e', 'e', 'q', 'q'], ['q', 'q', 'q', 'q'], ['h', 'q', 'q']].map(f => ({ audio: rit(f, 75) })), 'Con due ti-ti ci sono sei suoni in quattro battiti.'),
  batti(['e', 'e', 'q', 'e', 'e', 'q'], 'Ti-ti ta, ti-ti ta'),
  cheRitmo(['e', 'e', 'e', 'e', 'h'], [['q', 'q', 'h'], ['h', 'e', 'e', 'e', 'e'], ['e', 'e', 'q', 'h']], 'Quattro colpi rapidi, poi uno lungo.', 75),
  scrivi(['q', 'e', 'e', 'e', 'e', 'q'], ['ta-a']),
  batti(['q', 'e', 'e', 'h'], 'Ta ti-ti ta-a')
] },

{ id: 'silenzi', titolo: 'Dove c’è silenzio', passi: [
  sp('Il silenzio si conta', [
    'Un silenzio che dura un tempo preciso si chiama <b>pausa</b>.',
    'Diciamo <b>sst</b> per un battito di silenzio: il piede batte, tu no. Questo è “ta ta ta sst”.'],
    { audio: rit(['q', 'q', 'q', 'rq']) }),
  batti(['q', 'q', 'q', 'rq'], 'Tre colpi e un silenzio'),
  cheRitmo(['q', 'rq', 'q', 'q'], [['q', 'q', 'rq', 'q'], ['rq', 'q', 'q', 'q'], ['q', 'q', 'q', 'q']], 'Il silenzio cade sul secondo battito.'),
  qualeSuono(['q', 'q', 'rq', 'q'], [['q', 'rq', 'q', 'q'], ['q', 'q', 'q', 'rq']], 'Il silenzio cade sul terzo battito.'),
  scrivi(['q', 'rq', 'q', 'rq'], ['ta-a']),
  batti(['q', 'rq', 'q', 'q'], 'Non riempire il vuoto: contalo'),
  cheRitmo(['rq', 'q', 'q', 'q'], [['q', 'q', 'q', 'rq'], ['q', 'rq', 'q', 'q']], 'Dopo i quattro clic, il primo battito è vuoto.'),
  scrivi(['e', 'e', 'q', 'rq', 'q'], ['ta-a', 'sst']),
  batti(['e', 'e', 'q', 'q', 'rq'], 'Ti-ti ta ta, silenzio'),
  batti(['q', 'q', 'h', 'e', 'e', 'q', 'q', 'rq'], 'Due pezzi da quattro battiti: ascolta bene, poi ripeti')
] }

] },

/* ───────────────────────── 4. PASSI E SALTI ───────────────────────── */
{ id: 'passi-salti', titolo: 'Passi e salti', desc: 'Sentire quanto sono lontani due suoni', livello: 'base', lezioni: [

{ id: 'passo-salto', titolo: 'Passo o salto', passi: [
  sp('Il passo', [
    'Un suono con un’altezza precisa si chiama <b>nota</b>. Sul pianoforte ogni tasto è una nota.',
    'Se vai al tasto bianco accanto fai un <b>passo</b>. È un movimento morbido, come camminare.'],
    { fig: tast(['F4', 'G4']), audio: duo('F4', 'G4').audio }),
  sp('Il salto', [
    'Se invece scavalchi una o più note, fai un <b>salto</b>. Si sente un vuoto in mezzo.'],
    { fig: tast(['C4', 'G4']), audio: duo('C4', 'G4').audio }),
  passoSalto('C4', 'D4'),
  passoSalto('C4', 'A4'),
  passoSalto('A4', 'G4'),
  passiSalti(['C4', 'D4', 'G4', 'A4']),
  sc('Quale melodia va solo per passi?', [['C4', 'D4', 'E4', 'F4'], ['C4', 'E4', 'G4', 'C5'], ['C4', 'G4', 'D4', 'A4']].map(n => ({ audio: fila(n) })), 'È quella che cammina, senza buchi.'),
  passoSalto('B4', 'E4'),
  passiSalti(['G4', 'C4', 'D4', 'E4']),
  passoSalto('E4', 'F4'),
  sc('Senti quattro suoni. Dove c’è il salto?', ['Fra il terzo e il quarto', 'Fra il primo e il secondo', 'Fra il secondo e il terzo'], 'I primi tre camminano, l’ultimo è lontano.', { audio: fila(['C4', 'D4', 'E4', 'B4'], 80) })
] },

{ id: 'ottava-orecchio', titolo: 'L’ottava', passi: [
  sp('Lo stesso suono, più in alto', [
    'C’è un salto speciale: il secondo suono sembra una copia del primo, ma più in alto o più in basso.',
    'È l’<b>ottava</b>. Succede quando un adulto dalla voce grave e un bambino cantano la stessa melodia.'],
    { fig: tast(['C4', 'C5'], { a: 'C5' }), audio: au([['C4', 1.5], ['C5', 1.5], [['C4', 'C5'], 3]]) }),
  trovaDistanza('Quale coppia è un’ottava?', [['D4', 'D5'], ['D4', 'A4'], ['D4', 'E4']], 'Le due note si somigliano così tanto da sembrare la stessa.'),
  distanza('F4', 'F5', ['Un’ottava', 'Un passo']),
  distanza('G4', 'A4', ['Un’ottava', 'Un passo']),
  sp('Attenzione al salto lungo', [
    'Anche altri salti sono grandi, ma il secondo suono non somiglia al primo.',
    'Ascolta: prima un’ottava, poi un <b>salto grande</b> qualsiasi.'],
    { audio: au([['C4', 1], ['C5', 1.5], [null, 1], ['C4', 1], ['A4', 1.5]]) }),
  distanza('A4', 'A3', ['Un’ottava', 'Un salto grande']),
  distanza('C4', 'A4', ['Un’ottava', 'Un salto grande']),
  trovaDistanza('Quale coppia è un’ottava? Stavolta si scende', [['E5', 'E4'], ['E5', 'A4'], ['E5', 'D5']], 'Anche scendendo, la seconda nota sembra una copia della prima.'),
  { t: 'canta', note: ['C4'], d: 'Canta questa nota. Un’ottava più in alto o più in basso va bene lo stesso' },
  distanza('B3', 'B4', ['Un’ottava', 'Un salto grande', 'Un passo']),
  sc('Qui le due note suonano insieme. Quale coppia è un’ottava?', [['C4', 'C5'], ['C4', 'D4'], ['C4', 'B4']].map(c => ({ audio: au([[c, 3]]) })), 'Insieme, due note a distanza di ottava si fondono quasi in una.')
] },

{ id: 'quanto-salta', titolo: 'Quanto è grande il salto?', passi: [
  sp('Salti piccoli e grandi', [
    'Un <b>salto piccolo</b> scavalca una nota sola: è facile da cantare.',
    'Un salto grande ne scavalca tre o più. Ascolta: prima un salto piccolo, poi uno grande.'],
    { audio: au([['C4', 1], ['E4', 1.5], [null, 1], ['C4', 1], ['A4', 1.5]]) }),
  distanza('C4', 'E4', ['Un salto piccolo', 'Un salto grande']),
  distanza('D4', 'B4', ['Un salto piccolo', 'Un salto grande']),
  distanza('G4', 'E4', ['Un salto piccolo', 'Un salto grande']),
  filaDistanze([['C4', 'E4'], ['C4', 'D4'], ['C4', 'B4']]),
  trovaDistanza('Quale coppia è un salto piccolo?', [['F4', 'A4'], ['F4', 'G4'], ['F4', 'E5']], 'Più di un passo, ma ancora vicino.'),
  distanza('E4', 'F4', ['Un passo', 'Un salto piccolo', 'Un salto grande']),
  distanza('C5', 'E4', ['Un passo', 'Un salto piccolo', 'Un salto grande']),
  { t: 'abbina', d: 'Ascolta e abbina', coppie: [['D4', 'E4'], ['D4', 'F4'], ['D4', 'B4'], ['D4', 'D5']].map(c => [tipo(...c), duo(...c)]) },
  distanza('G4', 'G3', ['Un passo', 'Un salto grande', 'Un’ottava'])
] },

{ id: 'trova-il-tasto', titolo: 'Dal suono al tasto', passi: [
  sp('Cinque tasti', [
    'Ogni tasto bianco ha un nome. Questi cinque sono <b>Do, Re, Mi, Fa, Sol</b>.',
    'Ora senti due note e le ritrovi sui tasti. Chiediti prima: passo o salto?'],
    { fig: { k: 'tastiera', da: 'C4', a: 'G4', evid: ['C4'], nomi: true }, audio: fila(['C4', 'D4', 'E4', 'F4', 'G4']) }),
  detta('La prima è il Do, la seconda è a un passo', ['C4', 'D4']),
  detta('La prima è il Do, la seconda è a un salto piccolo', ['C4', 'E4']),
  passoSalto('C4', 'D4'),
  detta('La prima è il Do. La seconda è il Re o il Sol?', ['C4', 'G4']),
  distanza('C4', 'E4', ['Un passo', 'Un salto piccolo', 'Un salto grande']),
  detta('La prima è il Do. La seconda è il Re o il Mi?', ['C4', 'E4']),
  detta('Adesso si parte dal Sol. Ascolta e tocca', ['G4', 'F4']),
  detta('Ancora dal Sol', ['G4', 'E4']),
  detta('Dal Sol, un salto grande', ['G4', 'C4'])
] }

] },

/* ───────────────────────── 5. PRIME MELODIE ───────────────────────── */
{ id: 'prime-melodie', titolo: 'Prime melodie', desc: 'Ritrovare sulla tastiera quello che senti', livello: 'base', lezioni: [

{ id: 'tre-tasti', titolo: 'Tre tasti', passi: [
  sp('Il dettato', [
    'Senti una melodia e la ritrovi sui tasti: si chiama <b>dettato</b>.',
    'Fai sempre così: ascolta tutto, canticchia, poi tocca. Cominciamo con tre tasti: Do, Re, Mi.'],
    { fig: { k: 'tastiera', da: 'C4', a: 'E4', evid: [], nomi: true }, audio: fila(['C4', 'D4', 'E4']) }),
  detta('La prima è il Do', ['C4', 'D4', 'E4'], { a: 'E4' }),
  detta('La prima è il Mi', ['E4', 'D4', 'C4'], { a: 'E4' }),
  sc('Quale melodia è “Do Mi Re”?', [['C4', 'E4', 'D4'], ['C4', 'D4', 'E4'], ['E4', 'D4', 'C4']].map(n => ({ audio: fila(n) })), 'Prima un salto piccolo in su, poi un passo indietro.'),
  detta('La prima è il Do', ['C4', 'E4', 'D4'], { a: 'E4' }),
  detta('La prima è il Re', ['D4', 'E4', 'C4'], { a: 'E4' }),
  percorso(['C4', 'D4', 'D4', 'E4']),
  detta('La prima è il Do. Una nota si ripete', ['C4', 'C4', 'D4'], { a: 'E4' }),
  detta('La prima è il Mi', ['E4', 'C4', 'D4'], { a: 'E4' })
] },

{ id: 'cinque-tasti', titolo: 'Cinque tasti', passi: [
  sp('Più spazio', [
    'Aggiungiamo Fa e Sol. Ora le note possono andare più lontano.',
    'Se il salto ti confonde, canta piano tutti i passi in mezzo: Do, Re, Mi, Fa, Sol.'],
    { audio: au([['C4', 1.5], ['G4', 1.5], [null, 1], ['C4', .5], ['D4', .5], ['E4', .5], ['F4', .5], ['G4', 2]]) }),
  detta('La prima è il Do', ['C4', 'E4', 'G4']),
  detta('La prima è il Sol', ['G4', 'F4', 'E4']),
  distanza('C4', 'G4', ['Un passo', 'Un salto piccolo', 'Un salto grande']),
  detta('La prima è il Do', ['C4', 'G4', 'F4']),
  sc('Quale melodia è “Sol Mi Do”?', [['G4', 'E4', 'C4'], ['C4', 'E4', 'G4'], ['G4', 'F4', 'E4']].map(n => ({ audio: fila(n) })), 'Due salti piccoli in discesa.'),
  detta('La prima è il Mi', ['E4', 'F4', 'G4']),
  detta('La prima è il Sol', ['G4', 'E4', 'C4']),
  { t: 'canta', note: ['E4'], d: 'Canta il Mi, all’altezza che ti è comoda' },
  detta('La prima è il Mi. Attenzione al salto', ['E4', 'C4', 'G4'])
] },

{ id: 'nota-di-casa', titolo: 'La nota di casa', passi: [
  sp('Dove la melodia si riposa', [
    'Quasi ogni melodia ha una nota dove vuole tornare. La chiamiamo <b>nota di casa</b>.',
    'Quando ci arriva, senti che è finita. Questa melodia parte da casa e ci torna.'],
    { audio: conFine(['C4', 'D4', 'E4', 'F4', 'E4', 'D4', 'C4']) }),
  sp('E se si ferma prima?', ['Ecco la stessa melodia senza l’ultima nota.', 'Senti che manca qualcosa? È l’orecchio che aspetta la casa.'],
    { audio: conFine(['C4', 'D4', 'E4', 'F4', 'E4', 'D4']) }),
  finale(['C4', 'E4', 'G4', 'F4', 'E4', 'D4', 'C4']),
  finale(['C4', 'E4', 'G4', 'F4', 'E4', 'D4', 'B3']),
  finale(['G4', 'E4', 'C4', 'D4', 'E4', 'D4', 'C4']),
  { t: 'tasti', d: 'Torna a casa tu: Fa, Mi, Re e poi il Do', note: ['F4', 'E4', 'D4', 'C4'], da: 'C4', a: 'G4', nomi: true },
  sc('Quale melodia arriva a casa?', [['C4', 'D4', 'E4', 'D4', 'C4'], ['C4', 'D4', 'E4', 'F4', 'D4'], ['C4', 'E4', 'F4', 'A4', 'B4']].map(n => ({ audio: conFine(n) })), 'È quella che finisce dove era cominciata.'),
  finale(['C4', 'G4', 'A4', 'G4', 'F4', 'D4']),
  { t: 'canta', note: ['C4'], d: 'Canta la nota di casa di queste melodie, il Do' },
  finale(['E4', 'F4', 'G4', 'E4', 'D4', 'C4'])
] },

{ id: 'melodie-vere', titolo: 'Melodie vere', passi: [
  sp('Le conosci già', [
    'Adesso i dettati vengono da melodie famose. Se ti sembra di conoscerle, fidati.',
    'Ascolta una volta intera prima di toccare i tasti.'],
    { audio: fila(['E4', 'E4', 'F4', 'G4', 'G4', 'F4', 'E4', 'D4'], 110) }),
  detta('La prima è il Do. È “Fra Martino”, tradizionale francese', ['C4', 'D4', 'E4', 'C4']),
  detta('Continua così: la prima è il Mi', ['E4', 'F4', 'G4']),
  detta('Comincia così l’“Inno alla gioia” di Beethoven. La prima è il Mi', ['E4', 'E4', 'F4', 'G4']),
  detta('E prosegue così: la prima è il Sol', ['G4', 'F4', 'E4', 'D4']),
  sc('È l’“Inno alla gioia”. Quale suono comincia allo stesso modo?', [['E4', 'E4', 'F4', 'G4'], ['E4', 'F4', 'F4', 'G4'], ['G4', 'G4', 'F4', 'E4']].map(n => ({ audio: fila(n, 110) })), 'Prima la nota si ripete, poi sale di due passi.', { audio: fila(['E4', 'E4', 'F4', 'G4', 'G4', 'F4', 'E4', 'D4'], 110) }),
  detta('“Ah! vous dirai-je, maman”, tradizionale francese: la prima è il Do', ['C4', 'C4', 'G4', 'G4']),
  sc('Quale melodia è questa?', ['Fra Martino', 'Inno alla gioia', 'Ah! vous dirai-je, maman'], 'Do Re Mi Do, due volte, poi Mi Fa Sol: è “Fra Martino”.', { audio: au([['C4', 1], ['D4', 1], ['E4', 1], ['C4', 1], ['C4', 1], ['D4', 1], ['E4', 1], ['C4', 1], ['E4', 1], ['F4', 1], ['G4', 2]], 130) }),
  detta('Una melodia nuova, senza nomi sui tasti. La prima è il Do', ['C4', 'E4', 'D4', 'C4'], { nomi: false }),
  detta('L’ultima. La prima è il Sol, il tasto più a destra', ['G4', 'E4', 'F4', 'D4'], { nomi: false })
] }

] }

] });
}
