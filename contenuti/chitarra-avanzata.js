/* Chitarra classica, livello avanzato: tutte le note vicine, melodia e basso, barré */
{
const sp = (titolo, testo, x) => ({ t: 'spiega', titolo, testo, ...x });
const sc = (d, opz, perche, x) => ({ t: 'scelta', d, opz, perche, ...x });
const ab = (d, coppie, x) => ({ t: 'abbina', d, coppie, ...x });
const or = (d, giusto, x) => ({ t: 'ordina', d, giusto, ...x });
const ma = (d, pos, perche) => ({ t: 'manico', d, pos, tasti: 4, perche });
const pr = (titolo, testo, ok, errori, sec, x) => ({ t: 'pratica', titolo, testo, ok, errori, sec, ...x });
const su = (titolo, seq, bpm, testo, brano) => ({ t: 'suona', strum: 'chitarra', titolo, seq, bpm, testo, ...(brano ? { brano } : {}) });
const ac = (n, testo, ok, errori) => ({ t: 'accordo', n, testo, ok, errori });
const ca = (acc, bpm, battiti, giri, testo, ok, errori) => ({ t: 'cambio', acc, bpm, battiti, giri, testo, ok, errori });

/* prima posizione: nota reale -> [corda, tasto]; il numero del dito è uguale al tasto */
const POS = {
  E4: [1, 0], F4: [1, 1], 'F#4': [1, 2], G4: [1, 3], B3: [2, 0], C4: [2, 1], 'C#4': [2, 2], D4: [2, 3],
  G3: [3, 0], 'G#3': [3, 1], A3: [3, 2], D3: [4, 0], 'D#3': [4, 1], E3: [4, 2], F3: [4, 3], 'F#3': [4, 4],
  A2: [5, 0], 'A#2': [5, 1], B2: [5, 2], C3: [5, 3], E2: [6, 0], F2: [6, 1], G2: [6, 3] };
/* 'E4 F4*2 | A2+E4 ...' (* = battiti, | = battuta, + = note insieme, solo per dueVoci) */
const voci = s => s.split(/[\s|]+/).filter(Boolean).map(x => { const [n, b] = x.split('*'); return [n, +(b || 1)]; });
/* destra: 'im' = indice e medio alternati, pollice sulle corde 4, 5, 6; 'p' = sempre pollice */
const mel = (s, destra) => { let k = 0; return voci(s).map(([n, b]) => { const [c, t] = POS[n]; return [c, t, b, t, destra === 'p' || c > 3 ? 'p' : 'im'[k++ % 2]]; }); };
const son = (s, bpm = 80, x) => ({ seq: voci(s), bpm, strum: 'chitarra', ...x });
/* due voci (note insieme = '+'): bassi e melodia restano a suonare ognuno fino alla propria nota successiva.
   Ogni voce = [note, durata, volume, per quanti battiti risuona]; il volume pareggia le note sole e quelle insieme */
const dueVoci = (s, bpm) => { const v = voci(s).map(([n, b]) => [n.split('+'), b]), basso = n => Musica.midi(n) < 55, dura = (n, i) => { let t = v[i][1]; for (let j = i + 1; j < v.length && !v[j][0].some(x => basso(x) === basso(n)); j++) t += v[j][1]; return t; };
  return { seq: v.map(([n, b], i) => n.length > 1 ? [n, b, 1, n.map(x => dura(x, i))] : [n[0], b, .62, dura(n[0], i)]), bpm, strum: 'chitarra' }; };
/* arpeggi: ogni nota risuona fino alla fine del suo gruppo, o finché la stessa corda suona di nuovo.
   Quarto valore di ogni voce = per quanti battiti la nota resta a suonare (dopo nota, durata, volume) */
const risuona = (seq, gruppo) => seq.map(([n, b], i) => { const g = Math.floor(i / gruppo), r = seq.slice(i + 1, (g + 1) * gruppo), k = r.findIndex(v => v[0] === n); return [n, b, 1, (k < 0 ? r : r.slice(0, k)).reduce((a, v) => a + v[1], b)]; });
const note = k => Musica.noteAccordo(k).map(n => Musica.daMidi(n.m));
const sonAcc = (bpm, ...x) => ({ seq: x.map(([k, b]) => [note(k), b]), bpm, strum: 'chitarra' });
/* arpeggio: 'p' suona la corda del basso, i m a le corde 3 2 1 */
const arp = (k, basso, ordine = 'pima', d = 1) => [...ordine].map(x => [Musica.daMidi(Musica.noteAccordo(k).find(n => n.s === { p: basso, i: 3, m: 2, a: 1 }[x]).m), d]);
const sonArp = (bpm, ...x) => ({ seq: x.flatMap(v => { const a = arp(...v); return risuona(a, a.length); }), bpm, strum: 'chitarra' });
/* pennata giù, giù-su su La minore; tornando su suonano solo le corde 1, 2 e 3 */
const GIUSU = [[note('Am'), 1], [note('Am'), .5], [['E4', 'C4', 'A3'], .5]];
const diag = n => ({ fig: { k: 'accordo', n } });
const punti = p => ({ fig: { k: 'manico', punti: p, tasti: 4 } });
const tabMuta = s => ({ fig: { k: 'tab', destra: true, seq: s.map(v => [v[0], v[1], v[2], v[1], ' ']) } });
const pent = (n, x) => ({ fig: { k: 'pentagramma', chiave: 'sol', note: n, ...x } });

const CIGNI = 'E4*2 A3*.5 B3*.5 C4*.5 D4*.5 | E4*1.5 C4*.5 E4*1.5 C4*.5 | E4*1.5 A3*.5 C4*.5 A3*.5 F3*.5 C4*.5 | A3*4';
const CANONE = 'C3*2 G2*2 | A2*2 E2*2 | F2*2 C3*2 | F2*2 G2*2 | C3*4';
const TEMPUS1 = 'G3 G3 G3 A3 | G3 G3 D3*2 | E3 D3 E3 F#3 | G3*2 G3*2';
const TEMPUS2 = 'D4 C4 B3 A3 | B3 A3 G3*2 | E3 D3 E3 F#3 | G3*2 G3*2 | D3 D3 E3 F#3 | G3 G3 A3*2 | D4 C4 B3 A3 | G3*2 C4*2 | G3*4';
const GRIEG = 'A2*.5 B2*.5 C3*.5 D3*.5 E3*.5 C3*.5 E3 | D#3*.5 B2*.5 D#3 D3*.5 A#2*.5 D3 | A2*.5 B2*.5 C3*.5 D3*.5 E3*.5 C3*.5 E3*.5 A3*.5 | G3*.5 E3*.5 C3*.5 E3*.5 G3*2';
const INNO1 = 'C#4 C#4 D4 E4 | E4 D4 C#4 B3 | A3 A3 B3 C#4 | C#4*1.5 B3*.5 B3*2';
const INNO2 = 'C#4 C#4 D4 E4 | E4 D4 C#4 B3 | A3 A3 B3 C#4 | B3*1.5 A3*.5 A3*2';
const INNO1B = 'A2+C#4 C#4 D4 E4 | E2+E4 D4 C#4 B3 | A2+A3 A3 B3 C#4 | E2+C#4*1.5 B3*.5 B3*2';
const INNO2B = 'A2+C#4 C#4 D4 E4 | E2+E4 D4 C#4 B3 | A2+A3 A3 B3 C#4 | E2+B3*1.5 A3*.5 A2+A3*2';
const BEET = 'Ludwig van Beethoven, tema dalla Nona sinfonia (1824), trasportato in La';
const TEMP = '“Tempus adest floridum”, dalla raccolta Piae Cantiones (1582)';

Corsi.aggiungi({ id: 'chitarra', unita: [

/* ───────────────────────── 8. LE NOTE IN PRIMA POSIZIONE ───────────────────────── */
{ id: 'prima-posizione', titolo: 'Tutte le note vicine', desc: 'Le corde grosse, i diesis e il pentagramma', livello: 'avanzato', lezioni: [

{ id: 'corde-quattro-cinque', titolo: 'Le note sulle corde 4 e 5', passi: [
  sp('La prima posizione', [
    'Quando il dito 1 sta al tasto 1, il 2 al tasto 2, il 3 al tasto 3 e il 4 al tasto 4, la mano è in <b>prima posizione</b>.',
    'Completiamo le note sulle corde grosse. Corda 4: <b>Re</b> a vuoto, <b>Mi</b> al tasto 2, <b>Fa</b> al tasto 3.'],
    { ...punti([[4, 0, 0], [4, 2, 2], [4, 3, 3]]), audio: son('D3 E3 F3*2', 70) }),
  ma('Tocca Re, Mi, Fa sulla corda 4, in ordine', [[4, 0], [4, 2], [4, 3]], 'A vuoto, tasto 2, tasto 3.'),
  su('Re, Mi, Fa con il pollice', mel('D3 E3 F3 E3 | D3 E3 F3*2 | F3 E3 D3 E3 | D3*4', 'p'), 60, 'Tocco libero: il pollice gira largo e lascia suonare la corda.', 'Esercizio originale'),
  sp('La corda 5', [
    'Sulla corda 5 i tasti sono gli stessi: a vuoto, 2 e 3.',
    'Le note sono <b>La</b>, <b>Si</b>, <b>Do</b>.'],
    { ...punti([[5, 0, 0], [5, 2, 2], [5, 3, 3]]), audio: son('A2 B2 C3*2', 70) }),
  ma('Tocca La, Si, Do sulla corda 5, in ordine', [[5, 0], [5, 2], [5, 3]], 'A vuoto, tasto 2, tasto 3, come sulla corda 4.'),
  ab('Dove si trovano queste note gravi?', [['Mi', 'corda 4, tasto 2'], ['Fa', 'corda 4, tasto 3'], ['Si', 'corda 5, tasto 2'], ['Do', 'corda 5, tasto 3']]),
  su('Dal La al La', mel('A2 B2 C3 D3 | E3 F3 G3 A3 | A3 G3 F3 E3 | D3 C3 B2 A2', 'p'), 66, 'Note in fila, una dopo l’altra, si chiamano <b>scala</b>. Suona tutto con il pollice.'),
  sc('Quali note leggi in questa tablatura?', ['La, Si, Do, Re', 'Mi, Fa, Sol, La', 'Re, Mi, Fa, Sol'],
    'Le prime tre sono sulla corda 5; l’ultima è la corda 4 a vuoto, il Re.', tabMuta([[5, 0, 1], [5, 2, 1], [5, 3, 1], [4, 0, 1]])),
  su('Il lago dei cigni', mel(CIGNI, 'im'), 66, 'Alterna i e m. Verso la fine spunta un Fa sulla corda 4: è del pollice.', 'Pëtr Il’ič Čajkovskij, tema dal balletto (prima: Mosca, 1877), finale semplificato')
] },

{ id: 'corda-sei', titolo: 'La corda 6 e la linea di basso', passi: [
  sp('Come la corda 1', [
    'La corda 6 ha le stesse note della corda 1, ma molto più gravi.',
    'A vuoto <b>Mi</b>, tasto 1 <b>Fa</b>, tasto 3 <b>Sol</b>. Anche le dita sono le stesse.'],
    { ...punti([[6, 0, 0], [6, 1, 1], [6, 3, 3]]), audio: son('E2 F2 G2*2', 70) }),
  ma('Tocca Mi, Fa, Sol sulla corda 6, in ordine', [[6, 0], [6, 1], [6, 3]], 'A vuoto, tasto 1, tasto 3: come sulla corda 1.'),
  su('Sulla corda 6', mel('E2 F2 G2 F2 | E2 G2 F2*2 | G2 F2 E2 G2 | E2*4', 'p'), 60, 'Premi con la punta: la corda è grossa, ma non serve forza.', 'Esercizio originale'),
  sc('Quale altra corda ha le stesse note della corda 6, negli stessi tasti?', ['La corda 1', 'La corda 5', 'La corda 3'],
    'Tutte e due a vuoto danno un Mi, quindi anche gli altri tasti coincidono.'),
  sp('Battuta e linea di basso', [
    'In tablatura una linea verticale chiude la <b>battuta</b>: un gruppo di battiti, qui quattro.',
    'La <b>linea di basso</b> è la melodia delle note gravi. Nel Canone di Pachelbel sono sempre le stesse otto note, da capo.'],
    { audio: son(CANONE, 110) }),
  su('Il basso del Canone', mel(CANONE, 'p'), 72, 'Ogni nota dura due battiti, l’ultima quattro.', 'Johann Pachelbel (1653-1706), Canone in Re, qui in Do'),
  or('Leggi la tablatura e metti in ordine le note', ['Do', 'Sol', 'La', 'Mi'],
    { extra: ['Fa'], perche: 'Corda 5 al tasto 3, corda 6 al tasto 3, corda 5 a vuoto, corda 6 a vuoto.', ...tabMuta([[5, 3, 2], [6, 3, 2], [5, 0, 2], [6, 0, 2]]) }),
  ma('Tocca tre Sol: sulla corda 6, sulla corda 3, sulla corda 1', [[6, 3], [3, 0], [1, 3]], 'Tasto 3, a vuoto, tasto 3: lo stesso nome, a un’ottava di distanza.'),
  pr('Spegnere i bassi', [
    'Le corde grosse suonano a lungo e si mescolano. Per spegnerle si usa il pollice.',
    'Suona la corda 5 a vuoto, poi la 6. Appena suona la 6, riappoggia il pollice sulla 5: il La si ferma.',
    'Ripeti lentamente, otto volte.'],
    ['Senti un basso solo alla volta, senza buchi.'],
    ['Spegnere prima di suonare la nota nuova: resta un silenzio.'], 60, { audio: son('A2*2 E2*2 A2*2 E2*2', 60) })
] },

{ id: 'diesis', titolo: 'I diesis', passi: [
  sp('Un tasto più su', [
    'Il <b>diesis</b> (♯) alza una nota di un tasto. Sulla corda 1 il Fa è al tasto 1, il <b>Fa♯</b> al tasto 2.',
    'Se la nota è una corda a vuoto, il suo diesis è al tasto 1. Il Sol è la corda 3 a vuoto, il <b>Sol♯</b> è al tasto 1.'],
    { ...punti([[1, 1, 1], [1, 2, 2], [3, 0, 0], [3, 1, 1]]), audio: son('F4 F#4*2 G3 G#3*2', 70) }),
  ma('Tocca il Fa♯ sulla corda 1', [[1, 2]], 'Il Fa è al tasto 1, quindi il Fa♯ è al tasto 2.'),
  ma('Tocca il Do♯ sulla corda 2', [[2, 2]], 'Il Do è al tasto 1, quindi il Do♯ è al tasto 2.'),
  sc('Sulla corda 4 il Fa è al tasto 3. Dov’è il Fa♯?', ['Al tasto 4', 'Al tasto 2', 'Al tasto 1'],
    'Il diesis sta sempre un tasto più avanti, verso la buca.'),
  su('Tempus adest floridum, prima frase', mel(TEMPUS1, 'im'), 76, 'Un canto antico. Il Fa♯ sulla corda 4 si preme con il dito 4.', TEMP),
  sp('Due casi particolari', [
    'Fra Mi e Fa, e fra Si e Do, c’è un tasto solo: in mezzo non c’è nessuna nota.',
    'Il <b>bemolle</b> (♭) abbassa di un tasto. La♯ e Si♭ sono lo stesso posto con due nomi: corda 5, tasto 1.']),
  sc('Fra quali di queste note non c’è nessuna nota in mezzo?', ['Fra Mi e Fa', 'Fra Fa e Sol', 'Fra La e Si'],
    'Mi e Fa sono a un tasto di distanza, come Si e Do.'),
  su('Nell’antro del re della montagna', mel(GRIEG, 'p'), 56, 'Tutta sui bassi, con il pollice. Comincia piano e lentamente. Il La♯ di solito qui si scrive Si♭.', 'Edvard Grieg, dalle musiche per Peer Gynt (1875)'),
  ab('Dove si trovano i diesis?', [['Fa♯', 'corda 1, tasto 2'], ['Do♯', 'corda 2, tasto 2'], ['Sol♯', 'corda 3, tasto 1'], ['Re♯', 'corda 4, tasto 1']])
] },

{ id: 'pentagramma-chitarra', titolo: 'Leggere il pentagramma', passi: [
  sp('Cinque righe', [
    'La musica si scrive su cinque righe: il <b>pentagramma</b>. Le note stanno sulle righe e negli spazi. Più sono in alto, più sono acute.',
    'La <b>chiave di sol</b>, il segno all’inizio, si arrotola sulla seconda riga dal basso: lì c’è il Sol.'], pent(['G4'], { nomi: true })),
  sp('Un’ottava sopra', [
    'La chitarra si scrive <b>un’ottava sopra</b> il suono reale: così le note stanno meglio nel pentagramma.',
    'Quindi il Sol sulla seconda riga è la tua corda 3 a vuoto.',
    'Altri due riferimenti: il Si della corda 2 è sulla terza riga, il Mi della corda 1 è nello spazio più in alto.'], pent(['G4', 'B4', 'E5'], { nomi: true })),
  { t: 'leggi', nota: ['G4', 'B4', 'E5'], chiave: 'sol' },
  sc('Musica per chitarra: come suoni questa nota?', ['Corda 1 a vuoto', 'Corda 6 a vuoto', 'Corda 4, tasto 2'],
    'È il Mi nello spazio più in alto, cioè la corda 1 a vuoto.', pent(['E5'])),
  sp('Riga, spazio, riga', [
    'Da una riga allo spazio accanto si passa alla nota dopo. Ecco tutte le note dal Sol della corda 3 al Sol della corda 1.'],
    { ...pent(['G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F5', 'G5'], { nomi: true }), audio: son('G3 A3 B3 C4 D4 E4 F4 G4', 90) }),
  { t: 'leggi', nota: ['A4', 'C5', 'D5', 'F5', 'G5'], chiave: 'sol' },
  sc('Sulla chitarra, dove trovi questa nota?', ['Corda 2, tasto 1', 'Corda 1, tasto 1', 'Corda 3, tasto 2'],
    'È un Do: sulla chitarra è la corda 2 al tasto 1.', pent(['C5'])),
  pr('Dal foglio alla chitarra', [
    'Suona questa fila di note leggendo solo il pentagramma. Comincia dal Sol, corda 3 a vuoto.',
    'Se ti blocchi, di’ prima il nome, poi cerca la corda.'],
    ['Arrivi in fondo e riconosci le note dell’esempio.'],
    ['Scrivere i nomi sotto le note: all’inizio aiuta, ma non impari a leggere.'], 60,
    { ...pent(['G4', 'A4', 'B4', 'C5', 'B4', 'D5', 'B4', 'G4']), audio: son('G3 A3 B3 C4 B3 D4 B3 G3', 70) }),
  or('Leggi le note da sinistra a destra', ['Sol', 'Si', 'Do', 'La'], { extra: ['Re', 'Mi'], perche: 'Seconda riga, terza riga, spazio sopra la terza riga, spazio sopra la seconda.', ...pent(['G4', 'B4', 'C5', 'A4']) }),
  sp('I bassi, sotto le righe', [
    'Le note più gravi scendono sotto il pentagramma. Per scriverle si aggiungono piccole righe.',
    'Il Re appena sotto la prima riga è la corda 4 a vuoto. Poi vengono Do, Si e La, sulla corda 5.'],
    { ...pent(['D4', 'C4', 'B3', 'A3'], { nomi: true }), audio: son('D3 C3 B2 A2*2', 70) }),
  sc('Sulla chitarra, come suoni questo Re?', ['Corda 4 a vuoto', 'Corda 2, tasto 3', 'Corda 5 a vuoto'],
    'Il Re appena sotto le righe è la corda 4 a vuoto; quello della corda 2 è scritto più in alto.', pent(['D4']))
] }
] },

/* ───────────────────────── 9. MELODIA E BASSO ───────────────────────── */
{ id: 'melodia-basso', titolo: 'Melodia e basso', desc: 'Due voci insieme, arpeggi più ricchi e un piccolo studio', livello: 'avanzato', lezioni: [

{ id: 'due-note-insieme', titolo: 'Due note insieme', passi: [
  sp('Il pizzico', [
    'Il pollice suona un basso e, nello stesso istante, un altro dito suona una nota acuta. È un <b>pizzico</b>.',
    'Le due dita si chiudono una verso l’altra, tutte e due con il tocco libero.'], { audio: dueVoci('E2+E4*2 E2+E4*2', 60) }),
  pr('Corda 6 e corda 1', [
    'Appoggia <b>p</b> sulla corda 6 e <b>m</b> sulla corda 1. Suona insieme e lascia vibrare. Otto volte.',
    'Poi cambia il basso: corda 5, corda 4.'],
    ['Senti un colpo solo, non due note una dopo l’altra.'],
    ['Alzare la mano a ogni pizzico: resta ferma, si muovono solo le dita.'], 60, { audio: dueVoci('E2+E4*2 A2+E4*2 D3+E4*2', 60) }),
  sc('Senti otto note acute. Su quali c’è anche un basso?', ['Sulla prima e sulla quinta', 'Su tutte e otto', 'Soltanto sull’ultima'],
    'Il basso arriva sull’“uno”, ogni quattro note.', { audio: dueVoci('E2+E4 E4 E4 E4 | E2+E4 E4 E4 E4', 80) }),
  pr('Il basso sull’“uno”', [
    'Corda 1 a ogni clic, alternando <b>m i m i</b>. Sull’“uno” il pollice aggiunge la corda 6.',
    'Dopo quattro volte, sposta il basso sulla corda 5.'],
    ['La corda 1 non cambia volume quando arriva il basso.'],
    ['Fermarsi un attimo dopo il pizzico: il battito va avanti.'], 60, { metro: { bpm: 60, bar: 4 } }),
  su('Canzone in La minore: la melodia', mel('E4 F4 G4 F4 | E4 G4 F4*2 | D4 E4 F4 E4 | D4 B3 C4*2', 'im'), 66, 'Prima impara la melodia da sola.', 'Brano originale'),
  su('Canzone in La minore: i bassi', mel('A2*4 | A2*2 D3*2 | D3*4 | E2*2 A2*2', 'p'), 66, 'Tutte corde a vuoto. Conta bene quanto durano.', 'Brano originale'),
  pr('Canzone in La minore: tutto insieme', [
    'Bassi: La; poi La e Re; poi Re; poi Mi e La. Quando sono due, cadono sull’“uno” e sul “tre”.',
    'Suona una battuta alla volta, lentissimo. Poi collega le prime due e le ultime due.',
    'L’app sente una nota alla volta: qui giudica il tuo orecchio.'],
    ['Riconosci la melodia anche con i bassi sotto.'],
    ['Suonare i bassi più forte della melodia.'], 120,
    { audio: dueVoci('A2+E4 F4 G4 F4 | A2+E4 G4 D3+F4*2 | D3+D4 E4 F4 E4 | E2+D4 B3 A2+C4*2', 66) }),
  ma('Tocca i bassi a vuoto La, Re e Mi, in quest’ordine', [[5, 0], [4, 0], [6, 0]], 'La è la corda 5, Re la 4, Mi grave la 6.'),
  sc('Basso e melodia insieme: perché conviene il tocco libero?', ['Le corde vicine continuano a suonare', 'Il suono è più forte', 'La mano sinistra riposa'],
    'Il tocco appoggiato spegnerebbe la corda accanto.')
] },

{ id: 'inno-con-bassi', titolo: 'Inno alla gioia con i bassi', passi: [
  sp('Spostare una melodia', [
    'Se sposti tutte le note della stessa distanza, la melodia si riconosce ancora. Si chiama <b>trasportare</b>.',
    'Qui l’Inno comincia da Do♯. Così per i bassi bastano due corde a vuoto: La e Mi.'], { audio: son(INNO1, 96) }),
  ma('Tocca Do♯ e Re sulla corda 2, poi Mi sulla corda 1', [[2, 2], [2, 3], [1, 0]], 'Do♯ al tasto 2, Re al tasto 3, Mi a vuoto.'),
  su('La prima frase, trasportata', mel(INNO1, 'im'), 66, 'Il Do♯ si preme con il dito 2.', BEET),
  pr('La prima frase con i bassi', [
    'Un basso sull’“uno” di ogni battuta, insieme alla melodia: La, Mi, La, Mi.',
    'Una battuta alla volta. Lascia suonare il basso finché arriva il prossimo.'],
    ['Il basso resta sotto e la melodia non si ferma mai.'],
    ['Spegnere la corda 5 con la mano destra appoggiata: tienila sollevata.'], 90, { audio: dueVoci(INNO1B, 72) }),
  sc('L’Inno trasportato comincia da Do♯. Quali corde a vuoto fanno da basso?', ['La 5 e la 6', 'La 4 e la 3', 'La 1 e la 2'],
    'Sono La, corda 5, e Mi, corda 6.'),
  su('La seconda frase, trasportata', mel(INNO2, 'im'), 66, 'Finisce sul La, corda 3 al tasto 2.', BEET),
  pr('La seconda frase con i bassi', [
    'Bassi sull’“uno”: La, Mi, La, Mi. Nell’ultima battuta aggiungi un La sul “tre”.',
    'L’ultimo La è un pizzico: corda 5 a vuoto e corda 3 al tasto 2.'],
    ['Il finale suona come un arrivo, con le due note insieme.'],
    ['Accelerare nelle battute facili.'], 90, { audio: dueVoci(INNO2B, 72) }),
  sc('Che cosa vuol dire trasportare una melodia?', ['Spostare tutte le note in blocco', 'Suonarla più veloce', 'Cambiare l’ordine delle note'],
    'Tutte le note si spostano della stessa distanza, quindi il motivo resta lo stesso.'),
  pr('Dall’inizio alla fine', [
    'Suona le due frasi con i bassi, senza fermarti. Se una nota manca, vai avanti.',
    'Poi rifallo con il metronomo, alla velocità in cui non sbagli.'],
    ['Arrivi in fondo senza ricominciare.'],
    ['Alzare la velocità prima di aver fatto due giri puliti.'], 120, { metro: { bpm: 50, bar: 4 } })
] },

{ id: 'arpeggi-ricchi', titolo: 'Arpeggi più ricchi', passi: [
  sp('Due accordi, tanti arpeggi', [
    'All’inizio dell’Ottocento il chitarrista Mauro Giuliani pubblicò 120 arpeggi per allenare la mano destra.',
    'La sinistra fa quasi sempre gli stessi due accordi: Do e Sol settima. Cambia solo l’ordine delle dita.'],
    { audio: sonArp(150, ['C', 5, 'pimami'], ['C', 5, 'pimami'], ['G7', 6, 'pimami'], ['G7', 6, 'pimami']) }),
  pr('Andata e ritorno su due accordi', [
    '<b>p i m a m i</b>, due volte su Do e due su Sol settima. Il basso è sulla corda 5, poi sulla 6.',
    'Una nota per clic.'],
    ['Il cambio di accordo non interrompe la fila di note.'],
    ['Preparare la sinistra troppo presto: le ultime note si spengono.'], 90, { metro: { bpm: 72, bar: 3 } }),
  sp('L’indice torna sempre', [
    'Un altro ordine: <b>p i m i a i m i</b>. Fra una nota e l’altra torna sempre l’indice.',
    'Sono otto note: la corda 3 fa da tappeto e le altre dita disegnano una piccola onda.'],
    { audio: sonArp(140, ['C', 5, 'pimiaimi'], ['G7', 6, 'pimiaimi']) }),
  or('Metti in ordine l’arpeggio in cui l’indice torna sempre', ['p', 'i', 'm', 'i', 'a', 'i', 'm', 'i'],
    { perche: 'Pollice, medio, anulare, medio, e in mezzo sempre l’indice.', audio: sonArp(100, ['C', 5, 'pimiaimi']) }),
  sp('Si settima', [
    '<b>Si settima</b> usa quattro dita: è il primo accordo in cui serve anche il mignolo.',
    'Chiede di andare a Mi minore. Fra i due accordi il dito 2 resta fermo sulla corda 5.'], { ...diag('B7'), audio: sonAcc(60, ['B7', 3], ['Em', 3]) }),
  ac('B7', ['Dito 1: corda 4, tasto 1.', 'Dito 2: corda 5, tasto 2.', 'Dito 3: corda 3, tasto 2.', 'Dito 4: corda 1, tasto 2.'],
    ['La corda 2 a vuoto suona chiara, fra le dita 3 e 4.'],
    ['Il dito 3 si sdraia sulla corda 2.', 'Suonare la corda 6: si parte dalla 5.']),
  ca(['Em', 'B7'], 50, 4, 6, 'Il dito 2 è il perno: non si alza mai.',
    ['Il mignolo arriva insieme alle altre dita.'],
    ['Posare prima il dito 1 e cercare il resto: pensa alla forma intera.']),
  sc('Fra Mi minore e Si settima, quale dito resta fermo?', ['Il 2', 'Il 3', 'Il 4'],
    'Il dito 2 sta sulla corda 5 al tasto 2 in tutti e due gli accordi.'),
  pr('Un giro arpeggiato in Mi minore', [
    'Mi minore, La minore, Si settima, Mi minore. Un arpeggio <b>p i m a</b> per accordo.',
    'Bassi: corda 6, corda 5, corda 5, corda 6.'],
    ['Il basso è puntuale e un po’ più forte delle altre note.'],
    ['Lasciare indietro il mignolo in Si settima.'], 90, { metro: { bpm: 56, bar: 4 }, audio: sonArp(80, ['Em', 6], ['Am', 5], ['B7', 5], ['Em', 6]) }),
  ma('Tocca Si settima: dito 1, dito 2, dito 3, dito 4', [[4, 1], [5, 2], [3, 2], [1, 2]], 'Dito 1 sulla corda 4 al tasto 1; gli altri al tasto 2, sulle corde 5, 3 e 1.')
] },

{ id: 'piccolo-studio', titolo: 'Un piccolo studio', passi: [
  sp('Che cos’è uno studio', [
    'Uno <b>studio</b> è un brano breve che allena una cosa precisa. Questo allena l’arpeggio e i cambi di accordo.',
    'Sono otto battute, sempre <b>p i m a</b>. La nota di <b>a</b>, la più acuta, è la melodia: falla sentire un po’ di più.'],
    { audio: sonArp(104, ['Am', 5], ['Dm', 4], ['G7', 6], ['C', 5], ['Am', 5], ['Dm', 4], ['E7', 6], ['Am', 5]) }),
  su('Prima i bassi', mel('A2*4 | D3*4 | G2*4 | C3*4 | A2*4 | D3*4 | E2*4 | A2*4', 'p'), 80, 'Un basso per battuta. Impara a memoria questa strada.', 'Studio originale'),
  ca(['Am', 'Dm', 'G7', 'C'], 60, 4, 4, 'Gli accordi della prima riga, con una pennata ciascuno. Fra Re minore e Sol settima il dito 1 resta fermo.',
    ['I cambi arrivano in tempo prima ancora di arpeggiare.'],
    ['Passare all’arpeggio quando i cambi sono ancora in ritardo.']),
  ma('Fra Re minore e Sol settima un dito resta fermo. Tocca dove', [[1, 1]], 'È il dito 1, sulla corda 1 al tasto 1.'),
  pr('La prima riga', [
    'La minore, Re minore, Sol settima, Do: un arpeggio <b>p i m a</b> ciascuno.',
    'Bassi: corda 5, corda 4, corda 6, corda 5.'],
    ['Le quattro note di ogni accordo restano a suonare insieme.'],
    ['Togliere la mano sinistra dopo la terza nota.'], 90, { metro: { bpm: 56, bar: 4 }, audio: sonArp(80, ['Am', 5], ['Dm', 4], ['G7', 6], ['C', 5]) }),
  or('La seconda riga dello studio: ascolta e metti in ordine', ['La minore', 'Re minore', 'Mi settima', 'La minore'],
    { audio: sonAcc(80, ['Am', 3], ['Dm', 3], ['E7', 3], ['Am', 3]), perche: 'Parte da La minore e ci torna, passando da Mi settima.' }),
  pr('La seconda riga', [
    'La minore, Re minore, Mi settima, La minore, sempre <b>p i m a</b>.',
    'Bassi: corda 5, corda 4, corda 6, corda 5.'],
    ['L’ultimo La minore suona più piano e più lungo.'],
    ['Correre verso la fine.'], 90, { metro: { bpm: 56, bar: 4 }, audio: sonArp(80, ['Am', 5], ['Dm', 4], ['E7', 6], ['Am', 5]) }),
  sc('Nell’arpeggio p i m a, quale dito suona la nota più acuta?', ['a, l’anulare', 'p, il pollice', 'i, l’indice'],
    'L’anulare suona la corda 1, la più sottile.'),
  pr('Lo studio intero', [
    'Prima riga, seconda riga, senza fermarti. Scegli una velocità comoda.',
    'La terza volta prova a crescere fino a metà e a calare verso la fine.'],
    ['Senti una piccola melodia sopra l’arpeggio: Mi, Fa, Fa, Mi, Mi, Fa, Mi, Mi.'],
    ['Suonare tutto con lo stesso volume.'], 120, { metro: { bpm: 60, bar: 4 } })
] }
] },

/* ───────────────────────── 10. IL BARRÉ E I GIRI ───────────────────────── */
{ id: 'barre', titolo: 'Il barré e i giri', desc: 'Fa e Si minore, prima facilitati e poi completi', livello: 'avanzato', lezioni: [

{ id: 'fa-maj7', titolo: 'Un Fa senza barré', passi: [
  sp('Il Fa facile', [
    'Il Fa maggiore completo chiede un dito steso su tutte le corde. Ci arriviamo nella prossima lezione.',
    'Intanto c’è <b>Fa maj7</b>, che si legge “Fa settima maggiore”. La corda 1 resta a vuoto e il suono è morbido.',
    'In molte canzoni può prendere il posto del Fa.'], { ...diag('Fm7'), audio: sonAcc(60, ['Fm7', 4]) }),
  ac('Fm7', ['Dito 1: corda 2, tasto 1.', 'Dito 2: corda 3, tasto 2.', 'Dito 3: corda 4, tasto 3.', 'Le corde 6 e 5 non si suonano.'],
    ['La corda 1 a vuoto suona chiara.'],
    ['Il dito 1 si appoggia sulla corda 1 e la spegne.']),
  ca(['C', 'Fm7'], 50, 4, 6, 'Il dito 1 resta fermo. Le dita 2 e 3 vanno insieme di una corda verso le sottili.',
    ['Le dita 2 e 3 si muovono come un blocco solo.'],
    ['Alzare anche il dito 1.']),
  sc('Fra Do maggiore e Fa maj7, quale dito resta fermo?', ['Il dito 1', 'Il dito 2', 'Il dito 3'],
    'Il dito 1 sta sulla corda 2 al tasto 1 in tutti e due.'),
  ma('Tocca Fa maj7: dito 1, dito 2, dito 3', [[2, 1], [3, 2], [4, 3]], 'È una scaletta: tasto 1 sulla corda 2, tasto 2 sulla 3, tasto 3 sulla 4.'),
  ca(['Am', 'Fm7'], 50, 4, 6, 'Anche qui il dito 1 resta fermo. Il 2 va sulla corda 3, il 3 va sulla corda 4 al tasto 3.',
    ['Il dito 1 tiene la mano al suo posto.'],
    ['Suonare la corda 5 con Fa maj7: la pennata parte dalla 4.']),
  sc('Da quale corda parte la pennata di Fa maj7?', ['Dalla 4', 'Dalla 5', 'Dalla 6'],
    'Le corde 6 e 5 hanno la X.', diag('Fm7')),
  ca(['C', 'Am', 'Fm7', 'G7'], 60, 4, 4, 'Il giro di Do con Fa maj7 al posto di Re minore. Il dito 1 resta fermo nei primi tre accordi.',
    ['Il dito 1 si alza solo per andare a Sol settima.'],
    ['Perdere il conto delle corde: 5, 5, 4 e 6.']),
  su('Tempus adest floridum, il resto', mel(TEMPUS2, 'im'), 76, 'La prima frase la conosci già. Qui la melodia scende dal Re e poi risale.', TEMP)
] },

{ id: 'barre-fa', titolo: 'Il barré e Fa maggiore', passi: [
  sp('Un dito, tante corde', [
    'Nel <b>barré</b> il dito 1 si stende e preme più corde insieme, nello stesso tasto.',
    'Si usa il <b>fianco</b> del dito, dalla parte della paletta. Spinge il peso del braccio, non la forza del pollice.'], diag('F')),
  pr('Prova al tasto 5', [
    'Stendi il dito 1 al tasto 5, solo sulle corde 1, 2 e 3. Suona una corda alla volta.',
    'Se suonano, allunga il dito fino alla corda 6. Al tasto 5 è più facile che vicino al capotasto.',
    'Dieci secondi di barré, dieci di riposo.'],
    ['Almeno quattro corde su sei suonano: per oggi va bene.'],
    ['Stringere con tutta la forza: avvicina il dito alla traversina e giralo un po’ sul fianco.'], 90),
  sc('Con quale parte del dito 1 si fa il barré?', ['Con il fianco', 'Con la punta', 'Con l’unghia'],
    'Il fianco è più duro e dritto della parte morbida del dito.'),
  sp('Mi maggiore, spostato', [
    'Fai Mi maggiore con le dita 2, 3 e 4, poi spostalo avanti di un tasto.',
    'Il dito 1 in barré al tasto 1 fa il lavoro del capotasto. Ecco <b>Fa maggiore</b>.'], { ...diag('F'), audio: sonAcc(60, ['E', 3], ['F', 3]) }),
  ac('F', ['Dito 1: barré al tasto 1, su tutte le corde.', 'Dito 2: corda 3, tasto 2.', 'Dito 3: corda 5, tasto 3.', 'Dito 4: corda 4, tasto 3.'],
    ['Suonano chiare almeno le corde 6, 5, 4 e 3. Le altre arrivano con le settimane.'],
    ['Tenere il gomito alto e rigido: lascialo scendere, il suo peso aiuta il barré.', 'Insistere con la mano indurita: riposa e riprendi domani.']),
  sc('Fa maggiore con il barré è la forma di quale accordo, spostata?', ['Mi maggiore', 'La maggiore', 'Do maggiore'],
    'È Mi maggiore un tasto più avanti, con il dito 1 al posto del capotasto.'),
  pr('Premi e rilascia', [
    'Metti Fa maggiore, premi per tre secondi, suona una pennata. Poi allenta senza togliere le dita.',
    'Dieci volte. Conta più il rilascio che la pressione.'],
    ['Fra una pennata e l’altra la mano è davvero morbida.'],
    ['Tenere la pressione anche mentre non suoni.'], 60, diag('F')),
  sc('Nel Fa maggiore completo, quante corde preme il dito 1?', ['Tutte e sei', 'Tre', 'Una'],
    'È steso su tutte; poi le altre dita premono più avanti sulle corde 5, 4 e 3.'),
  ca(['C', 'F'], 45, 4, 4, 'Il dito 3 è già al suo posto, sulla corda 5 al tasto 3: resta fermo. Intorno a lui posa il barré e le altre dita.',
    ['Il Fa arriva sull’“uno”, anche se qualche corda è muta.'],
    ['Fermare il tempo per sistemarlo. Se la mano si stanca, usa Fa maj7.'])
] },

{ id: 'si-minore', titolo: 'Si minore', passi: [
  sp('La minore, spostato', [
    'Fai La minore con le dita 2, 3 e 4, poi spostalo avanti di due tasti.',
    'Il dito 1 fa il barré al tasto 2, dalla corda 5 alla 1. È <b>Si minore</b>.'], { ...diag('Bm'), audio: sonAcc(60, ['Am', 3], ['Bm', 3]) }),
  ac('Bm', ['Dito 1: barré al tasto 2, dalla corda 5 alla 1.', 'Dito 2: corda 2, tasto 3.', 'Dito 3: corda 4, tasto 4.', 'Dito 4: corda 3, tasto 4.'],
    ['Suonano chiare le corde 5, 4, 3 e 2. La 1 è l’ultima ad arrivare.'],
    ['Suonare la corda 6: qui non fa parte dell’accordo.']),
  ma('Tocca Si minore senza il barré: dito 2, dito 3, dito 4', [[2, 3], [4, 4], [3, 4]], 'Dito 2 sulla corda 2 al tasto 3; dita 3 e 4 al tasto 4, sulle corde 4 e 3.'),
  sc('Si minore con il barré è la forma di quale accordo, spostata?', ['La minore', 'Mi minore', 'Re minore'],
    'È La minore due tasti più avanti.'),
  ca(['D', 'Bm'], 45, 4, 5, 'Nessun dito resta fermo. Prepara il barré mentre il Re sta ancora suonando.',
    ['Prima arriva il barré, poi le altre tre dita insieme.'],
    ['Trattenere il fiato e irrigidire la spalla.']),
  sp('Una forma, tanti accordi', [
    'Un accordo con il barré si sposta lungo il manico senza cambiare forma. Cambia solo il nome.',
    'La forma di Fa al tasto 3 è <b>Sol</b>, al tasto 5 è <b>La</b>.',
    'La forma di Si minore al tasto 3 è <b>Do minore</b>, al tasto 5 è <b>Re minore</b>.']),
  sc('Sposti la forma di Fa maggiore dal tasto 1 al tasto 3. Che accordo è?', ['Sol maggiore', 'La maggiore', 'Mi maggiore'],
    'Due tasti dopo il Fa c’è il Sol: Fa, Fa♯, Sol.'),
  ab('Barré: forma, tasto e accordo', [['Forma di Fa, tasto 1', 'Fa maggiore'], ['Forma di Fa, tasto 5', 'La maggiore'], ['Forma di Si minore, tasto 3', 'Do minore'], ['Forma di Si minore, tasto 5', 'Re minore']]),
  ca(['D', 'Bm', 'G', 'A'], 50, 4, 4, 'Da Si minore a Sol il dito 1 resta al tasto 2 della corda 5: smette solo di fare il barré.',
    ['Nei tre accordi aperti la mano si rilassa del tutto.'],
    ['Portarti dietro la tensione del barré.'])
] },

{ id: 'giri-comuni', titolo: 'Giri di accordi comuni', passi: [
  sp('Quattro accordi, tante canzoni', [
    'Questo giro si trova in moltissime canzoni: <b>Do, Sol, La minore, Fa</b>.',
    'Per ora al posto del Fa usa Fa maj7.'], { audio: sonAcc(80, ['C', 4], ['G', 4], ['Am', 4], ['Fm7', 4]) }),
  ca(['C', 'G', 'Am', 'Fm7'], 60, 4, 4, 'Una pennata sull’“uno” e una sul “tre”. Fra La minore e Fa maj7 il dito 1 resta fermo.',
    ['Il giro scorre senza buchi.'],
    ['Arrivare in ritardo sul Sol: è il cambio più lungo, preparalo già sul “quattro”.']),
  sp('Lo stesso giro, trasportato', [
    'Sposta ogni accordo avanti di due tasti: diventa <b>Re, La, Si minore, Sol</b>.',
    'Le distanze sono le stesse, quindi la sensazione non cambia. Serve quando una canzone è troppo grave per la tua voce.'], { audio: sonAcc(80, ['D', 4], ['A', 4], ['Bm', 4], ['G', 4]) }),
  or('Do, Sol, La minore, Fa: spostali tutti avanti di due tasti', ['Re', 'La', 'Si minore', 'Sol'],
    { extra: ['Mi minore'], perche: 'Do diventa Re, Sol diventa La, La minore diventa Si minore, Fa diventa Sol.' }),
  ca(['D', 'A', 'Bm', 'G'], 50, 4, 4, 'Fra Re e La il dito 3 scivola sulla corda 2, dal tasto 3 al tasto 2.',
    ['Il Si minore arriva in tempo, anche se non è perfetto.'],
    ['Stringere il barré anche dopo la pennata.']),
  sp('La pennata che torna su', [
    'Finora il pollice scendeva soltanto. Per tornare su usa l’indice: sfiora le tre corde più sottili, partendo dalla 1.',
    'Il ritmo è questo: <b>giù, giù-su, giù, giù-su</b>.'],
    { audio: { seq: [...GIUSU, ...GIUSU, ...GIUSU, ...GIUSU], bpm: 66, strum: 'chitarra' } }),
  { t: 'ritmo', d: 'Batti il ritmo della pennata: giù, giù-su, giù, giù-su', figure: ['q', 'e', 'e', 'q', 'e', 'e'], tempo: '4/4', bpm: 66, ascolta: true, nascosto: false, perche: 'Una pennata lunga, poi due corte: sempre uguale.' },
  pr('La pennata sul giro', [
    'Tieni La minore e fai <b>giù, giù-su, giù, giù-su</b> con i clic. I “giù” cadono sul clic, i “su” nel mezzo.',
    'Quando va da sola, prova con La minore e Do.'],
    ['Il braccio va su e giù come un pendolo, anche quando non tocca le corde.'],
    ['Prendere tutte e sei le corde quando torni su: il suono diventa pesante.'], 90, { metro: { bpm: 60, bar: 4 } }),
  sc('Quando la pennata torna su, quali corde tocchi?', ['Solo le più sottili', 'Solo le più grosse', 'Tutte, più forte'],
    'Bastano due o tre corde, dalla 1 in su: il suono resta leggero.'),
  ca(['C', 'G', 'Am', 'F'], 60, 4, 4, 'Ora con il Fa completo. Se il barré non regge, torna a Fa maj7: è una scelta, non una sconfitta.',
    ['Fai due giri di fila senza perdere il battito.'],
    ['Provare solo il Fa: suonalo dentro il giro, altrimenti non impari il cambio.'])
] }
] }
] });
}
