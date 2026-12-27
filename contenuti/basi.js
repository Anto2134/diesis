/* Basi della musica, livello base: suono, battito, note, pentagramma, tempo */
{
const sp = (titolo, testo, altro) => ({ t: 'spiega', titolo, testo, ...altro });
const sc = (d, opz, perche, altro) => ({ t: 'scelta', d, opz, perche, ...altro });
const ab = (d, coppie) => ({ t: 'abbina', d, coppie });
const or = (d, giusto, altro) => ({ t: 'ordina', d, giusto, ...altro });
const ta = (d, note, altro) => ({ t: 'tasti', d, note, da: 'C4', a: 'B4', nomi: false, ...altro });
const le = (nota, opz) => ({ t: 'leggi', nota, chiave: 'sol', ...(opz ? { opz } : {}) });
const pi = nota => ({ t: 'piazza', nota, chiave: 'sol' });
const ri = (figure, d, altro) => ({ t: 'ritmo', d, figure, tempo: '4/4', bpm: 70, ascolta: true, nascosto: false, ...altro });
/* suoni */
const au = (seq, bpm = 90, altro) => ({ seq, bpm, strum: 'piano', ...altro });
const una = (n, dur = 2, altro) => au([[n, dur]], 90, altro);
const fila = (note, bpm = 90) => au(note.map(n => [n, 1]), bpm);
/* un ritmo suonato con note tenute: così si sente anche quanto durano */
const rit = (figs, bpm = 80) => au(figs.map(f => [f[0] === 'r' ? null : 'G4', Musica.durata(f)]), bpm, { clic: true });
/* colpi con l’accento ogni n battiti */
const accenti = (n, tot, bpm = 110) => au(Array.from({ length: tot }, (_, i) => ['x', 1, i % n ? .3 : 1]), bpm);
/* figure */
const seg = x => ({ fig: { k: 'segno', x } });
const pent = (note, altro) => ({ k: 'pentagramma', chiave: 'sol', note, ...altro });
const tast = (evid, altro) => ({ k: 'tastiera', da: 'C4', a: 'B4', evid, nomi: false, ...altro });
const figRit = (figure, altro) => ({ k: 'ritmo', tempo: '4/4', figure, conta: false, ...altro });
/* leggere una riga: le tessere giuste vengono dalle note disegnate */
const riga = (note, extra, d = 'Leggi le note da sinistra a destra') =>
  or(d, note.map(n => Musica.nome(Array.isArray(n) ? n[0] : n)), { extra, fig: pent(note) });
/* figura scritta, opzioni da ascoltare: la prima è la figura stessa */
const qualeRitmo = (figs, altri, perche, bpm = 80) =>
  sc('Quale suono corrisponde a questo ritmo?', [figs, ...altri].map(f => ({ audio: rit(f, bpm) })), perche, { fig: figRit(figs) });

Corsi.aggiungi({ id: 'basi', unita: [

/* ───────────────────────── 1. IL SUONO ───────────────────────── */
{ id: 'suono', titolo: 'Il suono', desc: 'Che cosa cambia da un suono all’altro', livello: 'base', lezioni: [

{ id: 'acuto-grave', titolo: 'Acuto e grave', passi: [
  sp('Tutto comincia da un suono', [
    'Un <b>suono</b> nasce quando qualcosa vibra: una corda, l’aria in un flauto, la tua voce.',
    'Se vibra veloce, il suono è <b>acuto</b>: alto, sottile. Se vibra lentamente, è <b>grave</b>: basso, profondo.',
    'Ascolta: prima un suono acuto, poi uno grave.'],
    { fig: { k: 'onda', tipo: 'acuto-grave' }, audio: au([['C6', 2], [null, .5], ['C4', 2]], 90, { strum: 'puro' }) }),
  sc('Quale verso è il più acuto?', ['Il cinguettio di un uccellino', 'Il ruggito di un leone', 'Il muggito di una mucca'],
    'Il cinguettio è sottile e alto, cioè acuto.'),
  sc('Il secondo suono, rispetto al primo, è…', ['più acuto', 'più grave'],
    'Il secondo è molto più alto e sottile del primo.', { audio: au([['C3', 2], ['C6', 2]]) }),
  sc('Quale di questi suoni è grave?', [{ audio: una('C3') }, { audio: una('C6') }],
    'Grave vuol dire basso e profondo.'),
  sp('Altezza', [
    'Quanto un suono è acuto o grave si chiama <b>altezza</b>.',
    'Sul pianoforte si vede bene: a sinistra i suoni gravi, a destra quelli acuti.',
    'Ascolta: si parte da sinistra e si va verso destra.'],
    { fig: tast([], { a: 'B5' }), audio: fila(['C4', 'E4', 'G4', 'C5', 'E5', 'G5'], 120) }),
  sc('Dove sono i suoni acuti sul pianoforte?', ['A destra', 'A sinistra', 'Nel mezzo'],
    'Più vai a destra, più il suono è acuto.'),
  sc('Questi suoni vanno verso…', ['il grave', 'l’acuto'],
    'Ogni suono è un po’ più basso di quello prima.', { audio: fila(['G5', 'E5', 'C5', 'G4', 'E4', 'C4'], 110) }),
  or('Dal più grave al più acuto', ['Un tuono', 'Una voce che parla', 'Un fischietto']),
  sc('Una corda che vibra più veloce fa un suono…', ['più acuto', 'più grave', 'uguale'],
    'Più vibrazioni al secondo vuol dire suono più acuto.'),
  ab('Ascolta e abbina', [['Grave', { audio: una('C3') }], ['Medio', { audio: una('C5') }], ['Acuto', { audio: una('C7') }]])
] },

{ id: 'forte-piano', titolo: 'Forte e piano', passi: [
  sp('Forte e piano', [
    'Lo stesso suono può essere <b>forte</b>, cioè a volume alto, o <b>piano</b>, cioè a volume basso.',
    'Quanto un suono è forte o piano si chiama <b>intensità</b>.',
    'Ascolta: la stessa altezza, prima forte e poi piano.'],
    { fig: { k: 'onda', tipo: 'forte-piano' }, audio: au([['G4', 2, 1], ['G4', 2, .2]]) }),
  sc('In musica “piano” vuol dire…', ['a volume basso', 'lentamente', 'con suoni gravi'],
    'In musica “piano” parla del volume, non della velocità.'),
  sc('Il secondo suono, rispetto al primo, è…', ['più forte', 'più piano'],
    'L’altezza non cambia: cambia solo il volume, che sale.', { audio: au([['G4', 2, .2], ['G4', 2, 1]]) }),
  sc('Quale di questi suoni è piano?', [{ audio: au([['E4', 2, .18]]) }, { audio: au([['E4', 2, 1]]) }],
    'Piano è il suono a volume più basso.'),
  sc('Nel disegno, il suono forte ha onde…', ['più alte', 'più fitte', 'più corte'],
    'Un suono forte vibra con più ampiezza: l’onda è più alta.', { fig: { k: 'onda', tipo: 'forte-piano' } }),
  sp('Come si scrive', [
    'Il foglio con la musica scritta si chiama <b>spartito</b>.',
    'Lì trovi delle lettere: <b>p</b> vuol dire piano, <b>f</b> vuol dire forte. <b>mf</b> è una via di mezzo: mezzoforte.',
    'Il pianoforte si chiama così proprio perché può suonare sia piano sia forte.']),
  sc('Sullo spartito leggi una f. Come suoni?', ['Forte', 'Piano', 'Veloce', 'Più acuto'],
    'La f è l’iniziale di “forte”.'),
  or('Dal più piano al più forte', ['p', 'mf', 'f']),
  sc('Che cosa succede in questi suoni?', ['Da piano diventano forti', 'Da forti diventano piano', 'Da gravi diventano acuti'],
    'L’altezza resta la stessa, il volume cresce.', { audio: au([.12, .25, .4, .6, .8, 1].map(v => ['G4', 1, v]), 120) }),
  sc('Attenzione a due cose insieme. Il secondo suono è…',
    ['più acuto e più forte', 'più acuto e più piano', 'più grave e più forte', 'più grave e più piano'],
    'Sale l’altezza e sale anche l’intensità: sono due cose diverse.', { audio: au([['C4', 2, .25], ['C5', 2, 1]]) })
] },

{ id: 'lungo-corto', titolo: 'Lungo e corto', passi: [
  sp('La durata', [
    'Un suono può durare tanto o pochissimo.',
    'Quanto tempo resta si chiama <b>durata</b>.',
    'Ascolta: prima un suono lungo, poi uno corto.'],
    { fig: { k: 'onda', tipo: 'lungo-corto' }, audio: au([['A4', 4], [null, 1], ['A4', .4]], 90, { strum: 'puro' }) }),
  sc('Quale suono dura di più?', ['La sirena di una nave', 'Uno schiocco di dita', 'Un colpo di martello'],
    'La sirena resta a lungo, gli altri due finiscono subito.'),
  sc('Il secondo suono, rispetto al primo, è…', ['più corto', 'più lungo'],
    'Il primo resta nell’aria, il secondo finisce subito.', { audio: au([['A4', 4], [null, 1], ['A4', .4]], 90, { strum: 'puro' }) }),
  sc('Quale di questi suoni è il più lungo?',
    [4, 1.5, .4].map(d => ({ audio: au([['E5', d]], 90, { strum: 'puro' }) })),
    'Conta mentalmente quanto resta il suono prima di finire.'),
  sc('Che cosa senti?', ['Corto, corto, lungo', 'Lungo, corto, corto', 'Corto, lungo, corto'],
    'I primi due finiscono in fretta, il terzo resta.', { audio: au([['A4', .5], [null, .5], ['A4', .5], [null, .5], ['A4', 3]], 90, { strum: 'puro' }) }),
  sp('Anche il silenzio conta', [
    'Tra un suono e l’altro ci può essere silenzio.',
    'Un silenzio che dura un tempo preciso si chiama <b>pausa</b>. Fa parte della musica come i suoni.'],
    { audio: au([['G4', 1], [null, 1], ['G4', 1], [null, 1], ['C5', 2]]) }),
  sc('Che cos’è una pausa?', ['Un silenzio con una durata', 'La fine del brano', 'Un suono molto piano'],
    'La pausa è silenzio, ma dura un tempo preciso.'),
  sc('Quante pause senti in mezzo ai suoni?', ['Due', 'Una', 'Tre', 'Nessuna'],
    'I suoni sono tre, le pause in mezzo sono due.', { audio: au([['C5', 1], [null, 1.5], ['C5', 1], [null, 1.5], ['C5', 1]]) }),
  sc('Due cose insieme. Il secondo suono è…', ['più grave e più lungo', 'più grave e più corto', 'più acuto e più lungo', 'più acuto e più corto'],
    'Si abbassa l’altezza e cresce la durata.', { audio: au([['A5', .5], [null, 1], ['A4', 4]], 90, { strum: 'puro' }) }),
  ab('Abbina ogni parola al suo significato', [['Altezza', 'Acuto o grave'], ['Intensità', 'Forte o piano'], ['Durata', 'Lungo o corto'], ['Pausa', 'Silenzio']])
] },

{ id: 'timbro', titolo: 'Il timbro', passi: [
  sp('Chi sta suonando?', [
    'Un pianoforte e una chitarra possono fare un suono alto uguale, forte uguale e lungo uguale.',
    'Eppure li distingui subito. Quello che cambia è il <b>timbro</b>, il “colore” del suono.',
    'Questo è il pianoforte.'],
    { audio: fila(['C4', 'E4', 'G4', 'C5']) }),
  sp('E questa è la chitarra', [
    'Stesse altezze, stesse durate. Il timbro però è un altro.'],
    { audio: { seq: ['C4', 'E4', 'G4', 'C5'].map(n => [n, 1]), bpm: 90, strum: 'chitarra' } }),
  sc('Quale dei due è la chitarra?', [{ audio: { seq: [['G3', 2]], bpm: 90, strum: 'chitarra' } }, { audio: una('G3') }],
    'La chitarra ha un suono pizzicato: comincia con uno scatto della corda.'),
  sc('Che cosa ti fa distinguere un violino da una tromba?', ['Il timbro', 'L’altezza', 'La durata'],
    'Possono avere la stessa altezza e la stessa durata, ma non lo stesso timbro.'),
  ab('Tre timbri diversi: ascolta e abbina', [['Pianoforte', 'piano'], ['Chitarra', 'chitarra'], ['Suono liscio del computer', 'puro']].map(([n, strum]) =>
    [n, { audio: { seq: ['E4', 'G4', 'E4'].map(x => [x, 1]), bpm: 90, strum } }])),
  sc('Al telefono riconosci un amico dalla voce. Merito soprattutto…', ['del timbro', 'della durata', 'della pausa'],
    'Ogni voce ha il suo timbro, come ogni strumento.'),
  sc('Tra i due suoni cambia una cosa sola. Quale?', ['L’intensità', 'L’altezza', 'La durata'],
    'Il secondo è più piano, il resto è uguale.', { audio: au([['A4', 2, 1], ['A4', 2, .2]]) }),
  sc('Senti due suoni. Che cosa cambia?', ['L’altezza', 'L’intensità', 'La durata'],
    'Il secondo suono è più acuto, il resto è uguale.', { audio: au([['C4', 2], ['A4', 2]]) }),
  sc('Che cosa cambia fra questi due suoni?', ['La durata', 'L’altezza', 'L’intensità'],
    'Il primo è lungo, il secondo cortissimo.', { audio: au([['A4', 4], [null, 1], ['A4', .4]], 90, { strum: 'puro' }) }),
  ab('Le quattro qualità del suono: abbina la domanda giusta', [['Altezza', 'È acuto o grave?'], ['Intensità', 'È forte o piano?'], ['Durata', 'È lungo o corto?'], ['Timbro', 'Chi sta suonando?']])
] }

] },

/* ───────────────────────── 2. BATTITO E FIGURE ───────────────────────── */
{ id: 'battito', titolo: 'Battito e ritmo', desc: 'Sentire il battito e leggere le prime figure', livello: 'base', lezioni: [

{ id: 'pulsazione', titolo: 'Il battito', passi: [
  sp('Il battito', [
    'Quando ascolti una canzone, il piede batte da solo. Quel colpo regolare è il <b>battito</b>.',
    'Si chiama anche <b>pulsazione</b>, come quella del cuore: sempre alla stessa distanza.'],
    { audio: au(Array(8).fill(['x', 1]), 80) }),
  sc('Com’è un battito?', ['Un colpo regolare', 'Il suono più forte del brano', 'Un colpo ogni tanto'],
    'Tra un colpo e l’altro passa sempre lo stesso tempo.'),
  sc('In quale suono il battito è regolare?',
    [{ audio: au(Array(6).fill(['x', 1]), 90) }, { audio: au([['x', 1], ['x', .5], ['x', 1.6], ['x', .7], ['x', 1.3], ['x', .9]], 90) }],
    'Nell’altro la distanza fra i colpi cambia di continuo.'),
  ri(['q', 'q', 'q', 'q'], 'Ascolta quattro colpi, poi battili anche tu', { nascosto: true }),
  sp('Lento o veloce', [
    'La velocità del battito si misura in <b>bpm</b>: battiti al minuto. 60 bpm è un colpo al secondo.',
    'L’apparecchio che batte i colpi al posto tuo è il <b>metronomo</b>. In quest’app ce n’è uno.']),
  sc('A 60 bpm, quanti colpi senti in un secondo?', ['Uno', 'Due', 'Sessanta'],
    'Un minuto ha 60 secondi: 60 colpi al minuto sono uno al secondo.'),
  sc('Quale battito è più veloce?', [{ audio: au(Array(8).fill(['x', 1]), 140) }, { audio: au(Array(4).fill(['x', 1]), 70) }],
    'Più bpm vuol dire colpi più vicini.'),
  sc('Che cosa fa questo battito?', ['Accelera', 'Rallenta', 'Resta uguale'],
    'I colpi si avvicinano sempre di più.', { audio: au([1.4, 1.2, 1, .8, .65, .5, .4, .3, .3].map(d => ['x', d]), 80) }),
  { t: 'pratica', titolo: 'Senti il battito con i piedi', testo: ['Fai partire il metronomo e cammina sul posto: un passo per ogni colpo.', 'Poi fermati e batti solo la punta del piede.'],
    ok: ['Il piede tocca terra insieme al colpo, non dopo.', 'Riesci a respirare e a parlare senza perdere il battito.'],
    errori: ['Inseguire il colpo: prova a prevederlo.', 'Irrigidire la gamba: basta un movimento piccolo.'], sec: 45, metro: { bpm: 80, bar: 4 } },
  ri(Array(8).fill('q'), 'Ora otto colpi, tutti uguali', { nascosto: true, bpm: 80 }),
  or('Dal più lento al più veloce', ['50 bpm', '80 bpm', '120 bpm', '160 bpm'])
] },

{ id: 'semiminima-minima', titolo: 'Semiminima e minima', passi: [
  sp('Una nota da un battito', [
    'Un suono scritto si chiama <b>nota</b>. La sua forma dice quanto dura.',
    'Questa è la <b>semiminima</b>: testa nera e gambo. Dura 1 battito.',
    'Negli esercizi vedrai anche due 4 all’inizio della riga: li spieghiamo più avanti.'],
    { fig: { k: 'segno', x: 'q' }, audio: rit(['q', 'q', 'q', 'q']) }),
  ri(['q', 'q', 'q', 'q'], 'Quattro semiminime: un tocco per ogni battito'),
  sp('Una nota da due battiti', [
    'Questa è la <b>minima</b>: testa vuota e gambo. Dura 2 battiti.',
    'Tocchi una volta sola, poi la lasci suonare anche sul battito dopo.',
    'Note di durate diverse, una dopo l’altra, formano un <b>ritmo</b>.'],
    { fig: { k: 'segno', x: 'h' }, audio: rit(['h', 'h']) }),
  sc('Quanti battiti dura?', ['2 battiti', '1 battito', '4 battiti'], 'Testa vuota con il gambo: è una minima, 2 battiti.', seg('h')),
  sc('Come si chiama questa nota?', ['Semiminima', 'Minima', 'Pausa'], 'Testa nera e gambo: semiminima, 1 battito.', seg('q')),
  ri(['h', 'h'], 'Due minime: tocca quando comincia ogni nota'),
  sc('Una minima dura quanto…', ['due semiminime', 'una semiminima', 'quattro semiminime'], 'La minima dura 2 battiti, la semiminima 1.'),
  sc('Quanti battiti ci sono in tutto?', ['4', '3', '5'], 'Un battito, più un battito, più due: fanno 4.', { fig: figRit(['q', 'q', 'h']) }),
  ri(['q', 'q', 'h'], 'Corta, corta, lunga'),
  ab('Abbina la nota alla sua durata', [[seg('q'), '1 battito'], [seg('h'), '2 battiti'], ['Una minima e una semiminima', '3 battiti'], ['Due minime', '4 battiti']])
] },

{ id: 'semibreve', titolo: 'La semibreve', passi: [
  sp('Una nota da quattro battiti', [
    'La <b>semibreve</b> è una testa vuota, senza gambo. Dura 4 battiti.',
    'Suoni una volta e conti: uno, due, tre, quattro.',
    'Se vedi una linea verticale fra le note, per ora non farci caso: separa i gruppi di 4 battiti.'],
    { fig: { k: 'segno', x: 'w' }, audio: rit(['w']) }),
  sc('Come riconosci la semibreve?', ['Testa vuota, senza gambo', 'Testa vuota, con il gambo', 'Testa nera, con il gambo'],
    'È l’unica delle tre senza gambo.'),
  sc('Quanti battiti dura?', ['4 battiti', '2 battiti', '1 battito'], 'Senza gambo e vuota: semibreve, 4 battiti.', seg('w')),
  ri(['w', 'h', 'h'], 'Una lunghissima, poi due lunghe'),
  sc('Il clic segna i battiti. Quale suono è una semibreve?', ['w', 'h', 'q'].map(f => ({ audio: au([['G4', Musica.durata(f)], [null, 4 - Musica.durata(f) || .01]], 110, { clic: true }) })),
    'La semibreve resta per quattro clic.'),
  ab('Abbina ogni segno al suo nome', [[seg('q'), 'Semiminima'], [seg('h'), 'Minima'], [seg('w'), 'Semibreve']]),
  sp('Sempre la metà', [
    'I segni che indicano la durata si chiamano <b>figure</b>.',
    'Ogni figura vale la metà di quella prima: semibreve 4, minima 2, semiminima 1.'],
    { fig: figRit(['w', 'h', 'h', 'q', 'q', 'q', 'q']) }),
  or('Dalla figura più lunga alla più corta', ['Semibreve', 'Minima', 'Semiminima']),
  sc('Quante minime servono per fare una semibreve?', ['Due', 'Quattro', 'Tre'], 'Due battiti più due battiti fanno quattro.'),
  ri(['q', 'q', 'h', 'w'], 'Tutte e tre le figure insieme')
] },

{ id: 'pause', titolo: 'Le pause', passi: [
  sp('Il silenzio si scrive', [
    'Ogni figura ha la sua pausa: dura lo stesso tempo, ma in silenzio.',
    'Questa è la <b>pausa di semiminima</b>: 1 battito di silenzio.'],
    { fig: { k: 'segno', x: 'rq' }, audio: rit(['q', 'rq', 'q', 'rq']) }),
  sc('Che cosa fai quando la incontri?', ['Silenzio per 1 battito', 'Un suono di 1 battito', 'Silenzio per 4 battiti'],
    'È la pausa di semiminima: stessa durata, ma niente suono.', seg('rq')),
  ri(['q', 'rq', 'q', 'rq'], 'Batti le note, conta le pause in silenzio'),
  sp('Un rettangolino seduto', [
    'Questa è la <b>pausa di minima</b>: 2 battiti di silenzio.',
    'È un rettangolino seduto sopra la riga.'],
    { fig: { k: 'segno', x: 'rh' } }),
  ri(['q', 'q', 'rh'], 'Due colpi, poi silenzio fino alla fine'),
  sp('Un rettangolino appeso', [
    'Questa è la <b>pausa di semibreve</b>: 4 battiti di silenzio.',
    'Sta appesa sotto la riga. Pesa di più, per questo pende.'],
    { fig: { k: 'segno', x: 'rw' } }),
  sc('Quanti battiti di silenzio?', ['2 battiti', '1 battito', '4 battiti'], 'È seduta sopra la riga: pausa di minima, 2 battiti.', seg('rh')),
  ab('Abbina ogni pausa al suo silenzio', [[seg('rq'), '1 battito'], [seg('rh'), '2 battiti'], [seg('rw'), '4 battiti']]),
  qualeRitmo(['q', 'rq', 'q', 'q'], [['q', 'q', 'rq', 'q'], ['rq', 'q', 'q', 'q']], 'Il silenzio cade sul secondo battito.'),
  sc('Una pausa di minima dura quanto…', ['due semiminime', 'una semibreve', 'una semiminima'], 'Dura 2 battiti, proprio come la minima.'),
  ri(['h', 'rq', 'q'], 'Lunga, silenzio, corta')
] },

{ id: 'leggere-ritmi', titolo: 'Leggere un ritmo', passi: [
  sp('Conta ad alta voce', [
    'Per non perderti in un ritmo, conta sempre i battiti: uno, due, tre, quattro.',
    'Non smettere di contare mentre una nota lunga sta suonando: è lì che si sbaglia.'],
    { fig: figRit(['h', 'q', 'q'], { conta: true }), audio: rit(['h', 'q', 'q']) }),
  ri(['h', 'q', 'q'], 'Conta e batti'),
  sc('Conti uno, due, tre, quattro. Dove cade la seconda nota?', ['Sul tre', 'Sul due', 'Sul quattro'],
    'La minima occupa l’uno e il due: la nota dopo parte sul tre.', { fig: figRit(['h', 'q', 'q']) }),
  or('Ascolta e metti in ordine le figure', ['Semiminima', 'Semiminima', 'Minima'], { extra: ['Semibreve'], audio: rit(['q', 'q', 'h'], 70) }),
  ri(['q', 'h', 'q'], 'Corta, lunga, corta'),
  qualeRitmo(['h', 'h'], [['q', 'q', 'h'], ['h', 'q', 'q'], ['w']], 'Due note lunghe: la prima sull’uno, la seconda sul tre.'),
  ri(['q', 'q', 'h'], 'Solo a orecchio: ascolta e ripeti', { nascosto: true }),
  sc('Quanti battiti di silenzio ci sono?', ['3', '2', '1', '4'], 'Una pausa da 1 e una da 2: fanno 3.', { fig: figRit(['q', 'rq', 'rh']) }),
  or('Ascolta e metti in ordine', ['Minima', 'Semiminima', 'Pausa di semiminima'], { extra: ['Semibreve'], audio: rit(['h', 'q', 'rq'], 70) }),
  ri(['q', 'q', 'h', 'h', 'rq', 'q'], 'Una riga più lunga: otto battiti')
] }

] },

/* ───────────────────────── 3. LE SETTE NOTE ───────────────────────── */
{ id: 'sette-note', titolo: 'Le sette note', desc: 'I nomi delle note e dove stanno sulla tastiera', livello: 'base', lezioni: [

{ id: 'nomi-note', titolo: 'I nomi delle note', passi: [
  sp('Sette nomi', [
    'Ogni altezza ha un nome. I nomi sono solo sette: <b>Do, Re, Mi, Fa, Sol, La, Si</b>.',
    'Dopo il Si si ricomincia da Do, un po’ più in alto.',
    'Li dobbiamo quasi tutti a Guido d’Arezzo, un monaco di circa mille anni fa.'],
    { fig: tast([], { a: 'C5', nomi: true }), audio: fila(['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'], 110) }),
  or('Metti in ordine le sette note, partendo da Do', ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si']),
  sc('Quale nota viene subito dopo il Mi?', ['Fa', 'Re', 'Sol'], 'Do, Re, Mi, Fa.'),
  ta('Tocca Do, Re, Mi', ['C4', 'D4', 'E4'], { nomi: true }),
  sc('Che cosa viene dopo il Si?', ['Di nuovo Do', 'Un’altra nota nuova', 'La'], 'I nomi sono sette e poi ricominciano.'),
  sc('Quale nota viene subito prima del Sol?', ['Fa', 'La', 'Mi'], 'Mi, Fa, Sol: prima del Sol c’è il Fa.'),
  ta('Tocca Fa, Sol, La, Si', ['F4', 'G4', 'A4', 'B4'], { nomi: true }),
  or('Adesso all’indietro, partendo da Si', ['Si', 'La', 'Sol', 'Fa', 'Mi', 'Re', 'Do']),
  sc('Queste note partono da Do. Che cosa fanno?', ['Salgono verso l’acuto', 'Scendono verso il grave', 'Restano alla stessa altezza'],
    'Do, Re, Mi, Fa, Sol: ogni nota è più acuta di quella prima.', { audio: fila(['C4', 'D4', 'E4', 'F4', 'G4']) }),
  sc('Quale nota manca? La, Si, …, Re', ['Do', 'Mi', 'Sol'], 'Dopo il Si si ricomincia da Do, poi viene il Re.')
] },

{ id: 'tastiera', titolo: 'La tastiera', passi: [
  sp('I tasti neri fanno da guida', [
    'Le sette note sono i tasti bianchi. I tasti neri stanno a gruppi: due, tre, due, tre.',
    'Il <b>Do</b> è il tasto bianco subito a sinistra dei due neri.'],
    { fig: tast(['C4', 'C5'], { a: 'B5' }) }),
  ta('Tocca un Do', ['C4'], { a: 'B5', ottava: true }),
  sp('Il Fa', ['Il <b>Fa</b> è il tasto bianco subito a sinistra dei tre neri.', 'Con Do e Fa ritrovi tutte le altre note.'], { fig: tast(['F4', 'F5'], { a: 'B5' }) }),
  ta('Tocca un Fa', ['F4'], { a: 'B5', ottava: true }),
  sc('Come si chiama il tasto evidenziato?', ['Re', 'Do', 'Mi', 'Fa'], 'Il Re sta proprio in mezzo ai due neri.', { fig: tast(['D4']) }),
  ta('Tocca Do, Re, Mi: sono intorno ai due neri', ['C4', 'D4', 'E4']),
  sc('Dove si trova il Fa?', ['A sinistra dei tre neri', 'A sinistra dei due neri', 'In mezzo ai due neri'], 'A sinistra dei due neri c’è il Do, a sinistra dei tre c’è il Fa.'),
  ta('Tocca Fa, Sol, La, Si: sono intorno ai tre neri', ['F4', 'G4', 'A4', 'B4']),
  sc('Come si chiama questo tasto?', ['Si', 'La', 'Do', 'Sol'], 'Il Si è il tasto bianco subito a destra dei tre neri.', { fig: tast(['B4']) }),
  ab('Abbina la nota al suo posto', [['Do', 'A sinistra dei due neri'], ['Re', 'In mezzo ai due neri'], ['Mi', 'A destra dei due neri'], ['Fa', 'A sinistra dei tre neri'], ['Si', 'A destra dei tre neri']])
] },

{ id: 'ottava', titolo: 'L’ottava', passi: [
  sp('Lo stesso nome, più in alto', [
    'Conta le note da un Do al Do dopo: sono otto. Questa distanza si chiama <b>ottava</b>.',
    'I due Do si somigliano molto: sembrano la stessa nota, una grave e una acuta.'],
    { fig: tast(['C4', 'C5'], { a: 'C5' }), audio: au([['C4', 1.5], ['C5', 1.5], [['C4', 'C5'], 3]]) }),
  ta('Tocca i due Do, prima il più grave', ['C4', 'C5'], { a: 'C5' }),
  sc('Quale coppia è a distanza di un’ottava?', [['C4', 'C5'], ['C4', 'B4'], ['C4', 'F4']].map(c => ({ audio: au([...c.map(n => [n, 1]), [c, 2]]) })),
    'A distanza di ottava le due note si fondono quasi in una sola.'),
  sc('Da un Re al Re successivo c’è…', ['un’ottava', 'un solo tasto', 'una pausa'], 'Quando lo stesso nome torna per la prima volta, la distanza è un’ottava.'),
  ta('Tocca i due Sol, prima il più grave', ['G4', 'G5'], { a: 'B5' }),
  sp('Il Do centrale', [
    'Il Do più vicino al centro del pianoforte si chiama <b>Do centrale</b>.',
    'È il punto di riferimento di tutti: lo ritroverai sullo spartito.',
    'Nei disegni di quest’app lo riconosci dal puntino.'],
    { fig: { k: 'tastiera', da: 'C3', a: 'B4', evid: ['C4'], nomi: false }, audio: una('C4', 3) }),
  ta('Questa volta la tastiera comincia più a sinistra: tocca il Do in mezzo, quello centrale', ['C4'], { da: 'C3', a: 'B4' }),
  sc('Il secondo suono è…', ['la stessa nota un’ottava sotto', 'la stessa nota un’ottava sopra', 'la stessa identica nota'],
    'Il nome è lo stesso, ma il secondo suono è più grave.', { audio: au([['A4', 2], ['A3', 2]]) }),
  sc('Quanti nomi di nota ci sono in tutto?', ['Sette', 'Otto', 'Dieci'], 'L’ottava nota ha di nuovo il nome della prima.'),
  or('Continua oltre il Si, partendo da Sol', ['Sol', 'La', 'Si', 'Do', 'Re'])
] },

{ id: 'trovare-note', titolo: 'Trova le note', passi: [
  sp('Parti da un punto sicuro', [
    'Non serve contare sempre da Do. Trova il punto sicuro più vicino: Do o Fa.',
    'Per il Sol parti dal Fa e fai un passo a destra. Per il Mi parti dal Fa e fai un passo a sinistra.'],
    { fig: tast(['C4', 'F4'], { nomi: true }) }),
  ta('Tocca il Sol', ['G4']),
  ta('Tocca il Mi', ['E4']),
  sc('Come si chiama il tasto evidenziato?', ['La', 'Sol', 'Si', 'Fa'], 'Parti dal Fa e fai due passi a destra: Sol, La.', { fig: tast(['A4']) }),
  ta('Tocca Sol, Mi, Do', ['G4', 'E4', 'C4']),
  sc('Quale nota sta fra Sol e Si?', ['La', 'Fa', 'Do'], 'Sol, La, Si.'),
  ta('L’inizio di “Fra Martino” (tradizionale francese): Do Re Mi Do, due volte', ['C4', 'D4', 'E4', 'C4', 'C4', 'D4', 'E4', 'C4']),
  ta('E continua così: Mi Fa Sol, due volte', ['E4', 'F4', 'G4', 'E4', 'F4', 'G4']),
  sc('Come si chiama il tasto evidenziato?', ['Mi', 'Re', 'Fa', 'Si'], 'Sta subito a destra dei due neri, attaccato al Fa.', { fig: tast(['E4']) }),
  ta('Tocca La, Si, Do: passa oltre il Si', ['A4', 'B4', 'C5'], { da: 'F4', a: 'E5' })
] }

] },

/* ───────────────────────── 4. IL PENTAGRAMMA ───────────────────────── */
{ id: 'pentagramma', titolo: 'Il pentagramma', desc: 'Leggere le note scritte', livello: 'base', lezioni: [

{ id: 'righe-spazi', titolo: 'Righe e spazi', passi: [
  sp('Cinque righe, quattro spazi', [
    'La musica si scrive sul <b>pentagramma</b>: cinque righe e i quattro spazi in mezzo.',
    'Righe e spazi si contano dal basso verso l’alto.',
    'Una nota può stare su una riga, che la attraversa, oppure in uno spazio.'],
    { fig: pent(['E4', 'F4'], { righi: true }) }),
  sc('Quante righe ha il pentagramma?', ['Cinque', 'Quattro', 'Sei'], '“Penta” vuol dire cinque. Gli spazi invece sono quattro.'),
  sc('Dove sta questa nota?', ['Su una riga', 'In uno spazio'], 'La riga le passa in mezzo.', { fig: pent(['G4']) }),
  sc('Questa nota è su una riga o in uno spazio?', ['In uno spazio', 'Su una riga'], 'È infilata fra due righe, senza essere attraversata.', { fig: pent(['A4']) }),
  sc('Qual è la prima riga?', ['Quella più in basso', 'Quella più in alto', 'Quella in mezzo'], 'Si conta sempre dal basso.'),
  sp('Più in alto, più acuto', [
    'La posizione della nota dice la sua altezza.',
    'Più sale sul pentagramma, più il suono è acuto.'],
    { fig: pent(['E4', 'G4', 'B4', 'D5']), audio: fila(['E4', 'G4', 'B4', 'D5']) }),
  sc('Quale nota è più acuta?', ['La seconda', 'La prima', 'Sono uguali'], 'Quella scritta più in alto è la più acuta.', { fig: pent(['F4', 'D5']) }),
  sc('Quale suono corrisponde a queste note?', [['F4', 'A4', 'C5'], ['C5', 'A4', 'F4'], ['A4', 'A4', 'A4']].map(n => ({ audio: fila(n) })),
    'Sul pentagramma le note salgono, quindi il suono sale.', { fig: pent(['F4', 'A4', 'C5']) }),
  sc('Su quale riga sta questa nota?', ['Sulla terza', 'Sulla seconda', 'Sulla quarta'], 'Conta dal basso: uno, due, tre. È la riga di mezzo.', { fig: pent(['B4']) }),
  sc('Queste note…', ['scendono', 'salgono', 'restano alla stessa altezza'], 'Ogni nota è scritta più in basso di quella prima.', { fig: pent(['E5', 'C5', 'A4', 'F4']) })
] },

{ id: 'chiave-sol', titolo: 'La chiave di sol', passi: [
  sp('La chiave che apre il pentagramma', [
    'Il segno grande all’inizio è la <b>chiave di sol</b>. Dice dove sta il Sol.',
    'Il suo ricciolo gira intorno alla seconda riga: una nota su quella riga è un Sol.'],
    { fig: pent(['G4'], { nomi: true, righi: true, evid: [0] }), audio: una('G4', 3) }),
  sc('Su quale riga sta il Sol?', ['Sulla seconda', 'Sulla prima', 'Sulla terza'], 'Il ricciolo della chiave gira proprio lì.'),
  pi('G4'),
  sp('Un passo alla volta', [
    'Dal Sol scendi di un gradino, nello spazio sotto: è il Fa.',
    'Ancora un gradino, sulla prima riga: è il Mi. Riga, spazio, riga: sempre la nota accanto.'],
    { fig: pent(['G4', 'F4', 'E4'], { nomi: true }), audio: fila(['G4', 'F4', 'E4']) }),
  le(['E4', 'F4', 'G4'], ['Mi', 'Fa', 'Sol']),
  pi(['E4', 'F4']),
  sc('Quale nota sta sulla prima riga?', ['Mi', 'Fa', 'Sol'], 'Prima riga Mi, primo spazio Fa, seconda riga Sol.'),
  riga(['G4', 'E4', 'F4'], ['Do', 'Si']),
  le(['E4', 'F4', 'G4'], ['Mi', 'Fa', 'Sol']),
  sc('Quale suono corrisponde a queste note?', [['E4', 'F4', 'G4'], ['G4', 'F4', 'E4'], ['E4', 'G4', 'E4']].map(n => ({ audio: fila(n) })),
    'Mi, Fa, Sol: tre note in salita, una accanto all’altra.', { fig: pent(['E4', 'F4', 'G4']) }),
  pi(['E4', 'F4', 'G4'])
] },

{ id: 'da-do-a-sol', titolo: 'Da Do a Sol', passi: [
  sp('Sotto la prima riga', [
    'Sotto la prima riga c’è il Re, appeso.',
    'Ancora più giù c’è il Do centrale. Le righe sono finite, così gli si disegna una lineetta: è il <b>taglio addizionale</b>.'],
    { fig: pent(['C4', 'D4', 'E4', 'F4', 'G4'], { nomi: true }), audio: fila(['C4', 'D4', 'E4', 'F4', 'G4']) }),
  le(['C4', 'D4'], ['Do', 'Re', 'Mi', 'Fa']),
  pi(['C4', 'D4']),
  sc('Perché il Do centrale ha una lineetta?', ['Sta sotto le cinque righe', 'Dura più a lungo', 'Va suonato più forte'],
    'Il taglio addizionale è un pezzetto di riga in più, dove serve.'),
  le(['C4', 'D4', 'E4', 'F4', 'G4']),
  riga(['C4', 'E4', 'G4', 'E4'], ['Re', 'Fa']),
  pi(['C4', 'D4', 'E4', 'F4', 'G4']),
  riga(['E4', 'E4', 'F4', 'G4', 'G4', 'F4', 'E4', 'D4'], undefined, 'È l’inizio dell’“Inno alla gioia” di Beethoven (1824). Leggi le note'),
  ta('Ora suonalo: guarda le note e tocca i tasti', ['E4', 'E4', 'F4', 'G4', 'G4', 'F4', 'E4', 'D4'], { a: 'G4', fig: pent(['E4', 'E4', 'F4', 'G4', 'G4', 'F4', 'E4', 'D4']) }),
  le(['C4', 'D4', 'E4', 'F4', 'G4'])
] },

{ id: 'fino-a-do', titolo: 'Fino al Do acuto', passi: [
  sp('Tre note più su', [
    'Sopra il Sol si continua a salire: La nel secondo spazio, Si sulla terza riga, Do nel terzo spazio.',
    'Questo Do è un’ottava sopra il Do centrale.'],
    { fig: pent(['G4', 'A4', 'B4', 'C5'], { nomi: true }), audio: fila(['G4', 'A4', 'B4', 'C5']) }),
  le(['A4', 'B4'], ['La', 'Si', 'Sol', 'Do']),
  pi(['A4', 'B4', 'C5']),
  sc('Quale nota sta sulla riga di mezzo?', ['Si', 'Sol', 'La', 'Re'], 'La terza riga è quella del Si.'),
  riga(['G4', 'B4', 'A4', 'C5'], ['Fa', 'Mi']),
  le(['G4', 'A4', 'B4', 'C5'], ['Sol', 'La', 'Si', 'Do']),
  sc('Due Do. Che distanza c’è fra loro?', ['Un’ottava', 'Un solo passo', 'Nessuna: sono lo stesso suono'], 'Stesso nome, ma il secondo è più acuto di un’ottava.', { fig: pent(['C4', 'C5']), audio: fila(['C4', 'C5'], 60) }),
  pi(['C4', 'G4', 'C5']),
  riga(['C5', 'A4', 'F4', 'D4'], ['Si', 'Sol']),
  le(['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'])
] },

{ id: 'fino-a-fa', titolo: 'Tutto il pentagramma', passi: [
  sp('Le ultime tre', [
    'Re sulla quarta riga, Mi nel quarto spazio, Fa sulla quinta riga.',
    'Con queste hai riempito tutto il pentagramma.'],
    { fig: pent(['C5', 'D5', 'E5', 'F5'], { nomi: true }), audio: fila(['C5', 'D5', 'E5', 'F5']) }),
  le(['D5', 'E5', 'F5'], ['Re', 'Mi', 'Fa', 'Do']),
  pi(['D5', 'E5', 'F5']),
  sp('Due file da ricordare', [
    'Negli spazi, dal basso: <b>Fa, La, Do, Mi</b>.',
    'Sulle righe, dal basso: <b>Mi, Sol, Si, Re, Fa</b>.'],
    { fig: pent(['F4', 'A4', 'C5', 'E5'], { nomi: true }) }),
  or('Le note negli spazi, dal basso', ['Fa', 'La', 'Do', 'Mi'], { extra: ['Sol'] }),
  or('Le note sulle righe, dal basso', ['Mi', 'Sol', 'Si', 'Re', 'Fa'], { extra: ['La'] }),
  le(['F4', 'A4', 'C5', 'E5'], ['Fa', 'La', 'Do', 'Mi']),
  pi(['E4', 'G4', 'B4', 'D5', 'F5']),
  sc('Il Fa del primo spazio e il Fa della quinta riga sono…', ['a un’ottava di distanza', 'lo stesso suono', 'due note vicine'], 'Stesso nome, ma il secondo è un’ottava più acuto.'),
  riga(['F5', 'D5', 'B4', 'G4', 'E4'], ['La', 'Do']),
  le(['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F5'])
] }

] },

/* ───────────────────────── 5. BATTUTE E TEMPO ───────────────────────── */
{ id: 'battute', titolo: 'Battute e tempo', desc: 'Come si organizzano i battiti', livello: 'base', lezioni: [

{ id: 'battuta', titolo: 'La battuta', passi: [
  sp('Battiti a gruppi', [
    'I battiti si raccolgono in gruppi uguali. Ogni gruppo è una <b>battuta</b>.',
    'Fra una battuta e l’altra c’è una linea verticale: la <b>stanghetta</b>.',
    'Il primo battito di ogni gruppo è un po’ più forte: è l’<b>accento</b>.'],
    { fig: figRit(Array(8).fill('q'), { conta: true }), audio: accenti(4, 8, 100) }),
  sc('A che cosa serve la stanghetta?', ['A separare le battute', 'A fare silenzio', 'A suonare più forte'], 'È solo un confine: non si suona e non dura niente.'),
  sp('Quattro quarti', [
    'All’inizio della musica trovi due numeri, uno sopra l’altro: è il <b>tempo</b>.',
    'Il numero sopra dice quanti battiti ha ogni battuta. Il 4 sotto dice che un battito vale una semiminima.',
    '<b>4/4</b> si legge “quattro quarti”: quattro battiti per battuta.']),
  sc('In 4/4, quanti battiti ha ogni battuta?', ['Quattro', 'Due', 'Otto'], 'Lo dice il numero sopra.'),
  ri(['q', 'q', 'q', 'q', 'h', 'h'], 'Due battute di 4/4'),
  sc('Quante battute vedi?', ['Due', 'Una', 'Tre', 'Cinque'], 'La stanghetta in mezzo divide il ritmo in due gruppi da quattro battiti.', { fig: figRit(['h', 'h', 'q', 'q', 'h']) }),
  sc('Quali figure riempiono giusto una battuta di 4/4?', ['Una minima e due semiminime', 'Due minime e una semiminima', 'Tre semiminime', 'Una semibreve e una minima'],
    'Due battiti, più uno, più uno: fanno quattro.'),
  sc('In quale suono l’accento torna ogni quattro battiti?', [4, 3, 2].map(n => ({ audio: accenti(n, 12, 130) })), 'Conta da un colpo forte al successivo.'),
  sc('Battuta di 4/4: c’è una minima, poi una semiminima. Quanto manca?', ['Un battito', 'Due battiti', 'Niente'], 'Due più uno fa tre: per arrivare a quattro manca un battito.'),
  ri(['h', 'q', 'q', 'w'], 'Altre due battute')
] },

{ id: 'tre-e-due', titolo: 'Tre quarti e due quarti', passi: [
  sp('Tre quarti', [
    'In <b>3/4</b> ogni battuta ha tre battiti: forte, piano, piano.',
    'È il tempo del <b>valzer</b>, un ballo che gira in tondo.'],
    { fig: figRit(['q', 'q', 'q', 'q', 'q', 'q'], { tempo: '3/4', conta: true }), audio: accenti(3, 12, 130) }),
  sc('In 3/4, ogni quanti battiti torna l’accento?', ['Ogni tre', 'Ogni quattro', 'Ogni due'], 'L’accento cade sul primo battito di ogni battuta.'),
  ri(['q', 'q', 'q', 'h', 'q'], 'Due battute di 3/4: conta fino a tre', { tempo: '3/4' }),
  sp('Due quarti', [
    'In <b>2/4</b> ogni battuta ha due battiti: forte, piano.',
    'È il passo di una marcia: sinistro, destro.'],
    { fig: figRit(['q', 'q', 'q', 'q'], { tempo: '2/4', conta: true }), audio: accenti(2, 8, 110) }),
  sc('Che tempo senti?', ['3/4', '2/4'], 'Un colpo forte e due piano: gruppi di tre.', { audio: accenti(3, 12, 130) }),
  sc('Conta fra un colpo forte e l’altro. Che tempo è?', ['2/4', '3/4'], 'Un colpo forte e uno piano: gruppi di due.', { audio: accenti(2, 12, 120) }),
  ri(['q', 'q', 'h'], 'Due battute di 2/4', { tempo: '2/4' }),
  sc('Quale figura riempie da sola una battuta di 2/4?', ['La minima', 'La semibreve', 'La semiminima'], 'La minima dura due battiti.'),
  sc('Una battuta contiene una minima e una semiminima, e basta. Che tempo è?', ['3/4', '4/4', '2/4'], 'Due battiti più uno fanno tre.'),
  ab('Abbina', [['2/4', 'Una marcia'], ['3/4', 'Un valzer'], ['4/4', 'Quattro battiti per battuta']])
] },

{ id: 'crome', titolo: 'Le crome', passi: [
  sp('Mezzo battito', [
    'La <b>croma</b> dura mezzo battito: in un battito ce ne stanno due.',
    'Da sola ha una codina sul gambo. In coppia, le codine diventano una barra che le unisce.'],
    { fig: figRit(['q', 'e', 'e', 'q', 'q']), audio: rit(['q', 'e', 'e', 'q', 'q'], 70) }),
  sc('Quanto dura questa figura?', ['Mezzo battito', 'Un battito', 'Due battiti'], 'La codina ti dice che è una croma: mezzo battito.', seg('e')),
  sp('Conta con la “e”', [
    'Per le crome si conta così: uno e, due e, tre e, quattro e.',
    'I numeri cadono sul battito, le “e” esattamente a metà strada.'],
    { fig: figRit(Array(8).fill('e'), { conta: true }), audio: rit(Array(8).fill('e'), 70) }),
  ri(['q', 'q', 'e', 'e', 'q'], 'Due corte in mezzo: uno, due, tre e, quattro'),
  sc('Quante crome durano quanto una semiminima?', ['Due', 'Una', 'Quattro'], 'Mezzo battito più mezzo battito fa un battito.'),
  ri(['e', 'e', 'q', 'e', 'e', 'q'], 'Uno e, due, tre e, quattro'),
  qualeRitmo(['e', 'e', 'q', 'q', 'q'], [['q', 'q', 'q', 'e', 'e'], ['q', 'e', 'e', 'q', 'q']], 'Le due note veloci sono all’inizio.', 75),
  sc('Quante crome riempiono una battuta di 4/4?', ['Otto', 'Quattro', 'Sei'], 'Quattro battiti, due crome per battito.'),
  ab('Abbina la figura alla durata', [[seg('e'), 'Mezzo battito'], [seg('q'), '1 battito'], [seg('h'), '2 battiti'], [seg('w'), '4 battiti']]),
  ri(['q', 'e', 'e', 'h'], 'Solo a orecchio: ascolta e ripeti', { nascosto: true })
] },

{ id: 'punto', titolo: 'Il punto di valore', passi: [
  sp('Un puntino che allunga', [
    'Un punto a destra della nota la allunga della metà. È il <b>punto di valore</b>.',
    'Una minima dura 2. La <b>minima puntata</b> dura 2 più 1, cioè 3.'],
    { fig: figRit(['h.', 'q'], { conta: true }), audio: rit(['h.', 'q']) }),
  sc('Quanto dura una minima puntata?', ['3 battiti', '2 battiti e mezzo', '4 battiti'], 'Due battiti, più la metà di due: tre.'),
  ri(['h.', 'q'], 'Tre battiti e uno'),
  sc('Quanto aggiunge il punto?', ['La metà della nota', 'Sempre un battito', 'Il doppio della nota'], 'Dipende dalla nota: su una minima aggiunge 1, su una semiminima mezzo.'),
  ri(['h.', 'q', 'q', 'q'], 'In 3/4 la minima puntata riempie la battuta', { tempo: '3/4' }),
  sp('Semiminima puntata', [
    'Una semiminima dura 1. Con il punto dura 1 e mezzo.',
    'Di solito la segue una croma, che completa il secondo battito. Conta “uno e due e”: la croma cade sull’ultima “e”.'],
    { fig: figRit(['q.', 'e', 'h'], { conta: true }), audio: rit(['q.', 'e', 'h'], 70) }),
  sc('Una semiminima puntata e una croma fanno…', ['2 battiti', '1 battito e mezzo', '3 battiti'], 'Uno e mezzo, più mezzo: due.'),
  ri(['q.', 'e', 'q', 'q'], 'La croma cade sulla “e” del due', { bpm: 60 }),
  qualeRitmo(['q.', 'e', 'h'], [['q', 'q', 'h'], ['h', 'q.', 'e']], 'La prima nota si allunga e la seconda è breve, subito prima del tre.', 70),
  or('Dalla più corta alla più lunga', ['Croma', 'Semiminima', 'Semiminima puntata', 'Minima', 'Minima puntata', 'Semibreve'])
] },

{ id: 'riga-vera', titolo: 'Leggi una riga vera', passi: [
  sp('Tutto insieme', [
    'Ora puoi leggere tutto: la chiave, il tempo, l’altezza e la durata delle note.',
    'Si legge da sinistra a destra, come un libro. Questo è l’“Inno alla gioia” di Beethoven.'],
    { fig: pent(['E4', 'E4', 'F4', 'G4', 'G4', 'F4', 'E4', 'D4'].map(n => [n, 'q']), { tempo: '4/4' }), audio: fila(['E4', 'E4', 'F4', 'G4', 'G4', 'F4', 'E4', 'D4'], 100) }),
  sc('Quale nota dura di più?', ['Il Do', 'Il Sol', 'Il Mi'], 'L’ultima ha la testa vuota: è una minima, sul Do.', { fig: pent([['G4', 'q'], ['E4', 'q'], ['C4', 'h']], { tempo: '4/4' }) }),
  riga([['A4', 'h'], ['F4', 'q'], ['D4', 'q']], ['Sol', 'Do']),
  sc('Quale suono corrisponde alla riga?',
    [[['C4', 1], ['E4', 1], ['G4', 2]], [['G4', 1], ['E4', 1], ['C4', 2]], [['C4', 2], ['E4', 1], ['G4', 1]]].map(s => ({ audio: au(s, 80, { clic: true }) })),
    'Guarda due cose: le note salgono e la più lunga è l’ultima.', { fig: pent([['C4', 'q'], ['E4', 'q'], ['G4', 'h']], { tempo: '4/4' }) }),
  sp('Ancora una pausa', ['Anche la croma ha la sua pausa: la <b>pausa di croma</b>, mezzo battito di silenzio.', 'Qui il silenzio cade sul due e la nota arriva sulla “e”.'],
    { fig: figRit(['q', 're', 'e', 'q', 'q']), audio: rit(['q', 're', 'e', 'q', 'q'], 65) }),
  ri(['q', 're', 'e', 'q', 'q'], 'Sul due c’è silenzio: batti sulla “e”', { bpm: 60 }),
  sc('Che cosa ti dice se una nota è acuta o grave?', ['La sua posizione sul pentagramma', 'La forma della testa', 'La stanghetta'], 'Più è scritta in alto, più è acuta.'),
  sc('Che cosa ti dice quanto dura una nota?', ['La sua forma', 'La sua posizione sul pentagramma', 'La chiave'], 'Testa piena o vuota, gambo, codina, punto: è la forma a dare la durata.'),
  ab('Ripassa le parole di quest’unità', [['Battuta', 'Un gruppo di battiti'], ['Stanghetta', 'Il confine fra due gruppi'], ['Accento', 'Il primo battito, più forte'], ['Punto di valore', 'Allunga la nota della metà']]),
  ta('Leggi e suona: è “Ah! vous dirai-je, maman”, tradizionale francese', ['C4', 'C4', 'G4', 'G4', 'A4', 'A4', 'G4'], { fig: pent([['C4', 'q'], ['C4', 'q'], ['G4', 'q'], ['G4', 'q'], ['A4', 'q'], ['A4', 'q'], ['G4', 'h']], { tempo: '4/4' }) }),
  ri(['e', 'e', 'q', 'h', 'q.', 'e', 'h'], 'Per finire, due battute con tutto quello che sai', { bpm: 65 })
] }

] }

] });
}
