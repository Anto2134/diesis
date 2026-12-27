/* Allenamento dell’orecchio, livello avanzato: intervalli, accordi, gradi, dettati, cadenze.
   Come in orecchio.js, la risposta giusta è calcolata dalle note che si sentono. */
{
const M = Musica;
const sp = (titolo, testo, altro) => ({ t: 'spiega', titolo, testo, ...altro });
const sc = (d, opz, perche, altro) => ({ t: 'scelta', d, opz, perche, ...altro });
const ab = (d, coppie) => ({ t: 'abbina', d, coppie });
const au = (seq, bpm = 90, altro) => ({ seq, bpm, strum: 'piano', ...altro });
const fila = (note, bpm = 90) => au(note.map(n => [n, 1]), bpm);
const ta = (d, note, altro) => ({ t: 'tasti', d, note, da: 'C4', a: 'C5', nomi: true, ...altro });
const detta = (d, note, altro) => ta(d, note, { audio: true, ...altro });
const su = (n, s) => s ? M.daMidi(M.midi(n) + s) : n;
const senza = (g, l) => l.filter(x => x !== g);

/* ── intervalli ── */
const NOMI = { 1: 'Seconda minore', 2: 'Seconda maggiore', 3: 'Terza minore', 4: 'Terza maggiore', 5: 'Quarta giusta', 6: 'Tritono', 7: 'Quinta giusta', 8: 'Sesta minore', 9: 'Sesta maggiore', 10: 'Settima minore', 11: 'Settima maggiore', 12: 'Ottava' };
const PERCHE_INT = {
  1: 'Un semitono, lo spazio più stretto: è il dondolio con cui comincia “Per Elisa” di Beethoven.',
  2: 'Un tono: è il primo passo di “Fra Martino”.',
  3: 'Tre semitoni: comincia così la “Ninna nanna” di Brahms.',
  4: 'Quattro semitoni: sono le prime due note di “When the Saints Go Marching In”, tradizionale.',
  5: 'Cinque semitoni: è l’attacco della marcia nuziale del “Lohengrin” di Wagner.',
  6: 'Sei semitoni, tre toni: suona teso, senza riposo.',
  7: 'Sette semitoni: è il salto dal Do al Sol di “Ah! vous dirai-je, maman”.',
  8: 'Otto semitoni: largo e un po’ malinconico, appena sopra la quinta.',
  9: 'Nove semitoni: largo e luminoso, come l’inizio di “My Bonnie”, tradizionale scozzese.',
  10: 'Dieci semitoni: molto largo e sospeso, un tono sotto l’ottava.',
  11: 'Undici semitoni: aspro, a un semitono dall’ottava.',
  12: 'Dodici semitoni: le due note si fondono, sembrano la stessa.'
};
const dist = (a, b) => Math.abs(M.midi(b) - M.midi(a));
const nomeInt = (a, b) => NOMI[dist(a, b)];
const suonaInt = (a, b) => au([[a, 1], [b, 1.5], [[a, b], 2]], 90);
const suonaInt2 = (a, b) => au([[a, 1], [b, 2]], 90);
const qInt = (a, b, altri) => sc('Che intervallo senti?', [nomeInt(a, b), ...senza(nomeInt(a, b), altri.map(s => NOMI[s]))], PERCHE_INT[dist(a, b)], { audio: suonaInt(a, b) });
const qInsieme = (a, b, altri) => sc('Le due note suonano insieme. Che intervallo è?', [nomeInt(a, b), ...senza(nomeInt(a, b), altri.map(s => NOMI[s]))], PERCHE_INT[dist(a, b)], { audio: au([[[a, b], 3]], 80) });
const trovaInt = (a, bb) => sc(`Quale suono è una ${nomeInt(a, bb[0]).toLowerCase()}?`, bb.map(b => ({ audio: suonaInt(a, b) })), PERCHE_INT[dist(a, bb[0])]);
const abbinaInt = coppie => ab('Ascolta e abbina', coppie.map(c => [nomeInt(...c), { audio: suonaInt2(...c) }]));
const filaInt = (coppie, extra = []) => ({ t: 'ordina', d: `Senti ${coppie.length === 3 ? 'tre' : 'quattro'} intervalli. Scrivili nell’ordine in cui arrivano`, giusto: coppie.map(c => nomeInt(...c)), extra: extra.map(s => NOMI[s]), audio: au(coppie.flatMap(([a, b]) => [[a, 1], [b, 1.5], [null, 1]]), 100) });

/* ── accordi ── */
const TIPI = { M: [0, 4, 7], m: [0, 3, 7], d: [0, 3, 6], 7: [0, 4, 7, 10] };
const NOMI_ACC = { M: 'Maggiore', m: 'Minore', d: 'Diminuito', 7: 'Di settima' };
const PERCHE_ACC = { M: 'Colore aperto e chiaro: la seconda nota è a 4 semitoni dalla prima.', m: 'Colore più scuro: la seconda nota è a 3 semitoni dalla prima.', d: 'Stretto e instabile: due terze minori una sopra l’altra.', 7: 'Quattro note, con una punta di attesa: vuole andare da qualche parte.' };
const triade = (n, t) => TIPI[t].map(s => su(n, s));
const insieme = (n, t) => au([[triade(n, t), 3]], 85);
const aperto = (n, t) => { const a = triade(n, t); return au([...a.map(x => [x, 1]), [a, 3]], 120); };
const qAcc = (n, t, altri, arpeggio) => sc('Che accordo senti?', [NOMI_ACC[t], ...altri.filter(x => x !== t).map(x => NOMI_ACC[x])], PERCHE_ACC[t], { audio: arpeggio ? aperto(n, t) : insieme(n, t) });
const trovaAcc = (t, l) => { const si = l.filter(x => x[1] === t); if (si.length !== 1) throw new Error('trovaAcc'); return sc(`Quale di questi accordi è ${NOMI_ACC[t].toLowerCase()}?`, [si[0], ...l.filter(x => x !== si[0])].map(x => ({ audio: insieme(...x) })), PERCHE_ACC[t]); };
const filaAcc = (l, extra = []) => ({ t: 'ordina', d: 'Senti tre accordi. Scrivili nell’ordine in cui arrivano', giusto: l.map(x => NOMI_ACC[x[1]]), extra: extra.map(x => NOMI_ACC[x]), audio: au(l.flatMap(x => [[triade(...x), 2], [null, .5]]), 85) });
const abbinaAcc = l => ab('Ascolta e abbina', l.map(x => [NOMI_ACC[x[1]], { audio: insieme(...x) }]));

/* ── gradi e giri: accordi in Do, trasportabili di t semitoni ── */
const VOCI = {
  I: ['C3', 'E4', 'G4', 'C5'], IV: ['F3', 'F4', 'A4', 'C5'], V: ['G3', 'D4', 'G4', 'B4'], V7: ['G3', 'D4', 'F4', 'B4'],
  VI: ['A3', 'E4', 'A4', 'C5'], II: ['D3', 'F4', 'A4', 'D5']
};
const acc = (g, t = 0) => VOCI[g].map(n => su(n, t));
const giro = (l, t = 0, bpm = 80) => au(l.map((g, i) => [acc(g, t), i === l.length - 1 ? 3 : 2]), bpm);
const SCALA = [0, 2, 4, 5, 7, 9, 11, 12], ROM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'I'];
const PERCHE_GR = {
  I: 'È la tonica: ti senti a casa, niente da aggiungere.', II: 'È un passo sopra la casa e tende a scendere.', III: 'È stabile e dolce: fa parte dell’accordo di casa.',
  IV: 'È un po’ sospeso: vuole scendere di un semitono sul III.', V: 'È stabile ma aperto: la seconda colonna della scala.', VI: 'È un tono sopra il V e tende a tornarci.', VII: 'È il più teso: a un semitono dalla tonica, vuole salire.'
};
/* cadenza I IV V I, un respiro, poi il grado i (0-7) della scala */
const contesto = (i, t = 0) => au([[acc('I', t), 1], [acc('IV', t), 1], [acc('V', t), 1], [acc('I', t), 1.5], [null, 1], [su('C4', SCALA[i] + t), 2.5]], 100);
const qGrado = (i, altri, t = 0) => sc('Prima gli accordi, poi una nota. Che grado è la nota?', [ROM[i], ...senza(ROM[i], altri)], PERCHE_GR[ROM[i]], { audio: contesto(i, t) });
const eTonica = (i, t = 0) => { const o = ['Sì, è la tonica', 'No, è un’altra nota']; return sc('L’ultima nota è la tonica?', ROM[i] === 'I' ? o : [...o].reverse(), ROM[i] === 'I' ? PERCHE_GR.I : 'Non è la nota di casa: senti che vorrebbe ancora muoversi.', { audio: contesto(i, t) }); };
const filaTonica = l => ({ t: 'ordina', d: 'Dopo gli accordi senti tre note. Per ognuna scrivi se è la tonica', giusto: l.map(i => ROM[i] === 'I' ? 'Tonica' : 'Altra nota'), extra: ['Altra nota'], audio: au([[acc('I'), 1], [acc('IV'), 1], [acc('V'), 1], [acc('I'), 1.5], [null, 1], ...l.flatMap(i => [[su('C4', SCALA[i]), 1.5], [null, .5]])], 90) });
const nomiDi = (note, extra) => ({ t: 'ordina', d: `Scrivi le note che senti. La prima è ${M.nome(note[0])}`, giusto: note.map(M.nome), extra, audio: fila(note, 75) });

