/* Basi della musica, livello avanzato: alterazioni, scale, intervalli, accordi, chiave di basso, tonalità, ritmo, armonia.
   Scale, accordi, intervalli e armature sono calcolati con le funzioni qui sotto, così nomi, suoni e disegni coincidono. */
{
const M = Musica;
const sp = (titolo, testo, altro) => ({ t: 'spiega', titolo, testo, ...altro });
const sc = (d, opz, perche, altro) => ({ t: 'scelta', d, opz, perche, ...altro });
const ab = (d, coppie) => ({ t: 'abbina', d, coppie });
const or = (d, giusto, altro) => ({ t: 'ordina', d, giusto, ...altro });
const ta = (d, note, altro) => ({ t: 'tasti', d, note, da: 'C4', a: 'B4', nomi: false, ...altro });
const le = (nota, opz, chiave = 'sol') => ({ t: 'leggi', nota, chiave, ...(opz ? { opz } : {}) });
const pi = (nota, chiave = 'sol') => ({ t: 'piazza', nota, chiave });
const ri = (figure, d, altro) => ({ t: 'ritmo', d, figure, tempo: '4/4', bpm: 60, ascolta: true, nascosto: false, ...altro });
const au = (seq, bpm = 90, altro) => ({ seq, bpm, strum: 'piano', ...altro });
const fila = (note, bpm = 100) => au(note.map(n => [n, 1]), bpm);
const rit = (figs, bpm = 60, tempo) => au(figs.map(f => [f[0] === 'r' ? null : 'G4', M.durata(f)]), bpm, { clic: true, ...(tempo ? { tempo } : {}) });
const seg = x => ({ fig: { k: 'segno', x } });
const pent = (note, altro) => ({ k: 'pentagramma', chiave: 'sol', note, ...altro });
const tast = (evid, altro) => ({ k: 'tastiera', da: 'C4', a: 'B4', evid, nomi: false, ...altro });
const figRit = (figure, altro) => ({ k: 'ritmo', tempo: '4/4', figure, conta: false, ...altro });
const qualeRitmo = (figs, altri, perche, bpm = 60) =>
  sc('Quale suono corrisponde a questo ritmo?', [figs, ...altri].map(f => ({ audio: rit(f, bpm) })), perche, { fig: figRit(figs) });
const riga = (note, extra, chiave = 'sol', d = 'Leggi le note da sinistra a destra') => or(d, note.map(M.nome), { extra, fig: pent(note, { chiave }) });
const nomi = note => note.map(M.nome).join(' ');

/* ── teoria: nota a distanza di `num` nomi e `semi` semitoni, scritta con il nome giusto ── */
const sopra = (n, num, semi) => {
  const g = M.grado(n) + num - 1, base = M.ORD[((g % 7) + 7) % 7] + Math.floor(g / 7), k = M.midi(n) + semi - M.midi(base);
  return base[0] + { 0: '', 1: '#', 2: '##', '-1': 'b', '-2': 'bb' }[k] + base.slice(1);
};
const MAG = [0, 2, 4, 5, 7, 9, 11, 12], MIN = [0, 2, 3, 5, 7, 8, 10, 12];
const scala = (n, ricetta = MAG) => ricetta.map((s, i) => sopra(n, i + 1, s));
const triade = (n, tipo = 'M') => ({ M: [[1, 0], [3, 4], [5, 7]], m: [[1, 0], [3, 3], [5, 7]], d: [[1, 0], [3, 3], [5, 6]], '7': [[1, 0], [3, 4], [5, 7], [7, 10]] }[tipo]).map(([a, b]) => sopra(n, a, b));
const NUM = ['Unisono', 'Seconda', 'Terza', 'Quarta', 'Quinta', 'Sesta', 'Settima', 'Ottava'];
const numero = (a, b) => NUM[Math.abs(M.grado(b) - M.grado(a))];
const semitoni = (a, b) => Math.abs(M.midi(b) - M.midi(a));
const TIPO = { 1: 'minore', 2: 'maggiore', 3: 'minore', 4: 'maggiore', 5: 'giusta', 7: 'giusta', 8: 'minore', 9: 'maggiore', 10: 'minore', 11: 'maggiore' };
const DI = { 1: 1, 2: 1, 3: 2, 4: 2, 5: 3, 7: 4, 8: 5, 9: 5, 10: 6, 11: 6, 12: 7 };   /* semitoni -> quanti gradini di nome */
const intervallo = (a, b) => {
  const s = semitoni(a, b), g = Math.abs(M.grado(b) - M.grado(a));
  if (s === 12 && g === 7) return 'Ottava'; if (s === 6 && g === 3) return 'Tritono';
  if (DI[s] !== g) throw new Error('intervallo ' + a + ' ' + b); return `${NUM[g]} ${TIPO[s]}`;
};
const coppia = (a, b) => `${M.nome(a)}–${M.nome(b)}`;
const contate = (a, b) => { const o = []; for (let g = M.grado(a); g <= M.grado(b); g++) o.push(M.ITA[M.ORD[g % 7]]); return o; };
const quanti = (a, b) => { const c = contate(a, b); return `${c.join(', ')}: ${c.length} nomi`; };
/* domande sugli intervalli: la risposta esce dalle note */
const qNum = (a, b, altri, conFig) => sc(conFig ? 'Che intervallo è?' : `${coppia(a, b)}: che intervallo è?`, [numero(a, b), ...altri], `Conta ${quanti(a, b)}.`, conFig ? { fig: pent([a, b]) } : { audio: au([[a, 1], [b, 1], [[a, b], 2]]) });
const qInt = (a, b, altri, conFig) => sc(`${coppia(a, b)}: quale intervallo?`, [intervallo(a, b), ...altri], `${quanti(a, b)}. Semitoni: ${semitoni(a, b)}.`, { ...(conFig ? { fig: pent([a, b]) } : {}), audio: au([[a, 1], [b, 1], [[a, b], 2]]) });
const PASSI = { 1: 'Un semitono', 2: 'Un tono', 3: 'Un tono e mezzo' };
const qPasso = (a, b) => { const g = PASSI[semitoni(a, b)]; return sc(`Che distanza c’è fra ${M.nome(a)} e ${M.nome(b)}?`, [g, ...Object.values(PASSI).filter(x => x !== g)], semitoni(a, b) === 1 ? 'Sono due tasti attaccati, senza niente in mezzo.' : 'In mezzo c’è un altro tasto: due semitoni, cioè un tono.', { fig: tast([a, b]) }); };

/* ── tonalità ── */
const tonica = k => { let n = 'C4'; for (let i = 0; i < Math.abs(k); i++) { n = k > 0 ? sopra(n, 5, 7) : sopra(n, 4, 5); if (M.midi(n) > 71) n = n.slice(0, -1) + (+n.slice(-1) - 1); } return n; };
const nTon = k => M.nome(tonica(k));
const DIE = ['Fa♯', 'Do♯', 'Sol♯', 'Re♯', 'La♯', 'Mi♯', 'Si♯'], BEM = ['Si♭', 'Mi♭', 'La♭', 'Re♭', 'Sol♭', 'Do♭', 'Fa♭'];
const arm = (k, chiave = 'sol') => ({ k: 'pentagramma', chiave, note: [], tono: k });
const qArm = (k, altri) => sc('Quale tonalità maggiore ha questa armatura?', [`${nTon(k)} maggiore`, ...altri.map(x => `${nTon(x)} maggiore`)],
  k > 0 ? `L’ultimo diesis è ${DIE[k - 1]}: un semitono sopra c’è ${nTon(k)}.` : k < -1 ? `Il penultimo bemolle è ${BEM[-k - 2]}: è lui la tonica.` : k ? 'Un solo bemolle, il Si♭: è Fa maggiore.' : 'Niente alterazioni: Do maggiore.', { fig: arm(k) });

/* ── accordi al pianoforte: basso più tre voci vicine ── */
const VOCI = {
  C: ['C3', 'E4', 'G4', 'C5'], F: ['F3', 'F4', 'A4', 'C5'], G: ['G3', 'D4', 'G4', 'B4'], G7: ['G3', 'D4', 'F4', 'B4'],
  Am: ['A3', 'E4', 'A4', 'C5'], Dm: ['D3', 'F4', 'A4', 'D5']
};
const giro = (acc, bpm = 80, dur = 2) => au(acc.map((k, i) => [VOCI[k], i === acc.length - 1 ? dur * 1.5 : dur]), bpm);
const suonaTriade = (n, tipo) => { const t = triade(n, tipo); return au([...t.map(x => [x, 1]), [t, 3]], 110); };
const acc1 = note => ({ audio: au([[note, 3]], 90) });

Corsi.aggiungi({ id: 'basi', unita: [

/* ───────────────────────── 1. DIESIS E BEMOLLI ───────────────────────── */
{ id: 'alterazioni', titolo: 'Diesis e bemolli', desc: 'I tasti neri hanno un nome, anzi due', livello: 'avanzato', lezioni: [

{ id: 'tono-semitono', titolo: 'Semitono e tono', passi: [
  sp('La distanza più piccola', [
    'Un <b>semitono</b> è la distanza fra un tasto e quello attaccato, bianco o nero che sia. È il passo più piccolo.',
    'Due semitoni fanno un <b>tono</b>.',
    'Senti prima un semitono, Mi–Fa, poi un tono, Fa–Sol.'],
    { fig: tast(['E4', 'F4', 'G4'], { nomi: true }), audio: au([['E4', 1], ['F4', 1.5], [null, 1], ['F4', 1], ['G4', 1.5]]) }),
  qPasso('E4', 'F4'),
  qPasso('C4', 'D4'),
  ta('Tocca il Fa, poi sali di un semitono', ['F4', 'F#4']),
  sc('Quali tasti bianchi non hanno un nero in mezzo?', ['Mi–Fa e Si–Do', 'Do–Re e Fa–Sol', 'Re–Mi e La–Si'], 'Lì la distanza è già di un semitono.'),
  sc('In quale coppia i suoni distano un semitono?', [['B4', 'C5'], ['G4', 'A4'], ['C4', 'E4']].map(c => ({ audio: au([[c[0], 1], [c[1], 2]]) })), 'È la coppia più stretta: il secondo suono è vicinissimo.'),
  ta('Tocca il Do, poi sali di un tono', ['C4', 'D4']),
  ta('Attenzione: tocca il Mi, poi sali di un tono', ['E4', 'F#4']),
  sc('Quanti semitoni ci sono in un’ottava?', ['12', '7', '8', '10'], 'Sette tasti bianchi e cinque neri: dodici passi prima di ritrovare la stessa nota.'),
  or('Dalla distanza più piccola alla più grande', ['Semitono', 'Tono', 'Ottava'])
] },

{ id: 'diesis', titolo: 'Il diesis', passi: [
  sp('Un semitono più su', [
    'Il <b>diesis</b> (♯) alza una nota di un semitono.',
    'Il Fa♯ è il tasto nero subito a destra del Fa.'],
    { fig: pent(['F4', 'F#4'], { nomi: true }), audio: fila(['F4', 'F#4'], 60) }),
  sc('Che cosa fa questo segno?', ['Alza la nota di un semitono', 'Abbassa la nota di un semitono', 'Allunga la nota della metà'], 'È il diesis: un tasto più a destra.', seg('diesis')),
  ta('Tocca il Do♯', ['C#4']),
  ta('Tocca Sol e poi Sol♯', ['G4', 'G#4']),
  sc('Come si chiama il tasto evidenziato, usando il diesis?', ['Re♯', 'Do♯', 'Mi♯', 'Fa♯'], 'È il tasto nero subito a destra del Re.', { fig: tast(['D#4']) }),
  le(['F#4', 'C#5', 'G#4'], ['Fa♯', 'Do♯', 'Sol♯', 'Re♯']),
  or('I cinque tasti neri con il nome in diesis, partendo da Do♯', ['Do♯', 'Re♯', 'Fa♯', 'Sol♯', 'La♯']),
  sc('Perché fra Mi♯ e Fa non c’è differenza sulla tastiera?', ['Sopra il Mi c’è subito il Fa', 'Il Mi♯ non esiste', 'Il Mi♯ è un tasto nero'], 'Un semitono sopra il Mi c’è già il Fa: il nome cambia, il tasto è quello.'),
  ta('Tocca Re, Re♯, Mi', ['D4', 'D#4', 'E4'])
] },

{ id: 'bemolle', titolo: 'Il bemolle', passi: [
  sp('Un semitono più giù', [
    'Il <b>bemolle</b> (♭) abbassa una nota di un semitono.',
    'Il Si♭ è il tasto nero subito a sinistra del Si.'],
    { fig: pent(['B4', 'Bb4'], { nomi: true }), audio: fila(['B4', 'Bb4'], 60) }),
  ta('Tocca il Mi♭', ['Eb4']),
  le(['Bb4', 'Eb4', 'Ab4'], ['Si♭', 'Mi♭', 'La♭', 'Re♭']),
  sp('Un tasto, due nomi', [
    'Il tasto nero fra Fa e Sol si chiama Fa♯ se ci arrivi dal Fa, Sol♭ se ci arrivi dal Sol.',
    'Due nomi diversi per lo stesso suono si dicono <b>enarmonici</b>.'],
    { fig: tast(['F#4']), audio: au([['F#4', 3]]) }),
  ab('Abbina i due nomi dello stesso tasto', [['C#4', 'Db4'], ['D#4', 'Eb4'], ['F#4', 'Gb4'], ['G#4', 'Ab4'], ['A#4', 'Bb4']].map(c => c.map(M.nome))),
  sc('Quale tasto è anche il Sol♯?', ['La♭', 'Sol♭', 'Si♭'], 'Un semitono sopra il Sol o un semitono sotto il La: è lo stesso tasto.'),
  ta('Tocca il Re♭', ['Db4']),
  or('Scendi di semitono in semitono, partendo da Si', ['Si', 'Si♭', 'La', 'La♭', 'Sol']),
  sc('Su quale tasto cade il Do♭?', ['Sul Si', 'Sul Do♯', 'Sul Si♭'], 'Subito a sinistra del Do non c’è un tasto nero: c’è il Si.')
] },

{ id: 'bequadro', titolo: 'Il bequadro', passi: [
  sp('Torna normale', [
    'Il <b>bequadro</b> (♮) annulla un diesis o un bemolle: la nota torna <b>naturale</b>, cioè senza segni.',
    'Diesis, bemolle e bequadro si chiamano <b>alterazioni</b>.'],
    { fig: { k: 'segno', x: 'bequadro' }, audio: fila(['F#4', 'F4'], 60) }),
  ab('Abbina il segno al suo effetto', [[seg('diesis'), 'Un semitono più su'], [seg('bemolle'), 'Un semitono più giù'], [seg('bequadro'), 'La nota torna naturale']]),
  ta('Tocca Fa♯, Sol, poi Fa naturale', ['F#4', 'G4', 'F4']),
  sp('Vale fino alla stanghetta', [
    'Un’alterazione vale per tutte le note uguali della stessa battuta, anche se il segno è scritto una volta sola.',
    'Dopo la stanghetta non vale più.']),
  sc('Nella battuta c’è Fa♯, poi Sol, poi un Fa senza segni. Che cosa suoni?', ['Ancora Fa♯', 'Fa naturale', 'Fa♭'], 'Siamo nella stessa battuta: il diesis vale ancora.'),
  sc('Passa la stanghetta e trovi un Fa senza segni. Che cosa suoni?', ['Fa naturale', 'Ancora Fa♯', 'Sol'], 'Con la battuta nuova le alterazioni scritte prima non contano più.'),
  le(['F#4', 'Bb4', 'C#5', 'Eb5'], ['Fa♯', 'Si♭', 'Do♯', 'Mi♭']),
  sc('Quale nota sta un semitono sotto il La?', ['La♭', 'Sol', 'La♯', 'Si♭'], 'Sotto vuol dire a sinistra: il tasto nero attaccato al La.'),
  ta('Parti dal Do e sali di semitono in semitono fino al Mi', ['C4', 'C#4', 'D4', 'D#4', 'E4']),
  ta('Tocca Si♭, La, La♭, Sol', ['Bb4', 'A4', 'Ab4', 'G4'])
] }

] },

/* ───────────────────────── 2. SCALE E INTERVALLI ───────────────────────── */
{ id: 'scale-intervalli', titolo: 'Scale e intervalli', desc: 'La ricetta della scala maggiore e le distanze fra le note', livello: 'avanzato', lezioni: [

{ id: 'scala-maggiore', titolo: 'La scala maggiore', passi: [
  sp('Una scala', [
    'Una <b>scala</b> è una fila di note in ordine, da una nota alla sua ottava.',
    'I tasti bianchi da Do a Do formano la <b>scala di Do maggiore</b>.',
    'Nel disegno la T vuol dire tono, la S semitono. Guarda dove i gradini sono bassi.'],
    { fig: { k: 'gradi', note: scala('C4'), salti: true }, audio: fila(scala('C4'), 120) }),
  sc('Nella scala di Do maggiore, dove sono i semitoni?', ['Mi–Fa e Si–Do', 'Re–Mi e La–Si', 'Do–Re e Sol–La'], 'Sono i due punti senza tasto nero in mezzo.'),
  sp('La ricetta', [
    'Tono, tono, <b>semitono</b>. Tono, tono, tono, <b>semitono</b>.',
    'Con questa ricetta costruisci la scala maggiore partendo da qualsiasi nota.']),
  or('Metti in ordine la ricetta della scala maggiore', ['Tono', 'Tono', 'Semitono', 'Tono', 'Tono', 'Tono', 'Semitono']),
  ta('Suona la scala di Do maggiore', scala('C4'), { a: 'C5' }),
  sc('Quale di queste è una scala maggiore?', [scala('C4'), scala('C4', MIN), ['C4', 'C#4', 'D4', 'D#4', 'E4', 'F4', 'F#4', 'G4']].map(n => ({ audio: fila(n, 150) })), 'Suona aperta e familiare: è il Do Re Mi che conosci.'),
  sc('Quante note con nome diverso ha una scala maggiore?', ['Sette', 'Otto', 'Cinque'], 'L’ottava nota ha lo stesso nome della prima.'),
  ta('La scala di Do maggiore in discesa, da Do a Do', scala('C4').reverse(), { a: 'C5' }),
  sc('Fra la terza e la quarta nota di una scala maggiore c’è…', ['un semitono', 'un tono', 'un tono e mezzo'], 'Tono, tono, semitono: il semitono sta fra la terza e la quarta.')
] },

{ id: 'altre-scale', titolo: 'La ricetta da altre note', passi: [
  sp('Partiamo da Sol', [
    'Usa la stessa ricetta partendo da Sol. Tutto va bene finché arrivi al Mi.',
    'Lì serve un tono: Mi–Fa è troppo corto. Quindi il Fa diventa <b>Fa♯</b>.'],
    { fig: { k: 'gradi', note: scala('G4'), salti: true }, audio: fila(scala('G4'), 120) }),
  sc('Quale nota cambia nella scala di Sol maggiore?', ['Il Fa diventa Fa♯', 'Il Si diventa Si♭', 'Il Do diventa Do♯'], 'Così fra la settima nota e il Sol resta un semitono.'),
  ta('Suona Sol maggiore: Sol La Si Do Re Mi Fa♯ Sol', scala('G3'), { da: 'G3', a: 'G4' }),
  sp('Partiamo da Fa', [
    'Fa, Sol, La: tono, tono. Ora serve un semitono, ma La–Si è un tono.',
    'Si abbassa il Si: diventa <b>Si♭</b>.'],
    { fig: { k: 'gradi', note: scala('F4'), salti: true }, audio: fila(scala('F4'), 120) }),
  sc('Perché in Fa maggiore c’è il Si♭?', ['Serve un semitono dopo il La', 'Serve un tono dopo il La', 'Il Si naturale è troppo grave'], 'La ricetta comincia con tono, tono, semitono.'),
  ta('Suona Fa maggiore', scala('F4'), { da: 'F4', a: 'F5' }),
  or('Costruisci la scala di Re maggiore', scala('D4').slice(0, 7).map(M.nome), { extra: ['Fa', 'Do'] }),
  ta('Suona Re maggiore: Re Mi Fa♯ Sol La Si Do♯ Re', scala('D4'), { da: 'C4', a: 'E5' }),
  sc('Quale scala maggiore usa solo tasti bianchi?', ['Do maggiore', 'Sol maggiore', 'Fa maggiore'], 'Solo partendo da Do i semitoni cadono già al posto giusto.')
] },

{ id: 'contare-intervalli', titolo: 'Contare gli intervalli', passi: [
  sp('Che cos’è un intervallo', [
    'Un <b>intervallo</b> è la distanza fra due note.',
    'Si contano i nomi, compresi il primo e l’ultimo. Do, Re, Mi sono tre: da Do a Mi c’è una <b>terza</b>.',
    'Due nomi fanno una seconda, quattro una quarta, cinque una quinta, e così via.'],
    { fig: pent(['C4', 'E4'], { nomi: true }), audio: au([['C4', 1], ['E4', 1], [['C4', 'E4'], 2]]) }),
  qNum('C4', 'G4', ['Quarta', 'Sesta']),
  qNum('D4', 'E4', ['Terza', 'Quarta']),
  qNum('F4', 'B4', ['Terza', 'Quinta']),
  sp('Il trucco sul pentagramma', [
    'Da riga a riga vicina, o da spazio a spazio vicino, è sempre una terza.',
    'Riga e spazio attaccati sono una <b>seconda</b>. Due note uguali sono un <b>unisono</b>.'],
    { fig: pent(['E4', 'G4', 'F4', 'A4', 'G4', 'A4']) }),
  qNum('G4', 'B4', ['Seconda', 'Quarta'], true),
  qNum('E4', 'B4', ['Quarta', 'Terza'], true),
  ab('Abbina le note all’intervallo', [['C4', 'D4'], ['C4', 'F4'], ['C4', 'A4'], ['C4', 'B4'], ['C4', 'C5']].map(c => [c[1] === 'C5' ? 'Do–Do più acuto' : coppia(...c), numero(...c)])),
  sc('Quale nota sta una quinta sopra il Re?', ['La', 'Sol', 'Si', 'Fa'], 'Conta Re, Mi, Fa, Sol, La: cinque nomi.'),
  ta('Tocca il Fa e poi la nota una terza sopra, senza tasti neri', ['F4', 'A4'])
] },

{ id: 'seconde-terze', titolo: 'Maggiore e minore', passi: [
  sp('Due terze diverse', [
    'Do–Mi e Re–Fa sono tutte e due terze, ma non sono uguali.',
    'La <b>terza maggiore</b> ha 4 semitoni, la <b>terza minore</b> ne ha 3.',
    'Senti prima la maggiore, poi la minore.'],
    { audio: au([['C4', 1], ['E4', 1], [['C4', 'E4'], 2], [null, .5], ['D4', 1], ['F4', 1], [['D4', 'F4'], 2]], 100) }),
  qInt('C4', 'E4', ['Terza minore', 'Quarta']),
  qInt('A4', 'C5', ['Terza maggiore', 'Seconda']),
  ta('Tocca una terza minore: Mi e poi Sol', ['E4', 'G4']),
  sp('Anche le seconde', [
    'La <b>seconda minore</b> è un semitono, la <b>seconda maggiore</b> è un tono.',
    'Qui “minore” vuol dire solo più stretto: un semitono in meno.'],
    { audio: au([['E4', 1], ['F4', 1.5], [null, 1], ['C4', 1], ['D4', 1.5]]) }),
  qInt('B4', 'C5', ['Seconda maggiore', 'Terza minore']),
  qInt('F4', 'G4', ['Seconda minore', 'Terza maggiore'], true),
  or('Dal più stretto al più largo', ['Seconda minore', 'Seconda maggiore', 'Terza minore', 'Terza maggiore']),
  ta('Tocca il Do e la terza minore sopra', ['C4', 'Eb4']),
  qInt('D4', 'F#4', ['Terza minore', 'Seconda maggiore'], true)
] },

{ id: 'quarte-quinte', titolo: 'Quarte, quinte e oltre', passi: [
  sp('Gli intervalli giusti', [
    'Quarta, quinta e ottava non sono maggiori né minori: si dicono <b>giuste</b>.',
    'La <b>quarta giusta</b> ha 5 semitoni, la <b>quinta giusta</b> 7, l’ottava 12. Le senti in quest’ordine.'],
    { audio: au([['C4', 1], ['F4', 1.5], [null, .5], ['C4', 1], ['G4', 1.5], [null, .5], ['C4', 1], ['C5', 1.5]]) }),
  qInt('C4', 'G4', ['Quarta giusta', 'Terza maggiore']),
  qInt('D4', 'G4', ['Quinta giusta', 'Terza maggiore'], true),
  ta('Tocca il La e la quinta giusta sopra', ['A4', 'E5'], { da: 'F4', a: 'F5' }),
  sp('Il tritono', [
    'Fra Fa e Si ci sono quattro nomi, ma 6 semitoni: uno più della quarta giusta. È il <b>tritono</b>: tre toni.',
    'Suona teso, come una domanda. Ascolta.'],
    { audio: au([['F4', 1], ['B4', 1], [['F4', 'B4'], 3]]) }),
  sc('Quale coppia è un tritono?', [['F4', 'B4'], ['F4', 'C5'], ['F4', 'A4']].map(c => ({ audio: au([[c[0], 1], [c[1], 1], [c, 2]]) })), 'È quella aspra, che chiede di andare da qualche altra parte.'),
  sp('Seste e settime', [
    'La <b>sesta</b> può essere minore, 8 semitoni, o maggiore, 9.',
    'La <b>settima</b> può essere minore, 10, o maggiore, 11.'],
    { audio: au([['C4', 1], ['A4', 1.5], [null, 1], ['C4', 1], ['B4', 1.5]]) }),
  qInt('C4', 'A4', ['Sesta minore', 'Settima minore']),
  qInt('G4', 'F5', ['Settima maggiore', 'Sesta maggiore'], true),
  ab('Abbina l’intervallo ai semitoni', [['Terza maggiore', '4'], ['Quarta giusta', '5'], ['Tritono', '6'], ['Quinta giusta', '7'], ['Ottava', '12']]),
  sc('Quale intervallo ha 7 semitoni?', ['Quinta giusta', 'Settima minore', 'Quarta giusta', 'Sesta maggiore'], 'Do–Sol: conta sette tasti, neri compresi.')
] }

] },

/* ───────────────────────── 3. ACCORDI ───────────────────────── */
{ id: 'accordi', titolo: 'Gli accordi', desc: 'Tre note insieme: maggiori, minori, rivolti e sigle', livello: 'avanzato', lezioni: [

{ id: 'triade-maggiore', titolo: 'L’accordo maggiore', passi: [
  sp('Tre note insieme', [
    'Un <b>accordo</b> è un gruppo di tre o più note suonate insieme.',
    'Il più semplice è la <b>triade</b>: prendi una nota, saltane una, prendi la terza, saltane una, prendi la quinta.',
    'Do, Mi, Sol: è l’accordo di <b>Do maggiore</b>.'],
    { fig: tast(triade('C4'), { nomi: true }), audio: suonaTriade('C4') }),
  ta('Tocca le note di Do maggiore, dal basso', triade('C4')),
  sp('I tre nomi', [
    'La nota di partenza è la <b>fondamentale</b>. Poi vengono la terza e la quinta.',
    'Nell’accordo maggiore, dalla fondamentale alla terza ci sono 4 semitoni. Dalla terza alla quinta, 3.'],
    { fig: pent([[triade('C4'), 'w']]) }),
  sc('In Do maggiore, qual è la terza?', ['Mi', 'Do', 'Sol'], 'Do è la fondamentale, Mi la terza, Sol la quinta.'),
  sc('Quali note formano Sol maggiore?', [nomi(triade('G4')), nomi(triade('G4', 'm')), nomi(['G4', 'A4', 'B4']), nomi(['G4', 'C5', 'D5'])], 'Da Sol a Si ci sono 4 semitoni, da Si a Re altri 3.'),
  ta('Tocca le note di Sol maggiore, dal basso', triade('G4'), { da: 'F4', a: 'E5' }),
  or('Le note di Fa maggiore, dalla fondamentale', triade('F4').map(M.nome), { extra: ['Sol', 'Si'] }),
  sc('Sul pentagramma una triade così compatta sta…', ['tutta su righe o tutta su spazi', 'metà su righe e metà su spazi', 'sempre sulle righe'], 'Sono due terze impilate: riga riga riga, oppure spazio spazio spazio.', { fig: pent([[triade('F4'), 'w'], [triade('G4'), 'w']]) }),
  sc('Quanti semitoni ci sono dalla fondamentale alla terza di un accordo maggiore?', ['4', '3', '5'], 'È una terza maggiore.')
] },

{ id: 'triade-minore', titolo: 'L’accordo minore', passi: [
  sp('Cambia una nota sola', [
    'Prendi Do maggiore e abbassa la terza di un semitono: Do, Mi♭, Sol. È <b>Do minore</b>.',
    'Nell’accordo minore i semitoni sono 3 e poi 4. Senti prima il maggiore, poi il minore.'],
    { audio: au([[triade('C4'), 3], [null, .5], [triade('C4', 'm'), 3]]) }),
  sc('Che cosa cambia da maggiore a minore?', ['La terza si abbassa di un semitono', 'La quinta si abbassa di un semitono', 'La fondamentale si alza di un tono'], 'Fondamentale e quinta restano ferme.'),
  ta('Tocca Do minore, dal basso', triade('C4', 'm')),
  sc('Quale di questi accordi è minore?', [acc1(triade('A3', 'm')), acc1(triade('A3')), acc1(triade('F4'))], 'La terza più bassa gli dà un colore più scuro.'),
  or('Le note di La minore, dalla fondamentale', triade('A3', 'm').map(M.nome), { extra: ['Si', 'Do♯'] }),
  ta('Tocca Re minore, dal basso', triade('D4', 'm')),
  sc('Quali note formano Mi minore?', [triade('E4', 'm'), triade('E4'), triade('E4', 'd')].map(nomi), 'Da Mi a Sol ci sono 3 semitoni, da Sol a Si altri 4.'),
  sc('Come suona questo accordo?', ['Maggiore', 'Minore'], 'La terza è larga, 4 semitoni: il colore è chiaro.', acc1(triade('D4'))),
  sc('Com’è questo accordo?', ['Minore', 'Maggiore'], 'La terza è stretta, 3 semitoni: il colore è più scuro.', acc1(triade('D4', 'm'))),
  ab('Abbina l’accordo alle sue note', [['Do maggiore', nomi(triade('C4'))], ['La minore', nomi(triade('A3', 'm'))], ['Re minore', nomi(triade('D4', 'm'))], ['Fa maggiore', nomi(triade('F4'))]])
] },

{ id: 'costruire-triadi', titolo: 'Costruire accordi', passi: [
  sp('Un metodo sicuro', [
    'Primo: scrivi i nomi saltandone uno ogni volta. Da Re ottieni Re, Fa, La.',
    'Secondo: conta i semitoni. Fra Re e Fa sono 3, quindi è Re minore.',
    'Per il maggiore ne servono 4: il Fa sale e diventa <b>Fa♯</b>.'],
    { fig: pent([[triade('D4', 'm'), 'w'], [triade('D4'), 'w']]), audio: au([[triade('D4', 'm'), 3], [triade('D4'), 3]]) }),
  ta('Tocca Re maggiore, dal basso', triade('D4')),
  or('Le note di La maggiore, dalla fondamentale', triade('A3').map(M.nome), { extra: ['Do', 'Re'] }),
  ta('Tocca Mi maggiore, dal basso', triade('E4')),
  sc('Quali note formano Sol minore?', [triade('G4', 'm'), triade('G4'), ['G4', 'A#4', 'D#5']].map(nomi), 'La terza di Sol è Si: per il minore si abbassa a Si♭.'),
  sp('L’accordo diminuito', [
    'Se tutte e due le terze sono minori, 3 semitoni e 3 semitoni, l’accordo è <b>diminuito</b>.',
    'Con i soli tasti bianchi ce n’è uno: Si, Re, Fa. Suona instabile.'],
    { audio: suonaTriade('B3', 'd') }),
  ta('Tocca l’accordo diminuito di Si, dal basso', triade('B3', 'd'), { da: 'A3', a: 'G4' }),
  sc('Quale di questi accordi è diminuito?', [acc1(triade('B3', 'd')), acc1(triade('B3', 'm')), acc1(triade('B3'))], 'È il più teso dei tre: contiene un tritono.'),
  ab('Abbina il tipo di accordo ai suoi semitoni', [['Maggiore', '4 e poi 3'], ['Minore', '3 e poi 4'], ['Diminuito', '3 e poi 3']]),
  sc('Che accordo formano La, Do♯, Mi?', ['La maggiore', 'La minore', 'Do♯ minore'], 'Da La a Do♯ ci sono 4 semitoni: è maggiore.')
] },

{ id: 'rivolti', titolo: 'I rivolti', passi: [
  sp('Stesse note, altro ordine', [
    'La nota più grave di un accordo si chiama <b>basso</b>.',
    'Se al basso non c’è la fondamentale, l’accordo è in <b>rivolto</b>. Le note sono le stesse, cambia chi sta sotto.'],
    { fig: pent([[['C4', 'E4', 'G4'], 'w'], [['E4', 'G4', 'C5'], 'w'], [['G4', 'C5', 'E5'], 'w']]), audio: au([[['C4', 'E4', 'G4'], 2], [['E4', 'G4', 'C5'], 2], [['G4', 'C5', 'E5'], 3]]) }),
  sp('Tre posizioni', [
    'Con la fondamentale al basso l’accordo è allo <b>stato fondamentale</b>.', 'Con la terza al basso è al <b>primo rivolto</b>, con la quinta al basso è al <b>secondo rivolto</b>.']),
  sc('Mi, Sol, Do dal basso. Che posizione è?', ['Primo rivolto', 'Stato fondamentale', 'Secondo rivolto'], 'Al basso c’è il Mi, la terza di Do maggiore.', { fig: pent([[['E4', 'G4', 'C5'], 'w']]) }),
  ta('Tocca Do maggiore al secondo rivolto: Sol, Do, Mi', ['G4', 'C5', 'E5'], { da: 'F4', a: 'F5' }),
  sc('Fa maggiore è Fa La Do. Quale nota sta al basso nel primo rivolto?', ['La', 'Fa', 'Do'], 'Nel primo rivolto al basso c’è la terza.'),
  ta('Tocca Fa maggiore al primo rivolto, dal basso', ['A4', 'C5', 'F5'], { da: 'F4', a: 'G5' }),
  sc('La, Re, Fa♯ dal basso: che accordo è?', ['Re maggiore, secondo rivolto', 'La maggiore, primo rivolto', 'Re maggiore, primo rivolto'], 'Rimesse in fila per terze sono Re, Fa♯, La: al basso c’è la quinta.', { fig: pent([[['A4', 'D5', 'F#5'], 'w']]) }),
  sc('A che cosa servono i rivolti?', ['A cambiare accordo con pochi spostamenti', 'A rendere minore un accordo', 'Ad aggiungere una nota nuova'], 'Le note vicine fra un accordo e l’altro rendono il passaggio più liscio.'),
  ta('Da Do a Fa muovendo poco: Do Mi Sol, poi Do Fa La', ['C4', 'E4', 'G4', 'C4', 'F4', 'A4']),
  sc('Do, Fa, La dal basso. Che accordo è?', ['Fa maggiore', 'Do maggiore', 'La minore'], 'Per terze: Fa, La, Do. È Fa maggiore al secondo rivolto.')
] },

{ id: 'sigle', titolo: 'Le sigle degli accordi', passi: [
  sp('Le lettere al posto delle note', [
    'Su molti spartiti gli accordi sono scritti con le lettere, all’inglese.',
    'Si parte da La: <b>A</b> La, <b>B</b> Si, <b>C</b> Do, <b>D</b> Re, <b>E</b> Mi, <b>F</b> Fa, <b>G</b> Sol.']),
  ab('Abbina lettera e nota', [['A', 'La'], ['C', 'Do'], ['E', 'Mi'], ['G', 'Sol'], ['B', 'Si']]),
  sc('Quale nota è la lettera D?', ['Re', 'Do', 'Mi', 'La'], 'C è Do, quindi D è la nota dopo: Re.'),
  sp('Maggiore e minore in sigla', [
    'La lettera da sola vuol dire maggiore: <b>C</b> è Do maggiore.',
    'Con una <b>m</b> piccola è minore: <b>Cm</b> è Do minore. All’italiana si scrive <b>Do</b> e <b>Dom</b>.']),
  ab('Abbina le due sigle dello stesso accordo', ['C', 'Am', 'Em', 'F', 'Dm'].map(k => [k, M.sigla(k)])),
  sc('Che accordo è Bm?', ['Si minore', 'Si maggiore', 'Re minore'], 'B è Si, la m piccola vuol dire minore.'),
  sc('Come scrivi Sol maggiore con le lettere?', ['G', 'Gm', 'B'], 'La lettera da sola indica il maggiore.'),
  ta('Leggi la sigla e tocca le note, dalla fondamentale: Am', triade('A3', 'm'), { da: 'A3', a: 'G4' }),
  sp('La barra', ['Una barra indica la nota al basso: <b>C/E</b> è Do maggiore con il Mi al basso.'], { fig: pent([[['E4', 'G4', 'C5'], 'w']]), audio: au([[['E4', 'G4', 'C5'], 3]]) }),
  sc('G/B vuol dire…', ['Sol maggiore con il Si al basso', 'Si maggiore con il Sol al basso', 'Sol maggiore e poi Si maggiore'], 'Prima l’accordo, dopo la barra il basso: è un primo rivolto.')
] }

] },

/* ───────────────────────── 4. CHIAVE DI BASSO ───────────────────────── */
{ id: 'chiave-basso', titolo: 'La chiave di basso', desc: 'Leggere le note gravi', livello: 'avanzato', lezioni: [

{ id: 'fa-quarta-riga', titolo: 'Il Fa sulla quarta riga', passi: [
  sp('Una chiave per le note gravi', [
    'Le note gravi in chiave di sol avrebbero troppi tagli addizionali. Per loro c’è la <b>chiave di basso</b>, o chiave di fa.',
    'I suoi due puntini stanno sopra e sotto la quarta riga: una nota lì è un <b>Fa</b>.'],
    { fig: pent(['F3'], { chiave: 'fa', nomi: true, righi: true, evid: [0] }), audio: au([['F3', 3]]) }),
  sc('In chiave di basso, su quale riga sta il Fa?', ['Sulla quarta', 'Sulla seconda', 'Sulla terza'], 'È la riga in mezzo ai due puntini.'),
  pi('F3', 'fa'),
  sp('Su e giù dal Fa', [
    'Nello spazio sopra c’è il Sol, sull’ultima riga il La.',
    'Nello spazio sotto c’è il Mi, sulla riga di mezzo il Re.'],
    { fig: pent(['D3', 'E3', 'F3', 'G3', 'A3'], { chiave: 'fa', nomi: true }), audio: fila(['D3', 'E3', 'F3', 'G3', 'A3']) }),
  le(['E3', 'F3', 'G3'], ['Mi', 'Fa', 'Sol', 'La'], 'fa'),
  pi(['E3', 'G3', 'A3'], 'fa'),
  sc('Che nota è? Guarda bene la chiave', ['Re', 'Si', 'Sol', 'Fa'], 'Sulla riga di mezzo, in chiave di sol sarebbe Si: qui è Re.', { fig: pent(['D3'], { chiave: 'fa' }) }),
  riga(['F3', 'G3', 'A3', 'F3', 'D3'], ['Mi', 'Si'], 'fa'),
  le(['D3', 'E3', 'F3', 'G3', 'A3'], undefined, 'fa')
] },

{ id: 'vicino-al-do', titolo: 'Fino al Do centrale', passi: [
  sp('Il Do centrale visto da sotto', [
    'Sopra l’ultima riga c’è il Si. Ancora sopra, con un taglio addizionale, il <b>Do centrale</b>.',
    'È lo stesso identico Do che in chiave di sol sta sotto il pentagramma.'],
    { fig: pent(['A3', 'B3', 'C4'], { chiave: 'fa', nomi: true }), audio: fila(['A3', 'B3', 'C4']) }),
  pi(['C4', 'B3'], 'fa'),
  le(['A3', 'B3', 'C4'], ['La', 'Si', 'Do', 'Sol'], 'fa'),
  sc('Il Do centrale in chiave di basso sta…', ['sopra il pentagramma, con un taglio', 'sotto il pentagramma, con un taglio', 'sulla riga di mezzo'], 'La chiave di basso finisce dove comincia quella di sol: il Do centrale fa da ponte.'),
  riga(['C4', 'B3', 'A3', 'G3'], ['Fa', 'Re'], 'fa'),
  ta('Leggi e suona', ['F3', 'A3', 'C4'], { da: 'C3', a: 'C4', fig: pent(['F3', 'A3', 'C4'], { chiave: 'fa' }) }),
  sc('Che accordo formano queste note?', ['Fa maggiore', 'La minore', 'Do maggiore'], 'Fa, La, Do dal basso: Fa maggiore.', { fig: pent([[['F3', 'A3', 'C4'], 'w']], { chiave: 'fa' }) }),
  le(['D3', 'E3', 'F3', 'G3', 'A3', 'B3', 'C4'], undefined, 'fa'),
  pi(['D3', 'F3', 'A3', 'C4'], 'fa')
] },

{ id: 'righe-spazi-basso', titolo: 'Tutta la chiave di basso', passi: [
  sp('Le note più gravi', [
    'Sulle righe, dal basso: <b>Sol, Si, Re, Fa, La</b>.',
    'Negli spazi, dal basso: <b>La, Do, Mi, Sol</b>.'],
    { fig: pent(['G2', 'B2', 'D3', 'F3', 'A3'], { chiave: 'fa', nomi: true }), audio: fila(['G2', 'B2', 'D3', 'F3', 'A3']) }),
  or('Le note sulle righe, dal basso', ['Sol', 'Si', 'Re', 'Fa', 'La'], { extra: ['Do'] }),
  le(['G2', 'B2', 'D3'], ['Sol', 'Si', 'Re', 'Fa'], 'fa'),
  or('Le note negli spazi, dal basso', ['La', 'Do', 'Mi', 'Sol'], { extra: ['Fa'] }),
  le(['A2', 'C3', 'E3', 'G3'], ['La', 'Do', 'Mi', 'Sol'], 'fa'),
  pi(['G2', 'A2', 'B2', 'C3'], 'fa'),
  ta('Leggi e suona', ['C3', 'E3', 'G3', 'C4'], { da: 'C3', a: 'C4', fig: pent(['C3', 'E3', 'G3', 'C4'], { chiave: 'fa' }) }),
  riga(['C3', 'D3', 'G2', 'C3'], ['Mi', 'Fa'], 'fa'),
  pi(['G2', 'B2', 'C3', 'E3', 'F3'], 'fa'),
  le(['G2', 'A2', 'B2', 'C3', 'D3', 'E3', 'F3', 'G3', 'A3'], undefined, 'fa')
] },

{ id: 'due-chiavi', titolo: 'Due chiavi insieme', passi: [
  sp('Il doppio pentagramma', [
    'Il pianoforte si legge su due pentagrammi uniti: in alto la chiave di sol, in basso quella di basso.',
    'Di solito la mano destra legge sopra e la sinistra legge sotto.']),
  le(['G4', 'B4', 'D5'], ['Sol', 'Si', 'Re', 'Fa']),
  le(['G2', 'B2', 'D3'], ['Sol', 'Si', 'Re', 'Fa'], 'fa'),
  sc('Una nota sulla seconda riga è Sol in chiave di sol. In chiave di basso è…', ['Si', 'Sol', 'Re'], 'In chiave di basso le righe sono Sol, Si, Re, Fa, La: la seconda è Si.'),
  sp('Attenzione allo scambio', [
    'Il trucco: in chiave di basso ogni nota si legge due gradini più su che in chiave di sol.',
    'Dove in chiave di sol leggi Mi, in chiave di basso leggi Sol. Il suono però è molto più grave.'],
    { audio: au([['E4', 2], ['G2', 2]]) }),
  sc('In chiave di sol questo posto è un La. E qui?', ['Do', 'La', 'Fa', 'Mi'], 'Due gradini sopra il La: Si, Do. Secondo spazio, chiave di basso: Do.', { fig: pent(['C3'], { chiave: 'fa' }) }),
  pi(['F4', 'A4', 'C5']),
  pi(['A2', 'C3', 'E3'], 'fa'),
  sc('Quale strumento legge di solito in chiave di basso?', ['Il violoncello', 'Il violino', 'Il flauto'], 'Il violoncello suona nel registro grave; violino e flauto usano la chiave di sol.'),
  ta('Leggi e suona il basso', ['C3', 'G3', 'A3', 'F3'], { da: 'C3', a: 'C4', fig: pent(['C3', 'G3', 'A3', 'F3'], { chiave: 'fa' }) }),
  le(['A2', 'C3', 'E3', 'G3', 'B3', 'C4'], undefined, 'fa')
] }

] },

/* ───────────────────────── 5. TONALITÀ ───────────────────────── */
{ id: 'tonalita', titolo: 'La tonalità', desc: 'Armature, circolo delle quinte e scala minore', livello: 'avanzato', lezioni: [

{ id: 'tonica', titolo: 'La tonica', passi: [
  sp('La casa della musica', [
    'Un brano in Do maggiore usa le note della scala di Do maggiore e torna a riposare sul Do.',
    'Il Do è la <b>tonica</b>. L’insieme, “Do maggiore”, è la <b>tonalità</b>.'],
    { audio: au([['C4', 1], ['E4', 1], ['G4', 1], ['F4', 1], ['E4', 1], ['D4', 1], ['C4', 2]], 110) }),
  sc('Qual è la tonica di Sol maggiore?', ['Sol', 'Fa♯', 'Re', 'Do'], 'La tonica è la nota che dà il nome alla tonalità.'),
  sc('Quale melodia si ferma sulla tonica?', [['C4', 'D4', 'E4', 'D4', 'C4'], ['C4', 'D4', 'E4', 'F4', 'D4'], ['C4', 'E4', 'F4', 'A4', 'B4']].map(n => ({ audio: au(n.map((x, i) => [x, i === 4 ? 2 : 1]), 110) })), 'È quella che suona conclusa.'),
  sc('Quale nota non appartiene a Sol maggiore?', ['Fa', 'Si', 'Mi', 'Re'], 'In Sol maggiore il Fa è sempre Fa♯.'),
  sc('Un brano usa Si♭ e finisce sul Fa. Che tonalità è probabile?', ['Fa maggiore', 'Do maggiore', 'Sol maggiore'], 'Fa maggiore ha un solo bemolle, il Si♭, e il Fa come tonica.'),
  or('Le note di Sol maggiore, partendo dalla tonica', scala('G4').slice(0, 7).map(M.nome), { extra: ['Fa'] }),
  sp('Cambiare tonalità', [
    'La stessa melodia può partire da un’altra nota: le distanze restano uguali, cambia l’altezza.',
    'Si chiama <b>trasporto</b>. Serve, per esempio, a cantare più comodi.'],
    { audio: au([...['C4', 'D4', 'E4', 'C4'].map(n => [n, 1]), [null, 1], ...['G4', 'A4', 'B4', 'G4'].map(n => [n, 1])], 120) }),
  ta('Do Re Mi Do trasportato in Fa: tocca Fa Sol La Fa', ['F4', 'G4', 'A4', 'F4']),
  sc('Trasporta Do Mi Sol in Sol maggiore. Quali note escono?', ['Sol Si Re', 'Sol La Si', 'Sol Do Mi'], 'Fondamentale, terza e quinta, ma partendo da Sol.')
] },

{ id: 'armature-diesis', titolo: 'Armature con i diesis', passi: [
  sp('I diesis all’inizio', [
    'In Sol maggiore ogni Fa è diesis. Invece di scriverlo sempre, lo si mette una volta sola accanto alla chiave.',
    'È l’<b>armatura di chiave</b>: vale per tutto il brano e in tutte le ottave.'],
    { fig: arm(1) }),
  sc('Con questa armatura, un Fa senza altri segni si suona…', ['Fa♯', 'Fa naturale', 'Fa♭'], 'Il diesis in chiave vale per ogni Fa.', { fig: pent(['F4'], { tono: 1 }) }),
  sp('Sempre nello stesso ordine', [
    'I diesis entrano in chiave in quest’ordine: <b>Fa, Do, Sol, Re, La, Mi, Si</b>.',
    'Per trovare la tonalità maggiore guarda l’ultimo diesis e sali di un semitono.'],
    { fig: arm(4) }),
  or('L’ordine dei diesis in chiave', ['Fa', 'Do', 'Sol', 'Re', 'La', 'Mi', 'Si']),
  qArm(2, [1, 3]),
  qArm(1, [0, 2]),
  qArm(3, [2, 4]),
  or('Scrivi i diesis di La maggiore, nell’ordine in cui stanno in chiave', DIE.slice(0, 3), { extra: ['Re♯', 'La♯'] }),
  qArm(4, [3, 5]),
  ta('Leggi, ricordando l’armatura, e suona', ['D4', 'F#4', 'G4', 'A4'], { fig: pent(['D4', 'F#4', 'G4', 'A4'].map(n => n.replace('#', '')), { tono: 2 }) })
] },

{ id: 'armature-bemolli', titolo: 'Armature con i bemolli', passi: [
  sp('L’ordine al contrario', [
    'I bemolli entrano nell’ordine opposto a quello dei diesis: <b>Si, Mi, La, Re, Sol, Do, Fa</b>.',
    'Per la tonalità maggiore guarda il <b>penultimo</b> bemolle: è lui la tonica.'],
    { fig: arm(-3) }),
  or('L’ordine dei bemolli in chiave', ['Si', 'Mi', 'La', 'Re', 'Sol', 'Do', 'Fa']),
  qArm(-2, [-1, -3]),
  sp('L’eccezione', ['Con un bemolle solo il penultimo non c’è. Va ricordato: un bemolle, <b>Fa maggiore</b>.', 'Nessun segno in chiave: Do maggiore.'], { fig: arm(-1) }),
  qArm(-1, [1, -2]),
  qArm(-3, [-2, -4]),
  sc('Quali bemolli ci sono in Si♭ maggiore?', ['Si♭ e Mi♭', 'Solo Si♭', 'Mi♭ e La♭'], 'Due bemolli, i primi due dell’ordine.'),
  ab('Abbina la tonalità ai segni in chiave', [['Do maggiore', 'Nessuno'], ['Fa maggiore', 'Un bemolle'], ['Sol maggiore', 'Un diesis'], ['Re maggiore', 'Due diesis'], ['Mi♭ maggiore', 'Tre bemolli']]),
  qArm(-4, [-3, 4]),
  ta('Leggi, ricordando l’armatura, e suona', ['F4', 'A4', 'Bb4', 'C5'], { da: 'F4', a: 'E5', fig: pent(['F4', 'A4', 'B4', 'C5'], { tono: -1 }) })
] },

{ id: 'circolo-quinte', titolo: 'Il circolo delle quinte', passi: [
  sp('Una quinta, un diesis', [
    'Da Do sali di una quinta giusta e trovi Sol, con un diesis. Un’altra quinta e trovi Re, con due diesis.',
    'Messe in cerchio, le tonalità formano il <b>circolo delle quinte</b>.'],
    { audio: au([[triade('C4'), 2], [triade('G4'), 2], [triade('D4'), 2], [triade('A4'), 3]], 90) }),
  or('Partendo da Do, sali di quinta in quinta', [0, 1, 2, 3, 4, 5].map(nTon)),
  sc('Quale tonalità maggiore ha un diesis in più di Re maggiore?', ['La maggiore', 'Sol maggiore', 'Mi maggiore'], 'Una quinta sopra il Re c’è il La: tre diesis.'),
  sp('Dall’altra parte', [
    'Se da Do scendi di una quinta arrivi a Fa: un bemolle. Ancora una quinta sotto c’è Si♭: due bemolli.',
    'Nel circolo, girando da una parte aggiungi diesis, girando dall’altra aggiungi bemolli.']),
  or('Partendo da Do, scendi di quinta in quinta', [0, -1, -2, -3, -4].map(nTon)),
  sc('Quali sono le tonalità vicine a Do maggiore nel circolo?', ['Sol e Fa', 'Re e Si', 'Mi e La'], 'Stanno una quinta sopra e una quinta sotto: cambia una nota sola.'),
  sc('Quante note diverse ci sono fra le scale di Do e di Sol maggiore?', ['Una', 'Due', 'Nessuna'], 'Cambia solo il Fa, che diventa Fa♯.'),
  ab('Abbina la tonalità al numero di diesis', [1, 2, 3, 4, 5].map(k => [`${nTon(k)} maggiore`, `${k} diesis`])),
  sc('Perché le tonalità vicine nel circolo stanno bene insieme?', ['Hanno quasi tutte le note in comune', 'Hanno la stessa tonica', 'Hanno lo stesso numero di diesis'], 'Fra due vicine cambia una nota sola: il passaggio è naturale.')
] },

{ id: 'scala-minore', titolo: 'La scala minore', passi: [
  sp('Stesse note, altra casa', [
    'Suona i tasti bianchi da La a La: è la scala di <b>La minore naturale</b>.',
    'Usa le stesse note di Do maggiore, ma la casa è il La. Do maggiore e La minore si dicono <b>relative</b>.'],
    { fig: { k: 'gradi', note: scala('A3', MIN), salti: true }, audio: fila(scala('A3', MIN), 120) }),
  ta('Suona la scala di La minore', scala('A3', MIN), { da: 'A3', a: 'A4' }),
  or('La ricetta della scala minore naturale', ['Tono', 'Semitono', 'Tono', 'Tono', 'Semitono', 'Tono', 'Tono']),
  sc('Quale di queste è una scala minore?', [scala('C4', MIN), scala('C4'), scala('G4')].map(n => ({ audio: fila(n, 150) })), 'La terza nota è più bassa: tutto prende un colore più scuro.'),
  sp('Trovare la relativa', [
    'La relativa minore sta una terza minore sotto: 3 semitoni sotto la tonica maggiore.',
    'Da Do maggiore si scende a La minore, da Sol maggiore a Mi minore. L’armatura è la stessa.']),
  sc('Qual è la relativa minore di Sol maggiore?', ['Mi minore', 'La minore', 'Si minore', 'Re minore'], 'Tre semitoni sotto il Sol c’è il Mi: tutte e due hanno Fa♯ in chiave.'),
  sc('Quale armatura ha Re minore?', ['Un bemolle', 'Due diesis', 'Nessun segno', 'Un diesis'], 'È la relativa di Fa maggiore, che ha il Si♭.'),
  sp('La minore armonica', [
    'Spesso nel minore la settima nota si alza di un semitono, per tirare di più verso la tonica. È la <b>minore armonica</b>.',
    'In La minore il Sol diventa Sol♯. Senti il salto prima della fine.'],
    { audio: fila([...scala('A3', MIN).slice(0, 6), 'G#4', 'A4'], 120) }),
  ta('Suona la fine di La minore armonica: Mi Fa Sol♯ La', ['E4', 'F4', 'G#4', 'A4'], { da: 'C4', a: 'B4' }),
  sc('Nella minore armonica di Mi, quale nota si alza?', ['Il Re diventa Re♯', 'Il Sol diventa Sol♯', 'Il Do diventa Do♯'], 'La settima di Mi minore è il Re: un semitono più su spinge verso il Mi.')
] }

] },

/* ───────────────────────── 6. RITMO AVANZATO ───────────────────────── */
{ id: 'ritmo-avanzato', titolo: 'Ritmo avanzato', desc: 'Semicrome, terzine, sincopi e sei ottavi', livello: 'avanzato', lezioni: [

{ id: 'semicrome', titolo: 'Le semicrome', passi: [
  sp('Quattro in un battito', [
    'La <b>semicroma</b> dura un quarto di battito. Ha due codine, o due barre quando è in gruppo.',
    'In un battito ce ne stanno quattro. Dille “ta-ca-ta-ca”.'],
    { fig: figRit(['q', 's', 's', 's', 's', 'q', 'q']), audio: rit(['q', 's', 's', 's', 's', 'q', 'q']) }),
  sc('Quanto dura questa figura?', ['Un quarto di battito', 'Mezzo battito', 'Un battito'], 'Due codine: è una semicroma, metà di una croma.', seg('s')),
  ri(['q', 's', 's', 's', 's', 'q', 'q'], 'Ta, ta-ca-ta-ca, ta, ta'),
  sc('Quante semicrome durano quanto una minima?', ['Otto', 'Quattro', 'Sei'], 'Due battiti, quattro semicrome per battito.'),
  sp('Mescolarle con le crome', [
    'Una croma e due semicrome riempiono un battito: “ta, ta-ca”.',
    'La croma occupa la prima metà, le semicrome la seconda.'],
    { fig: figRit(['e', 's', 's', 'q', 'e', 's', 's', 'q'], { conta: true }), audio: rit(['e', 's', 's', 'q', 'e', 's', 's', 'q']) }),
  ri(['e', 's', 's', 'q', 'e', 's', 's', 'q'], 'Ta ta-ca ta, due volte'),
  qualeRitmo(['s', 's', 'e', 'q', 'h'], [['e', 's', 's', 'q', 'h'], ['s', 's', 's', 's', 'q', 'h']], 'Le due note più rapide sono le prime.'),
  sp('Croma puntata e semicroma', [
    'La <b>croma puntata</b> dura tre quarti di battito. La semicroma che segue completa il battito.',
    'Suona zoppicante, come una marcia o un galoppo.'],
    { fig: figRit(['e.', 's', 'q', 'e.', 's', 'q'], { conta: true }), audio: rit(['e.', 's', 'q', 'e.', 's', 'q']) }),
  ri(['e.', 's', 'q', 'e.', 's', 'q'], 'Lunga, corta, ta'),
  or('Dalla più corta alla più lunga', ['Semicroma', 'Croma', 'Croma puntata', 'Semiminima', 'Semiminima puntata', 'Minima'])
] },

{ id: 'terzine', titolo: 'Le terzine', passi: [
  sp('Tre al posto di due', [
    'La <b>terzina</b> divide il battito in tre parti uguali. Si scrive con un piccolo 3.',
    'Tre crome in terzina durano un battito, come due crome normali. Dille “ter-zi-na”.'],
    { fig: figRit(['q', 't', 't', 't', 'q', 'q']), audio: rit(['q', 't', 't', 't', 'q', 'q'], 65) }),
  sc('Quanto dura in tutto una terzina di crome?', ['Un battito', 'Un battito e mezzo', 'Tre battiti'], 'Tre note, ma strette nel tempo di una semiminima.'),
  ri(['t', 't', 't', 'q', 't', 't', 't', 'q'], 'Ter-zi-na ta, due volte', { bpm: 65 }),
  sc('In quale suono il primo battito è diviso in tre?', [['t', 't', 't', 'q', 'h'], ['e', 'e', 'q', 'h'], ['s', 's', 's', 's', 'q', 'h']].map(f => ({ audio: rit(f, 60) })), 'Conta i colpi prima del secondo clic: sono tre.'),
  ri(['e', 'e', 't', 't', 't', 'q', 'q'], 'Prima due, poi tre: il battito non cambia'),
  sc('Che cosa indica il 3 sopra le note?', ['Tre note nel tempo di due', 'Tre battiti per battuta', 'Di suonare tre volte'], 'È il segno della terzina.', { fig: figRit(['t', 't', 't', 'q', 'h']) }),
  qualeRitmo(['q', 't', 't', 't', 'e', 'e', 'q'], [['q', 'e', 'e', 't', 't', 't', 'q'], ['q', 's', 's', 's', 's', 'e', 'e', 'q']], 'La terzina è sul secondo battito, le due crome sul terzo.'),
  ab('Quante note ci stanno in un battito?', [['Semiminima', 'Una'], ['Crome', 'Due'], ['Terzina di crome', 'Tre'], ['Semicrome', 'Quattro']]),
  ri(['q', 't', 't', 't', 'h'], 'Solo a orecchio: ascolta e ripeti', { nascosto: true, bpm: 65 })
] },

{ id: 'sincope', titolo: 'Sincope e contrattempo', passi: [
  sp('Fuori dall’accento', [
    'In 4/4 l’uno e il tre sono battiti <b>forti</b>, il due e il quattro sono <b>deboli</b>.',
    'Nella <b>sincope</b> una nota comincia sul debole e resta sopra il forte. L’accento si sposta e la musica spinge in avanti.'],
    { fig: figRit(['q', 'h', 'q'], { conta: true }), audio: rit(['q', 'h', 'q'], 80) }),
  sc('Dove comincia la nota lunga?', ['Sul due', 'Sull’uno', 'Sul tre'], 'Comincia sul due, che è debole, e copre il tre, che è forte.', { fig: figRit(['q', 'h', 'q']) }),
  ri(['q', 'h', 'q'], 'Sul tre non battere: conta e basta', { bpm: 75 }),
  sp('Sincope stretta', [
    'Succede anche dentro il battito: croma, semiminima, croma.',
    'La semiminima comincia sulla “e” dell’uno e scavalca il due.'],
    { fig: figRit(['e', 'q', 'e', 'h'], { conta: true }), audio: rit(['e', 'q', 'e', 'h']) }),
  ri(['e', 'q', 'e', 'h'], 'Ta, taaa, ta: poi lunga'),
  qualeRitmo(['e', 'q', 'e', 'q', 'q'], [['q', 'e', 'e', 'q', 'q'], ['e', 'e', 'q', 'q', 'q']], 'Il secondo suono arriva subito dopo il primo clic e si allunga sul secondo.'),
  sc('In quale suono c’è una sincope?', [['q', 'h', 'q'], ['h', 'q', 'q'], ['q', 'q', 'h']].map(f => ({ audio: rit(f, 80) })), 'La nota lunga parte sul due e passa sopra il tre.'),
  sp('Il contrattempo', [
    'Nel <b>contrattempo</b> sul battito c’è silenzio, e si suona solo sulla “e”.'],
    { fig: figRit(['q', 're', 'e', 'q', 're', 'e'], { conta: true }), audio: rit(['q', 're', 'e', 'q', 're', 'e']) }),
  ri(['q', 're', 'e', 'q', 're', 'e'], 'Ta, silenzio-ta, due volte'),
  sc('Che differenza c’è fra sincope e contrattempo?', ['Nel contrattempo sul battito c’è silenzio', 'La sincope è sempre più veloce', 'Il contrattempo esiste solo in 3/4'], 'Nella sincope la nota continua sopra il battito, nel contrattempo lì c’è una pausa.')
] },

{ id: 'sei-ottavi', titolo: 'Sei ottavi', passi: [
  sp('Un tempo che dondola', [
    'In <b>6/8</b> ogni battuta ha sei crome: l’8 sotto indica la croma.',
    'Si sentono in due gruppi da tre: UNO due tre, QUATTRO cinque sei.'],
    { fig: figRit(Array(6).fill('e'), { tempo: '6/8', conta: true }), audio: au(Array.from({ length: 12 }, (_, i) => ['x', .5, i % 3 ? .3 : 1]), 75) }),
  sc('In 6/8, su quali crome cadono gli accenti?', ['Sull’uno e sul quattro', 'Sull’uno, sul tre e sul cinque', 'Solo sul due'], 'Due gruppi da tre: l’accento è sulla prima di ogni gruppo.'),
  ri(Array(12).fill('e'), 'Due battute di sei crome', { tempo: '6/8', bpm: 70 }),
  sc('Quale figura vale tre crome?', ['La semiminima puntata', 'La minima', 'La semiminima'], 'Una semiminima vale due crome, il punto ne aggiunge una.'),
  sc('Dodici colpi veloci. In quale suono sono raggruppati a tre a tre?', [3, 2, 4].map(n => ({ audio: au(Array.from({ length: 12 }, (_, i) => ['x', .5, i % n ? .3 : 1]), 75) })), 'Tra un colpo forte e il successivo ci sono due colpi deboli.'),
  ri(['q.', 'e', 'e', 'e', 'q.', 'q.'], 'Le note lunghe riempiono un gruppo da tre', { tempo: '6/8', bpm: 70 }),
  sp('Lunga e corta', [
    'Semiminima e croma, due volte: è il ritmo di tante ninne nanne e della tarantella.',
    'Lunga-corta, lunga-corta. Lenta culla, veloce fa ballare.'],
    { fig: figRit(['q', 'e', 'q', 'e'], { tempo: '6/8', conta: true }), audio: rit(['q', 'e', 'q', 'e'], 75, '6/8') }),
  ri(['q', 'e', 'q', 'e'], 'Lunga corta, lunga corta', { tempo: '6/8', bpm: 70 }),
  sc('Quali figure riempiono una battuta di 6/8?', ['Due semiminime puntate', 'Due semiminime', 'Due minime'], 'Tre crome più tre crome fanno sei.'),
  sc('3/4 e 6/8 contengono tutti e due sei crome. Che cosa cambia?', ['I gruppi: tre da due o due da tre', 'La durata della croma', 'Niente, sono la stessa cosa'], 'In 3/4 senti tre battiti, in 6/8 due movimenti che dondolano.'),
  ri(['q', 'e', 'e', 'e', 'e', 'q.', 'q.'], 'Per finire: due battute miste', { tempo: '6/8', bpm: 70 })
] }

] },

/* ───────────────────────── 7. ARMONIA ───────────────────────── */
{ id: 'armonia', titolo: 'Armonia', desc: 'Come si muovono gli accordi e dove vogliono andare', livello: 'avanzato', lezioni: [

{ id: 'gradi', titolo: 'I gradi della scala', passi: [
  sp('Un numero per ogni nota', [
    'Le note della scala si chiamano <b>gradi</b> e si scrivono con i numeri romani: I, II, III, IV, V, VI, VII.',
    'In Do maggiore il I è Do, il IV è Fa, il V è Sol.'],
    { fig: { k: 'gradi', note: scala('C4'), salti: false }, audio: fila(scala('C4'), 130) }),
  sc('In Do maggiore, quale nota è il VI grado?', ['La', 'Sol', 'Si', 'Fa'], 'Do, Re, Mi, Fa, Sol, La: la sesta è La.'),
  sc('In Sol maggiore, quale nota è il V grado?', ['Re', 'Do', 'Mi', 'Sol'], 'Sol, La, Si, Do, Re: la quinta è Re.'),
  sp('Un accordo su ogni grado', [
    'Su ogni nota della scala puoi costruire una triade, usando solo note della scala.',
    'In una tonalità maggiore I, IV e V sono <b>maggiori</b>, II, III e VI sono <b>minori</b>. Il VII è <b>diminuito</b>.'],
    { audio: au([['C4', 'M'], ['D4', 'm'], ['E4', 'm'], ['F4', 'M'], ['G4', 'M'], ['A4', 'm'], ['B4', 'd'], ['C5', 'M']].map(([n, t]) => [triade(n, t), 1.5]), 100) }),
  sc('In Do maggiore, che accordo c’è sul II grado?', ['Re minore', 'Re maggiore', 'Mi minore'], 'Re, Fa, La: solo tasti bianchi, e la terza è minore.'),
  sc('Quali gradi hanno l’accordo maggiore?', ['I, IV e V', 'II, III e VI', 'I, III e V'], 'Sono i tre pilastri della tonalità.'),
  ab('In Do maggiore, abbina il grado all’accordo', [['I', 'Do maggiore'], ['II', 'Re minore'], ['IV', 'Fa maggiore'], ['V', 'Sol maggiore'], ['VI', 'La minore']]),
  sc('Qual è l’accordo sul VI grado di Sol maggiore?', ['Mi minore', 'Mi maggiore', 'Re maggiore'], 'La sesta nota di Sol maggiore è il Mi, e il VI è minore.'),
  or('Gli accordi di Do maggiore, dal I al VI', ['Do magg.', 'Re min.', 'Mi min.', 'Fa magg.', 'Sol magg.', 'La min.'])
] },

{ id: 'uno-quattro-cinque', titolo: 'I, IV e V', passi: [
  sp('Tre ruoli', [
    'Il I è la <b>tonica</b>: casa, riposo. Il V è la <b>dominante</b>: tensione, vuole tornare a casa.',
    'Il IV è la <b>sottodominante</b>: si allontana da casa, ma con calma.',
    'Ascolta I, IV, V, I in Do maggiore.'],
    { audio: giro(['C', 'F', 'G', 'C']) }),
  sc('Quale accordo dà più tensione?', ['Il V', 'Il I', 'Il IV'], 'La dominante contiene la settima nota della scala, a un semitono dalla tonica.'),
  sc('In Do maggiore, quali sono I, IV e V?', ['Do, Fa, Sol', 'Do, Mi, Sol', 'Do, Re, La'], 'Sono gli accordi sulla prima, quarta e quinta nota.'),
  sc('Quale successione finisce a casa?', [['C', 'F', 'G', 'C'], ['C', 'F', 'C', 'G'], ['C', 'Am', 'G', 'F']].map(a => ({ audio: giro(a) })), 'L’ultimo accordo è il I: senti che tutto si posa.'),
  ta('Tocca le note del V di Do maggiore, dal basso', triade('G3'), { da: 'F3', a: 'E4' }),
  sc('In Sol maggiore, quali sono I, IV e V?', ['Sol, Do, Re', 'Sol, Si, Re', 'Sol, Do, Fa'], 'Conta da Sol: il quarto è Do, il quinto è Re.'),
  sc('In Re maggiore, qual è il V?', ['La maggiore', 'Sol maggiore', 'La minore'], 'La quinta nota di Re è il La, e il V del maggiore è maggiore.'),
  ab('Abbina il ruolo al suo effetto', [['Tonica', 'Riposo, casa'], ['Sottodominante', 'Ci si allontana'], ['Dominante', 'Tensione, voglia di tornare']]),
  sc('Una melodia ha la nota Fa, in Do maggiore. Quale accordo la contiene?', ['Il IV', 'Il I', 'Il VI'], 'Il IV è Fa, La, Do. Per accompagnare si cerca un accordo che contenga la nota.'),
  or('Ascolta e scrivi gli accordi nell’ordine', ['I', 'IV', 'V', 'I'], { audio: giro(['C', 'F', 'G', 'C'], 70) })
] },

{ id: 'settima-dominante', titolo: 'La settima di dominante', passi: [
  sp('Una quarta nota', [
    'Aggiungi al V un’altra terza: Sol, Si, Re, <b>Fa</b>. È l’accordo di <b>settima di dominante</b>, in sigla Sol7.',
    'Fra Si e Fa c’è un tritono: per questo tira così forte verso il Do.'],
    { fig: tast(triade('G4', '7'), { a: 'G5' }), audio: giro(['G7', 'C']) }),
  sc('Quali note formano Sol7?', ['Sol Si Re Fa', 'Sol Si Re Fa♯', 'Sol Si♭ Re Fa'], 'Triade maggiore più una settima minore: da Sol a Fa ci sono 10 semitoni.'),
  ta('Tocca Sol7, dalla fondamentale', triade('G3', '7'), { da: 'F3', a: 'G4' }),
  sp('Come si scioglie', [
    'Il Si sale di un semitono al Do. Il Fa scende di un semitono al Mi.',
    'Questo scioglimento si chiama <b>risoluzione</b>.'],
    { audio: au([[['F4', 'B4'], 3], [['E4', 'C5'], 4]]) }),
  ta('Prova la risoluzione: tocca Si e Do, poi Fa e Mi', ['B4', 'C5', 'F4', 'E4'], { da: 'E4', a: 'C5' }),
  sc('Quale dei due è un accordo di settima?', [{ audio: au([[triade('G3', '7'), 3]]) }, { audio: au([[triade('G3'), 3]]) }], 'Ha una nota in più e suona sospeso, in attesa.'),
  sc('Qual è la settima di dominante in Sol maggiore?', ['Re7', 'Sol7', 'La7'], 'Il V di Sol è Re: Re, Fa♯, La, Do.'),
  or('Le note di Re7, dalla fondamentale', triade('D4', '7').map(M.nome), { extra: ['Fa', 'Do♯'] }),
  sc('Dove vuole andare La7?', ['A Re', 'A Mi', 'A Sol'], 'La è il V di Re: la dominante risolve una quinta sotto.')
] },

{ id: 'cadenze', titolo: 'Le cadenze', passi: [
  sp('La punteggiatura della musica', [
    'Una <b>cadenza</b> è il modo in cui gli accordi chiudono una frase.',
    'V–I è la <b>cadenza perfetta</b>: un punto fermo.',
    'Ascoltala: Fa, Sol7, Do.'],
    { audio: giro(['F', 'G7', 'C']) }),
  sp('La virgola', ['Se la frase si ferma sul V, è una <b>cadenza sospesa</b>: una virgola, ti aspetti il seguito.'], { audio: giro(['C', 'F', 'G']) }),
  sc('Questa frase si chiude o resta aperta?', ['Resta aperta: cadenza sospesa', 'Si chiude: cadenza perfetta'], 'L’ultimo accordo è il V, non il I.', { audio: giro(['C', 'Dm', 'G']) }),
  sc('Questa frase si chiude o resta aperta?', ['Si chiude: cadenza perfetta', 'Resta aperta: cadenza sospesa'], 'Gli ultimi due accordi sono V e I.', { audio: giro(['C', 'Dm', 'G7', 'C']) }),
  sp('Altre due', [
    'IV–I è la <b>cadenza plagale</b>: più morbida, è l’“amen” dei canti di chiesa.',
    'V–VI è la <b>cadenza d’inganno</b>: ti aspetti il I e arriva un’altra cosa. Le senti in quest’ordine.'],
    { audio: au([[VOCI.F, 2], [VOCI.C, 3], [null, 1], [VOCI.G7, 2], [VOCI.Am, 3]], 80) }),
  ab('Abbina la cadenza ai suoi accordi', [['Perfetta', 'V–I'], ['Plagale', 'IV–I'], ['D’inganno', 'V–VI'], ['Sospesa', 'Si ferma sul V']]),
  sc('In Do maggiore, la cadenza d’inganno va da Sol a…', ['La minore', 'Do maggiore', 'Fa maggiore'], 'Il VI grado di Do maggiore è La minore.'),
  sc('In quale suono la fine ti sorprende?', [['F', 'G7', 'Am'], ['F', 'G7', 'C']].map(a => ({ audio: giro(a) })), 'Dopo il V aspettavi il I, invece arriva il VI.'),
  sc('Fa maggiore e poi Do maggiore, in tonalità di Do. Che cadenza è?', ['Plagale', 'Perfetta', 'Sospesa'], 'Il Fa è il IV grado: IV–I.'),
  sc('In Sol maggiore, quali accordi fanno la cadenza perfetta?', ['Re e poi Sol', 'Do e poi Sol', 'Sol e poi Re'], 'Il V di Sol è Re.')
] },

{ id: 'giri-accordi', titolo: 'I giri di accordi', passi: [
  sp('Accordi che girano in tondo', [
    'Un <b>giro</b> è una serie di accordi che si ripete per tutto il brano.',
    'Il più famoso in Italia è il <b>giro di Do</b>: Do, La minore, Re minore, Sol7. In gradi: I, VI, II, V.'],
    { audio: giro(['C', 'Am', 'Dm', 'G7', 'C']) }),
  or('Gli accordi del giro di Do', ['Do', 'La minore', 'Re minore', 'Sol7'], { extra: ['Mi minore'] }),
  sc('Perché il giro di Do riparte così bene?', ['Finisce sul V, che tira verso il I', 'Finisce sul I, che è riposo', 'Tutti gli accordi sono minori'], 'Sol7 è la dominante: chiede di tornare al Do.'),
  sp('Un altro giro diffusissimo', [
    'I, V, VI, IV. In Do: Do, Sol, La minore, Fa.',
    'Cambia l’ordine degli stessi quattro gradi e ottieni tanti colori diversi.'],
    { audio: giro(['C', 'G', 'Am', 'F', 'C']) }),
  sc('Quale accordo è minore nel giro I, V, VI, IV?', ['Il VI', 'Il V', 'Il IV'], 'Nel maggiore I, IV e V sono maggiori, il VI è minore.'),
  sc('Quale suono è I, IV, V, I?', [['C', 'F', 'G', 'C'], ['C', 'Am', 'F', 'G'], ['C', 'G', 'Am', 'F']].map(a => ({ audio: giro(a) })), 'Parte da casa e ci torna alla fine.'),
  or('Trasporta I, V, VI, IV in Sol maggiore', ['Sol', 'Re', 'Mi minore', 'Do'], { extra: ['La minore'] }),
  ta('Tocca le fondamentali del giro di Do: Do La Re Sol', ['C4', 'A3', 'D4', 'G3'], { da: 'G3', a: 'E4' }),
  sc('Conosci i gradi di un giro. Che cosa puoi fare?', ['Suonarlo in qualunque tonalità', 'Sapere quanto va veloce', 'Sapere chi l’ha scritto'], 'I gradi restano gli stessi, cambiano solo le note.'),
  sc('In Fa maggiore, I, IV e V sono…', ['Fa, Si♭, Do', 'Fa, Si, Do', 'Fa, La, Do'], 'La quarta nota di Fa maggiore è Si♭.')
] }

] }

] });
}