/* ── ritmi con le sillabe ── */
const rit = (figs, bpm = 65) => au(figs.map(f => [f[0] === 'r' ? null : 'G4', M.durata(f)]), bpm, { clic: true });
const sill = figs => {
  const o = []; let i = 0;
  while (i < figs.length) {
    const f = figs[i], v = figs.slice(i).join(' ');
    if (v.startsWith('s s s s')) { o.push('ta-ca-ta-ca'); i += 4; } else if (v.startsWith('t t t')) { o.push('ter-zi-na'); i += 3; } else if (v.startsWith('q. e')) { o.push('tam ti'); i += 2; } else if (v.startsWith('e e')) { o.push('ti-ti'); i += 2; }
    else { const x = { q: 'ta', h: 'ta-a', 'h.': 'ta-a-a', w: 'ta-a-a-a', rq: 'sst' }[f]; if (!x) throw new Error('sillaba ' + f); o.push(x); i++; }
  } return o;
};
const cheRitmo = (figs, altri, perche, bpm) => sc('Che ritmo senti?', [figs, ...altri].map(f => sill(f).join(' ')), perche, { audio: rit(figs, bpm) });
const scrivi = (figs, extra, bpm) => ({ t: 'ordina', d: 'Ascolta e ricostruisci il ritmo', giusto: sill(figs), extra, audio: rit(figs, bpm) });
const batti = (figure, d, altro) => ({ t: 'ritmo', d, figure, tempo: '4/4', bpm: 65, ascolta: true, nascosto: true, ...altro });

/* ── cadenze ── */
const tipoCad = l => { const [a, b] = l.slice(-2); if (/^V7?$/.test(b)) return 'Sospesa'; if (/^V7?$/.test(a) && b === 'I') return 'Perfetta'; if (a === 'IV' && b === 'I') return 'Plagale'; if (/^V7?$/.test(a) && b === 'VI') return 'D’inganno'; throw new Error('cadenza ' + l); };
const PERCHE_CAD = { Perfetta: 'V–I: la tensione si scioglie, punto fermo.', Sospesa: 'Si ferma sul V: manca il ritorno a casa.', Plagale: 'IV–I: arriva a casa con dolcezza, senza la tensione del V.', 'D’inganno': 'V–VI: ti aspetti la casa e arriva un accordo minore.' };
const qCad = (l, altri, t = 0) => sc('Come si chiude questa frase?', [tipoCad(l), ...senza(tipoCad(l), altri)], PERCHE_CAD[tipoCad(l)], { audio: giro(l, t) });
const trovaCad = (nome, ll, t = 0) => { const si = ll.filter(l => tipoCad(l) === nome); if (si.length !== 1) throw new Error('trovaCad'); return sc(`Quale frase ha una cadenza ${nome.toLowerCase()}?`, [si[0], ...ll.filter(l => l !== si[0])].map(l => ({ audio: giro(l, t) })), PERCHE_CAD[nome]); };
const testoGiro = l => l.join(' – ').replace(/V7/g, 'V');
const qGiro = (l, altri, perche, t = 0) => sc('Quali accordi senti, nell’ordine?', [l, ...altri].map(testoGiro), perche, { audio: giro(l, t, 75) });
const scriviGiro = (l, extra, t = 0) => ({ t: 'ordina', d: 'Segui il basso e scrivi gli accordi. Il primo è il I', giusto: l.map(x => x.replace('7', '')), extra, audio: giro(l, t, 65) });

Corsi.aggiungi({ id: 'orecchio', unita: [

/* ───────────────────────── 1. INTERVALLI ───────────────────────── */
{ id: 'intervalli', titolo: 'Gli intervalli', desc: 'Dare un nome alla distanza fra due note', livello: 'avanzato', lezioni: [

{ id: 'seconde', titolo: 'Le seconde', passi: [
  sp('Due passi diversi', [
    'La distanza fra due note si chiama <b>intervallo</b>. Un passo, cioè due note vicine, è una <b>seconda</b>.',
    'Se i tasti sono attaccati c’è un <b>semitono</b>: è la <b>seconda minore</b>. Due semitoni fanno un <b>tono</b>: è la <b>seconda maggiore</b>.',
    'Senti prima la minore, poi la maggiore.'],
    { audio: au([['E4', 1], ['F4', 2], [null, 1], ['F4', 1], ['G4', 2]]) }),
  qInt('E4', 'F4', [2]),
  qInt('C4', 'D4', [1]),
  sp('Un ricordo per ciascuna', [
    'Collega ogni intervallo a una melodia che conosci.',
    'La seconda maggiore apre “Fra Martino”. La minore apre “Per Elisa” di Beethoven, che senti qui.'],
    { audio: au([['E5', .5], ['D#5', .5], ['E5', .5], ['D#5', .5], ['E5', .5], ['B4', .5], ['D5', .5], ['C5', .5], ['A4', 1.5]], 80) }),
  qInt('A4', 'G#4', [2]),
  qInt('A4', 'B4', [1]),
  trovaInt('G4', ['G#4', 'A4']),
  ta('Tocca il Mi, poi la nota una seconda minore più su', ['E4', 'F4'], { nomi: false }),
  filaInt([['C4', 'D4'], ['B4', 'C5'], ['F4', 'G4']], [1]),
  qInsieme('E4', 'F4', [2]),
  qInt('D5', 'C5', [1])
] },

{ id: 'terze', titolo: 'Le terze', passi: [
  sp('Il salto piccolo ha due misure', [
    'Il salto piccolo, quello che scavalca una nota sola, si chiama <b>terza</b>.',
    '<b>Terza minore</b>: 3 semitoni, più raccolta. <b>Terza maggiore</b>: 4 semitoni, più aperta.',
    'Senti prima la minore, poi la maggiore, dalla stessa nota.'],
    { audio: au([['C4', 1], ['D#4', 1.5], [['C4', 'D#4'], 1.5], [null, 1], ['C4', 1], ['E4', 1.5], [['C4', 'E4'], 1.5]]) }),
  qInt('C4', 'E4', [3]),
  qInt('E4', 'G4', [4]),
  trovaInt('F4', ['A4', 'G#4']),
  qInt('A4', 'C5', [4, 2]),
  sp('Due ricordi', [
    'Terza minore: la “Ninna nanna” di Brahms comincia con Mi, Mi, Sol. Terza maggiore: “When the Saints Go Marching In”, Do e Mi.',
    'Ascoltale una dopo l’altra.'],
    { audio: au([['E4', .5], ['E4', .5], ['G4', 2], [null, 1], ['C4', 1], ['E4', 1], ['F4', 1], ['G4', 2]], 95) }),
  qInt('G4', 'B4', [3, 2]),
  qInsieme('D4', 'F4', [4]),
  ta('Tocca il Do, poi la nota una terza maggiore più su: 4 semitoni', ['C4', 'E4'], { a: 'B4', nomi: false }),
  filaInt([['C4', 'E4'], ['D4', 'F4'], ['C4', 'D4']], [1]),
  abbinaInt([['F4', 'F#4'], ['F4', 'G4'], ['F4', 'G#4'], ['F4', 'A4']])
] },

{ id: 'quarta-quinta', titolo: 'Quarta, quinta, ottava', passi: [
  sp('Gli intervalli solidi', [
    'Tre intervalli suonano vuoti e stabili, senza essere maggiori o minori.',
    'La <b>quarta giusta</b> ha 5 semitoni, la <b>quinta giusta</b> 7, l’ottava 12. Li senti in quest’ordine.'],
    { audio: au([['C4', 1], ['F4', 1.5], [null, .5], ['C4', 1], ['G4', 1.5], [null, .5], ['C4', 1], ['C5', 2]]) }),
  qInt('C4', 'G4', [12]),
  qInt('D4', 'G4', [12]),
  sp('Come distinguerle', [
    'La quarta in salita sembra un inizio, un “avanti!”: è l’attacco della marcia nuziale di Wagner.',
    'La quinta è larga e calma: è il salto di “Ah! vous dirai-je, maman”.',
    'Senti prima la quarta, poi la quinta.'],
    { audio: au([['C4', 1], ['F4', .75], ['F4', .25], ['F4', 2], [null, 1], ['C4', 1], ['C4', 1], ['G4', 1], ['G4', 2]], 90) }),
  qInt('E4', 'A4', [7]),
  qInt('F4', 'C5', [5]),
  trovaInt('C4', ['F4', 'G4', 'C5']),
  { t: 'canta', note: ['G4'], d: 'Canta il Sol, la quinta del Do. Se vuoi, prova prima a cantare anche il Do' },
  ta('Tocca il Do, poi la nota una quinta giusta più su: 7 semitoni', ['C4', 'G4'], { a: 'B4', nomi: false }),
  qInsieme('A3', 'E4', [5, 12]),
  filaInt([['C4', 'G4'], ['C4', 'C5'], ['C4', 'F4']], [4])
] },

{ id: 'seste-settime', titolo: 'Seste, settime e tritono', passi: [
  sp('I salti larghi', [
    'La <b>sesta</b> è appena più larga della quinta: <b>minore</b> con 8 semitoni, <b>maggiore</b> con 9.',
    'Senti prima la minore, poi la maggiore.'],
    { audio: au([['C4', 1], ['G#4', 1.5], [null, 1], ['C4', 1], ['A4', 2]]) }),
  qInt('C4', 'A4', [5, 12]),
  qInt('E4', 'C5', [5, 12]),
  sp('Settime e tritono', [
    'La <b>settima</b> è quasi un’ottava, ma stona con la prima nota: <b>minore</b> con 10 semitoni, <b>maggiore</b> con 11.',
    'Il <b>tritono</b>, 6 semitoni, sta fra quarta e quinta e suona teso. Senti: settima maggiore, poi tritono.'],
    { audio: au([['C4', 1], ['B4', 1.5], [['C4', 'B4'], 1.5], [null, 1], ['F4', 1], ['B4', 1.5], [['F4', 'B4'], 1.5]]) }),
  qInt('C4', 'B4', [12, 7]),
  qInt('F4', 'B4', [5, 7]),
  trovaInt('D4', ['C5', 'D5', 'A4']),
  qInt('G4', 'E5', [7, 11]),
  abbinaInt([['C4', 'F#4'], ['C4', 'G4'], ['C4', 'A4'], ['C4', 'B4'], ['C4', 'C5']]),
  filaInt([['C4', 'E4'], ['C4', 'G4'], ['C4', 'A4']], [5]),
  qInt('D4', 'A4', [5, 6, 9])
] }

] },

/* ───────────────────────── 2. ACCORDI ───────────────────────── */
{ id: 'accordi-orecchio', titolo: 'Accordi a orecchio', desc: 'Maggiore, minore, diminuito e settima', livello: 'avanzato', lezioni: [

{ id: 'maggiore-minore', titolo: 'Maggiore o minore', passi: [
  sp('Due colori', [
    'Tre note suonate insieme formano un <b>accordo</b>. Tra la prima e l’ultima c’è una quinta giusta, quella in mezzo fa il colore.',
    'Se la nota di mezzo è a 4 semitoni dalla prima l’accordo è <b>maggiore</b>, se è a 3 è <b>minore</b>.',
    'Senti prima il maggiore, poi il minore.'],
    { audio: au([[triade('C4', 'M'), 3], [null, .5], [triade('C4', 'm'), 3]]) }),
  qAcc('C4', 'M', ['m'], true),
  qAcc('C4', 'm', ['M'], true),
  trovaAcc('m', [['D4', 'm'], ['D4', 'M']]),
  sp('Cerca la nota di mezzo', [
    'Se hai un dubbio, canticchia le prime due note dell’accordo una alla volta.',
    'Se ti ricordano “When the Saints” è maggiore, se ti ricordano la “Ninna nanna” di Brahms è minore.'],
    { audio: aperto('F4', 'M') }),
  qAcc('F4', 'M', ['m']),
  qAcc('A3', 'm', ['M']),
  detta('Tocca le tre note dell’accordo', triade('C4', 'M')),
  filaAcc([['C4', 'M'], ['A3', 'm'], ['F4', 'M']], ['m']),
  trovaAcc('M', [['G3', 'M'], ['A3', 'm'], ['E4', 'm']])
] },

{ id: 'colori-ovunque', titolo: 'Il colore non cambia', passi: [
  sp('Più in alto, più in basso', [
    'Un accordo minore resta minore anche se è acuto. Non farti ingannare dall’altezza: ascolta il colore.',
    'Questi tre sono tutti maggiori.'],
    { audio: au([[triade('G3', 'M'), 2], [triade('D4', 'M'), 2], [triade('A4', 'M'), 3]]) }),
  qAcc('B4', 'm', ['M']),
  qAcc('G3', 'M', ['m']),
  trovaAcc('m', [['F#4', 'm'], ['B3', 'M'], ['E4', 'M']]),
  sp('Stesse note, altro ordine', [
    'Le tre note possono scambiarsi di posto: Do Mi Sol, Mi Sol Do, Sol Do Mi. È un <b>rivolto</b>.',
    'L’accordo resta lo stesso e il colore pure.'],
    { audio: au([[['C4', 'E4', 'G4'], 2], [['E4', 'G4', 'C5'], 2], [['G4', 'C5', 'E5'], 3]]) }),
  sc('Un accordo in rivolto. Che colore ha?', ['Maggiore', 'Minore'], 'Sono Mi, Sol, Do: è Do maggiore con le note in altro ordine.', { audio: au([[['E4', 'G4', 'C5'], 3]], 85) }),
  sc('Anche questo accordo è in rivolto. Che colore ha?', ['Minore', 'Maggiore'], 'Sono Do, Mi, La: è La minore in rivolto.', { audio: au([[['C4', 'E4', 'A4'], 3]], 85) }),
  filaAcc([['E4', 'm'], ['D4', 'M'], ['B3', 'm']], ['M']),
  detta('Tocca le tre note dell’accordo', triade('A3', 'm'), { da: 'A3', a: 'A4' }),
  sc('Due accordi di fila. Che cosa cambia?', ['Da maggiore diventa minore', 'Da minore diventa maggiore', 'Restano tutti e due maggiori'], 'La nota di mezzo scende di un semitono e il colore si scurisce.', { audio: au([[triade('G4', 'M'), 2], [triade('G4', 'm'), 3]], 85) })
] },

{ id: 'diminuito', titolo: 'L’accordo diminuito', passi: [
  sp('Stretto e inquieto', [
    'Se tutte e due le distanze interne sono di 3 semitoni, l’accordo è <b>diminuito</b>.',
    'Fra la prima e l’ultima nota c’è un tritono: per questo non sta fermo.',
    'Senti prima un minore, poi un diminuito.'],
    { audio: au([[triade('B3', 'm'), 3], [null, .5], [triade('B3', 'd'), 3]]) }),
  qAcc('B3', 'd', ['M'], true),
  qAcc('D4', 'd', ['m']),
  qAcc('D4', 'm', ['d']),
  trovaAcc('d', [['F#4', 'd'], ['F#4', 'm'], ['F#4', 'M']]),
  detta('Tocca le tre note dell’accordo diminuito', triade('B3', 'd'), { da: 'B3', a: 'G4' }),
  qAcc('G4', 'M', ['m', 'd']),
  abbinaAcc([['E4', 'M'], ['E4', 'm'], ['E4', 'd']]),
  filaAcc([['C4', 'm'], ['C4', 'd'], ['C4', 'M']], []),
  qAcc('A3', 'd', ['M', 'm'])
] },

{ id: 'settima', titolo: 'L’accordo di settima', passi: [
  sp('Una nota in più', [
    'Aggiungi a un accordo maggiore una nota a 10 semitoni dalla prima: è un accordo <b>di settima</b>.',
    'Suona pieno e in attesa, come una frase lasciata a metà. Senti prima il maggiore, poi quello di settima.'],
    { audio: au([[triade('G3', 'M'), 3], [null, .5], [triade('G3', '7'), 3]]) }),
  qAcc('G3', '7', ['M'], true),
  qAcc('C4', 'M', ['7']),
  qAcc('D4', '7', ['M', 'm']),
  sp('Dove vuole andare', ['La settima chiede di sciogliersi in un altro accordo. Ascolta come si calma.'],
    { audio: au([[triade('G3', '7'), 3], [['G3', 'C4', 'E4'], 4]], 85) }),
  trovaAcc('7', [['A3', '7'], ['A3', 'm'], ['A3', 'M']]),
  detta('Quattro note stavolta. Toccale dalla più grave', triade('G3', '7'), { da: 'G3', a: 'G4' }),
  qAcc('E4', 'm', ['7', 'd']),
  abbinaAcc([['D4', 'M'], ['D4', 'm'], ['D4', 'd'], ['D4', '7']]),
  filaAcc([['C4', 'M'], ['C4', '7'], ['F4', 'M']], ['m']),
  qAcc('E4', '7', ['M', 'm', 'd'])
] }

] },

/* ───────────────────────── 3. GRADI ───────────────────────── */
{ id: 'gradi-orecchio', titolo: 'I gradi della scala', desc: 'Sentire dove sta la casa e quanto è lontana una nota', livello: 'avanzato', lezioni: [

{ id: 'tonica-orecchio', titolo: 'Sentire la tonica', passi: [
  sp('La casa ha un nome', [
    'Una <b>scala</b> è una fila di note in ordine, come Do Re Mi Fa Sol La Si Do.',
    'La prima, la nota di casa, si chiama <b>tonica</b>. È quella su cui la musica si riposa.'],
    { audio: fila(SCALA.map(s => su('C4', s)), 130) }),
  sp('Prima la casa, poi la nota', [
    'Negli esercizi senti quattro accordi: servono a farti capire dov’è la casa. Poi arriva una nota sola.',
    'Qui la nota è proprio la tonica. Senti che va d’accordo con tutto?'],
    { audio: contesto(0) }),
  eTonica(0),
  eTonica(6),
  eTonica(3),
  { t: 'canta', note: ['C4'], d: 'Canta la tonica, il Do. Tienila in mente per gli altri esercizi' },
  eTonica(7),
  eTonica(1),
  eTonica(0, 5),
  filaTonica([0, 4, 7]),
  sc('Quale melodia finisce sulla tonica?', [['C4', 'E4', 'G4', 'E4', 'D4', 'C4'], ['C4', 'E4', 'G4', 'F4', 'E4', 'D4'], ['C4', 'E4', 'G4', 'A4', 'G4', 'B4']].map(n => ({ audio: au(n.map((x, i) => [x, i === 5 ? 2 : 1]), 120) })), 'È l’unica che suona conclusa.')
] },

{ id: 'uno-tre-cinque', titolo: 'I, III e V', passi: [
  sp('Numerare le note', [
    'Ogni nota della scala ha un numero, detto <b>grado</b>, scritto alla romana: I, II, III, IV, V, VI, VII.',
    'I, III e V sono i gradi stabili: insieme formano l’accordo di casa. In Do sono Do, Mi, Sol.'],
    { audio: au([['C4', 1], ['E4', 1], ['G4', 1], [['C4', 'E4', 'G4'], 3]], 100) }),
  qGrado(0, ['I', 'V']),
  qGrado(4, ['I', 'V']),
  qGrado(2, ['I', 'III']),
  sp('Torna a casa cantando', [
    'Se non riconosci il grado, canticchia dalla nota fino alla tonica e conta i passi.',
    'Dal V: Sol, Fa, Mi, Re, Do. Dal III: Mi, Re, Do.'],
    { audio: au([['G4', 1], ['F4', 1], ['E4', 1], ['D4', 1], ['C4', 2]], 120) }),
  qGrado(2, ['I', 'III', 'V']),
  qGrado(4, ['I', 'III', 'V']),
  detta('Trova la nota che senti: è Do, Mi o Sol?', ['G4'], { a: 'G4' }),
  qGrado(7, ['I', 'III', 'V']),
  qGrado(2, ['I', 'III', 'V'], -3),
  qGrado(4, ['I', 'III', 'V'], 2)
] },

{ id: 'gradi-tesi', titolo: 'I gradi che tirano', passi: [
  sp('Note che non stanno ferme', [
    'Il <b>VII</b> è a un semitono dalla tonica: vuole salire. Il <b>IV</b> è a un semitono dal III: vuole scendere.',
    'Senti prima VII e I, poi IV e III.'],
    { audio: au([[acc('I'), 2], ['B4', 1.5], ['C5', 2], [null, 1], ['F4', 1.5], ['E4', 2]], 95) }),
  qGrado(6, ['I', 'V']),
  qGrado(3, ['III', 'I']),
  qGrado(6, ['VII', 'IV', 'I']),
  ta('Sciogli la tensione: tocca Si e Do, poi Fa e Mi', ['B4', 'C5', 'F4', 'E4'], { da: 'E4' }),
  sp('II e VI', ['Il <b>II</b> è un passo sopra la casa, il <b>VI</b> un passo sopra il V. Tirano meno, ma si muovono volentieri.'],
    { audio: au([[acc('I'), 2], ['D4', 1.5], ['C4', 2], [null, 1], ['A4', 1.5], ['G4', 2]], 95) }),
  qGrado(1, ['III', 'V']),
  qGrado(5, ['III', 'I']),
  qGrado(3, ['IV', 'V', 'II'], 2),
  detta('Trova la nota che senti: è Fa o Si?', ['F4'], { a: 'B4' })
] },

{ id: 'tutti-i-gradi', titolo: 'Tutti i gradi', passi: [
  sp('Stabile o teso?', [
    'Chiediti prima se la nota sta ferma o vuole muoversi.',
    'Se sta ferma è I, III o V. Se vuole muoversi è II, IV, VI o VII.',
    'La casa può cambiare da un esercizio all’altro: ascolta bene gli accordi.']),
  qGrado(4, ['V', 'II', 'VII'], 5),
  qGrado(1, ['I', 'II', 'V'], -2),
  ab('Abbina ogni grado a quello che fa', [['I', 'È la casa'], ['IV', 'Scende al III'], ['VII', 'Sale di un semitono alla casa'], ['V', 'Stabile, una quinta sopra la casa']]),
  qGrado(6, ['III', 'VI', 'VII'], 2),
  { t: 'ordina', d: 'La casa è Do. Scrivi i gradi che senti', giusto: ['C4', 'E4', 'G4', 'C5'].map(n => ROM[SCALA.indexOf(M.midi(n) - 60)]), extra: ['IV'], audio: au([[acc('I'), 2], [null, 1], ['C4', 1.5], ['E4', 1.5], ['G4', 1.5], ['C5', 2]], 85) },
  qGrado(5, ['IV', 'VI', 'III'], -3),
  detta('Trova la nota che senti: è un grado stabile di Do', ['E4'], { a: 'B4' }),
  { t: 'ordina', d: 'La casa è Do. Scrivi i gradi che senti', giusto: ['G4', 'F4', 'E4', 'D4', 'C4'].map(n => ROM[SCALA.indexOf(M.midi(n) - 60)]), extra: ['VI'], audio: au([[acc('I'), 2], [null, 1], ['G4', 1], ['F4', 1], ['E4', 1], ['D4', 1], ['C4', 2]], 85) },
  qGrado(2, ['III', 'IV', 'V'], 4),
  qGrado(3, ['III', 'IV', 'VI', 'I'], 0)
] }

] },

/* ───────────────────────── 4. DETTATI ───────────────────────── */
{ id: 'dettati', titolo: 'Dettati più lunghi', desc: 'Ricordare e ricostruire melodie e ritmi', livello: 'avanzato', lezioni: [

{ id: 'dettati-per-passi', titolo: 'Melodie per passi', passi: [
  sp('Non una nota alla volta', [
    'In un <b>dettato</b> ascolti e ricostruisci. Con più note la memoria si riempie, quindi ragiona a pezzi.',
    'Chiediti: da dove parte, dove arriva, dove cambia direzione. Poi riempi il resto.'],
    { audio: fila(['C4', 'D4', 'E4', 'F4', 'E4'], 90) }),
  detta('La prima è il Do', ['C4', 'D4', 'E4', 'F4', 'E4'], { a: 'G4' }),
  detta('La prima è il Sol', ['G4', 'F4', 'E4', 'F4', 'G4'], { a: 'G4' }),
  nomiDi(['E4', 'D4', 'C4', 'D4', 'E4'], ['Fa']),
  detta('La prima è il Mi. C’è una nota ripetuta', ['E4', 'F4', 'F4', 'E4', 'D4'], { a: 'G4' }),
  sc('Quale suono è “Sol La Si La Sol”?', [['G4', 'A4', 'B4', 'A4', 'G4'], ['G4', 'F4', 'E4', 'F4', 'G4'], ['G4', 'A4', 'B4', 'C5', 'B4']].map(n => ({ audio: fila(n, 110) })), 'Sale di due passi e torna indietro.'),
  detta('La prima è il La', ['A4', 'G4', 'A4', 'B4', 'C5'], { da: 'F4' }),
  detta('Sei note. La prima è il Do', ['C4', 'D4', 'E4', 'D4', 'E4', 'F4'], { a: 'G4' }),
  nomiDi(['G4', 'A4', 'G4', 'F4', 'E4'], ['Do', 'Si'])
] },

{ id: 'dettati-con-salti', titolo: 'Melodie con salti', passi: [
  sp('Appoggiati all’accordo di casa', [
    'Quando la melodia salta, spesso atterra su Do, Mi o Sol: le note dell’accordo di casa.',
    'Riconosci quelle, e i passi in mezzo vengono da soli.'],
    { audio: fila(['C4', 'E4', 'G4', 'F4', 'E4'], 90) }),
  detta('La prima è il Do', ['C4', 'E4', 'G4', 'F4', 'E4']),
  detta('La prima è il Sol', ['G4', 'E4', 'C4', 'D4', 'E4']),
  nomiDi(['C4', 'G4', 'A4', 'G4'], ['Mi', 'Fa']),
  detta('È “Ah! vous dirai-je, maman”, tradizionale francese. La prima è il Do', ['C4', 'C4', 'G4', 'G4', 'A4', 'A4', 'G4']),
  detta('La prima è il Mi', ['E4', 'G4', 'C5', 'G4', 'E4']),
  sc('Quale suono è “Do Fa Mi Do”?', [['C4', 'F4', 'E4', 'C4'], ['C4', 'E4', 'F4', 'C4'], ['C4', 'G4', 'E4', 'C4']].map(n => ({ audio: fila(n, 100) })), 'Prima un salto di quarta, poi un passo piccolissimo in giù.'),
  detta('Senza nomi sui tasti. La prima è il Do', ['C4', 'E4', 'D4', 'F4', 'E4'], { nomi: false }),
  detta('Senza nomi sui tasti. La prima è il Do acuto', ['C5', 'A4', 'F4', 'G4', 'C4'], { nomi: false })
] },

{ id: 'dettati-ritmici', titolo: 'Dettati di ritmo', passi: [
  sp('Un ripasso con le sillabe', [
    '<b>Ta</b> è un battito, <b>ta-a</b> due battiti, <b>ti-ti</b> due colpi in un battito, <b>sst</b> un battito di silenzio.',
    'Adesso ne arrivano altre: <b>ter-zi-na</b>, tre colpi uguali in un battito, e <b>ta-ca-ta-ca</b>, quattro colpi in un battito.',
    'Questo è “ta ter-zi-na ta ta-ca-ta-ca”.'],
    { audio: rit(['q', 't', 't', 't', 'q', 's', 's', 's', 's'], 60) }),
  cheRitmo(['t', 't', 't', 'q', 'h'], [['e', 'e', 'q', 'h'], ['s', 's', 's', 's', 'q', 'h']], 'Nel primo battito ci sono tre colpi uguali.', 60),
  batti(['q', 't', 't', 't', 'q', 'q'], 'Ta ter-zi-na ta ta'),
  scrivi(['s', 's', 's', 's', 'q', 'e', 'e', 'q'], ['ter-zi-na'], 60),
  sp('Tam ti', [
    'Un suono che dura un battito e mezzo, seguito da uno cortissimo che completa il secondo battito. Diciamo <b>tam ti</b>.',
    'Questo è “tam ti ta ta”.'],
    { audio: rit(['q.', 'e', 'q', 'q']) }),
  cheRitmo(['q.', 'e', 'h'], [['q', 'q', 'h'], ['e', 'e', 'q', 'h'], ['h', 'q.', 'e']], 'Il secondo suono arriva tardi, appena prima del terzo battito.'),
  batti(['q.', 'e', 'q', 'q'], 'Tam ti ta ta'),
  scrivi(['q', 'rq', 't', 't', 't', 'q'], ['ti-ti'], 60),
  batti(['e', 'e', 'q', 'q.', 'e', 'h', 'q', 'rq'], 'Otto battiti: ascolta due volte prima di provare'),
  batti(['q', 's', 's', 's', 's', 'q', 'q'], 'Quattro colpi rapidi nel secondo battito', { bpm: 60 })
] },

{ id: 'melodie-lunghe', titolo: 'Melodie intere', passi: [
  sp('Una frase per volta', [
    'Adesso la melodia può avere sette o otto note. Dividila in due metà e memorizza la prima.',
    'Riascolta quante volte vuoi: è allenamento, non un esame.'],
    { audio: fila(['E4', 'G4', 'G4', 'E4', 'D4', 'C4'], 80) }),
  detta('Dalla Sinfonia “Dal nuovo mondo” di Dvořák (1893), qui a note tutte uguali. La prima è il Mi', ['E4', 'G4', 'G4', 'E4', 'D4', 'C4'], { a: 'G4' }),
  nomiDi(['C4', 'D4', 'E4', 'C4', 'E4', 'F4', 'G4'], ['Si']),
  detta('È l’“Inno alla gioia” di Beethoven, prima metà. Comincia dal Mi', ['E4', 'E4', 'F4', 'G4', 'G4', 'F4', 'E4', 'D4'], { a: 'G4' }),
  detta('“Inno alla gioia”, seconda metà, qui a note tutte uguali. Comincia dal Do', ['C4', 'C4', 'D4', 'E4', 'E4', 'D4', 'D4'], { a: 'G4' }),
  sc('Quale melodia finisce sulla tonica, il Do?', [['E4', 'G4', 'F4', 'D4', 'E4', 'C4'], ['E4', 'G4', 'F4', 'D4', 'E4', 'G4'], ['E4', 'G4', 'F4', 'D4', 'C4', 'D4']].map(n => ({ audio: au(n.map((x, i) => [x, i === 5 ? 2 : 1]), 110) })), 'Le prime note sono uguali: conta dove si ferma.'),
  detta('Una melodia nuova. La prima è il Sol', ['G4', 'A4', 'G4', 'E4', 'F4', 'D4', 'C4']),
  detta('Senza nomi sui tasti. La prima è il Do', ['C4', 'E4', 'F4', 'G4', 'A4', 'G4'], { nomi: false }),
  detta('L’ultima, senza nomi. La prima è il Mi', ['E4', 'D4', 'E4', 'G4', 'F4', 'E4', 'C4'], { nomi: false })
] }

] },

/* ───────────────────────── 5. CADENZE E GIRI ───────────────────────── */
{ id: 'cadenze-orecchio', titolo: 'Cadenze e giri', desc: 'Capire dove vanno gli accordi', livello: 'avanzato', lezioni: [

{ id: 'finita-o-sospesa', titolo: 'Finita o sospesa', passi: [
  sp('Accordi con un numero', [
    'Su ogni grado della scala si può costruire un accordo.',
    'Quello sulla tonica è il <b>I</b>: la casa. Quello sul quinto grado è il <b>V</b>: la tensione.',
    'Il modo in cui una frase si chiude si chiama <b>cadenza</b>.']),
  sp('Punto e virgola', [
    'Se il V va al I, la frase è finita: <b>cadenza perfetta</b>. È un punto.',
    'Se si ferma sul V, resta aperta: <b>cadenza sospesa</b>. È una virgola.',
    'Le senti in quest’ordine.'],
    { audio: au([[acc('IV'), 1.5], [acc('V'), 1.5], [acc('I'), 3], [null, 1], [acc('I'), 1.5], [acc('IV'), 1.5], [acc('V'), 3]], 90) }),
  qCad(['I', 'IV', 'V', 'I'], ['Sospesa']),
  qCad(['I', 'IV', 'V'], ['Perfetta']),
  qCad(['I', 'II', 'V'], ['Perfetta'], 2),
  trovaCad('Perfetta', [['I', 'II', 'V7', 'I'], ['I', 'VI', 'IV', 'V']]),
  { t: 'canta', note: ['C4'], d: 'Dopo una cadenza sospesa l’orecchio cerca il Do. Cantalo tu' },
  qCad(['IV', 'V7', 'I'], ['Sospesa'], -3),
  trovaCad('Sospesa', [['I', 'II', 'V'], ['II', 'V', 'I'], ['IV', 'V7', 'I']]),
  qCad(['I', 'VI', 'II', 'V'], ['Perfetta'], 4)
] },

{ id: 'plagale-inganno', titolo: 'Plagale e d’inganno', passi: [
  sp('Una fine più dolce', [
    'Si può tornare a casa anche dal <b>IV</b>, l’accordo sul quarto grado. È la <b>cadenza plagale</b>, l’“amen” dei canti di chiesa.',
    'Arriva a casa senza la spinta del V.'],
    { audio: giro(['I', 'IV', 'I']) }),
  qCad(['I', 'IV', 'I'], ['Sospesa']),
  trovaCad('Plagale', [['I', 'IV', 'I'], ['I', 'V', 'I']]),
  sp('Una sorpresa', [
    'Dopo il V ti aspetti il I. Se invece arriva il <b>VI</b>, un accordo minore, è una <b>cadenza d’inganno</b>.',
    'Ascolta: la casa sembra lì, poi la porta è un’altra.'],
    { audio: giro(['I', 'IV', 'V', 'VI']) }),
  qCad(['IV', 'V', 'VI'], ['Perfetta']),
  qCad(['IV', 'V', 'I'], ['Perfetta', 'D’inganno']),
  qCad(['VI', 'IV', 'I'], ['Perfetta', 'Plagale'], 2),
  ab('Ascolta e abbina', [['IV', 'V', 'I'], ['VI', 'IV', 'I'], ['IV', 'V', 'VI'], ['I', 'IV', 'V']].map(l => [tipoCad(l), { audio: giro(l, 0, 95) }])),
  qCad(['I', 'II', 'V7', 'VI'], ['Perfetta', 'Plagale', 'Sospesa'], -2),
  qCad(['I', 'VI', 'II', 'V'], ['Perfetta', 'D’inganno', 'Plagale'], 3)
] },

{ id: 'segui-il-basso', titolo: 'Segui il basso', passi: [
  sp('La nota più grave comanda', [
    'La nota più grave di un accordo è il <b>basso</b>. Se segui quella, capisci quale accordo è arrivato.',
    'Negli esempi in Do: Do è il I, Fa il IV, Sol il V. Prima senti i bassi da soli, poi con gli accordi.'],
    { audio: au([['C3', 1.5], ['F3', 1.5], ['G3', 1.5], ['C3', 2], [null, 1], ...['I', 'IV', 'V'].map(g => [acc(g), 1.5]), [acc('I'), 3]], 95) }),
  qGiro(['I', 'V', 'I'], [['I', 'IV', 'I'], ['I', 'VI', 'I']], 'Il basso va dal Do al Sol e torna.'),
  qGiro(['I', 'IV', 'I'], [['I', 'V', 'I'], ['I', 'VI', 'I']], 'Il basso va dal Do al Fa, senza la tensione del V.'),
  scriviGiro(['I', 'IV', 'V', 'I'], ['VI']),
  sc('Tre accordi. Quale è minore?', ['Il secondo', 'Il primo', 'Il terzo'], 'È il VI, sul La: il colore si scurisce, poi torna chiaro.', { audio: giro(['I', 'VI', 'IV']) }),
  scriviGiro(['I', 'V', 'I', 'IV'], ['VI']),
  qGiro(['I', 'VI', 'IV', 'V'], [['I', 'IV', 'V', 'I'], ['I', 'V', 'IV', 'I']], 'Il secondo accordo è minore e la fine resta aperta sul V.'),
  scriviGiro(['I', 'VI', 'V', 'I'], ['IV']),
  detta('Questo è il basso di I, IV, V, I in Do. Ritrovalo sui tasti', ['C3', 'F3', 'G3', 'C3'], { da: 'C3', a: 'C4' })
] },

{ id: 'giri-famosi', titolo: 'I giri più usati', passi: [
  sp('Accordi che si ripetono', [
    'Una serie di accordi che ricomincia sempre da capo si chiama <b>giro</b>.',
    'In Italia il più noto è il <b>giro di Do</b>: I, VI, II, V. Il <b>II</b> è l’accordo minore sul secondo grado.'],
    { audio: giro(['I', 'VI', 'II', 'V7', 'I']) }),
  qGiro(['I', 'VI', 'II', 'V7'], [['I', 'IV', 'V', 'I'], ['I', 'IV', 'I', 'V']], 'Dopo il primo accordo ne arrivano due minori, poi il V.'),
  sp('Un altro giro diffuso', ['I, V, VI, IV: parte da casa, passa dalla tensione, si scurisce sul VI e si apre sul IV.'], { audio: giro(['I', 'V', 'VI', 'IV', 'I']) }),
  qGiro(['I', 'V', 'VI', 'IV'], [['I', 'VI', 'II', 'V'], ['I', 'IV', 'V', 'I']], 'Il secondo accordo è il V, il terzo è minore.'),
  scriviGiro(['I', 'V', 'VI', 'IV'], ['II']),
  sc('Quale suono è il giro di Do?', [['I', 'VI', 'II', 'V7'], ['I', 'V', 'VI', 'IV'], ['I', 'IV', 'V', 'I']].map(l => ({ audio: giro(l) })), 'I, VI, II, V: il minore arriva subito, al secondo accordo.'),
  qGiro(['I', 'V', 'VI', 'IV'], [['I', 'VI', 'II', 'V'], ['I', 'VI', 'IV', 'V']], 'La casa è cambiata, il giro no: il secondo accordo è il V.', 2),
  scriviGiro(['I', 'VI', 'IV', 'V'], ['II'], -2),
  qCad(['I', 'VI', 'II', 'V7', 'I'], ['Sospesa', 'Plagale', 'D’inganno']),
  qGiro(['I', 'IV', 'V', 'VI'], [['I', 'IV', 'V', 'I'], ['I', 'V', 'IV', 'I'], ['I', 'VI', 'II', 'V']], 'Alla fine arriva il VI al posto della casa: è una cadenza d’inganno.', -3)
] }

] }

] });
}
