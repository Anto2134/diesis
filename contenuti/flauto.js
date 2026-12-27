/* Flauto dolce soprano: dal primo Si ai brani interi. Le note si scrivono da C4 a A5 (il suono reale è un'ottava sopra, ci pensa l'app) */
{
const sp = (titolo, testo, x) => ({ t: 'spiega', titolo, testo, ...x });
const sc = (d, opz, perche, x) => ({ t: 'scelta', d, opz, perche, ...x });
const ab = (d, coppie, x) => ({ t: 'abbina', d, coppie, ...x });
const or = (d, giusto, x) => ({ t: 'ordina', d, giusto, ...x });
const pr = (titolo, testo, ok, errori, sec, x) => ({ t: 'pratica', titolo, testo, ok, errori, sec, ...x });
const ri = (d, figure, bpm, perche, x) => ({ t: 'ritmo', d, figure, bpm, ascolta: true, perche, ...x });
const fo = (n, perche, d) => ({ t: 'fori', n, perche, ...(d ? { d } : {}) });
const ti = (n, titolo, testo, ok, errori, x) => ({ t: 'tieni', n, sec: 3, titolo, testo, ok, errori, ...x });
const le = (nota, opz) => ({ t: 'leggi', nota, chiave: 'sol', ...(opz ? { opz } : {}) });
const pi = nota => ({ t: 'piazza', nota, chiave: 'sol' });

/* Le melodie si scrivono così: 'B4 A4*2 | ...' (* = battiti, | = battuta) */
const voci = s => s.split(/[\s|]+/).filter(Boolean).map(x => { const [n, b] = x.split('*'); return [n === '-' ? null : n, +(b || 1)]; });
const son = (s, bpm = 80, x) => ({ seq: voci(s), bpm, strum: 'flauto', ...x });
const au = (s, bpm, x) => ({ audio: son(s, bpm, x) });
/* k = quanto suona davvero ogni nota: .35 staccato, 1.2 legato (le note si toccano). Più valori: si alternano */
const art = (s, bpm, ...k) => ({ seq: voci(s).map(([n, b], i) => [n, b, 1, b * k[i % k.length]]), bpm, strum: 'flauto' });
const su = (titolo, s, bpm, testo, brano, x) => ({ t: 'suona', strum: 'flauto', titolo, seq: voci(s), bpm, testo, brano, ...x });

const FIG = { 4: 'w', 3: 'h.', 2: 'h', 1.5: 'q.', 1: 'q', .5: 'e' };
const fl = n => ({ fig: { k: 'flauto', n } });
const muto = n => ({ fig: { k: 'flauto', n, muto: true } });
const chiusi = fori => ({ fig: { k: 'flauto', fori } });
const righe = (note, x) => ({ fig: { k: 'pentagramma', chiave: 'sol', note, nomi: true, ...x } });
/* pentagramma con le durate, da una melodia; senza nomi per le domande */
const rigo = (s, x) => ({ fig: { k: 'pentagramma', chiave: 'sol', tempo: '4/4', note: voci(s).map(([n, b]) => [n, FIG[b]]), ...x } });
const rit = (figure, x) => ({ fig: { k: 'ritmo', tempo: '4/4', figure, conta: true, ...x } });
const clic = (bpm, bar = 4) => ({ metro: { bpm, bar } });

const ES = 'Esercizio originale';
const BEET = 'Ludwig van Beethoven, tema dalla Nona sinfonia (1824)';
const LUN = 'Melodia popolare francese';
const MARY = 'Canzone popolare americana dell’Ottocento';
const HANS = 'Melodia popolare tedesca';
const PIER = 'James Lord Pierpont, 1857';
const MAC = 'Canzone popolare americana, “Old MacDonald Had a Farm”';
const MAMA = 'Melodia popolare francese del Settecento';
const TEMP = '“Tempus adest floridum”, dalla raccolta Piae Cantiones (1582)';
const HOT = 'Canto popolare inglese';
const MART = 'Canone popolare francese, “Frère Jacques”';
const LIG = 'Attribuita a Sant’Alfonso Maria de’ Liguori, Settecento';

const AGNELLINO = 'B4 A4 G4 A4 | B4 B4 B4*2 | A4 A4 A4*2 | B4 B4 B4*2 | B4 A4 G4 A4 | B4 B4 B4 B4 | A4 A4 B4 A4 | G4*4';
const LUNA = 'G4 G4 G4 A4 | B4*2 A4*2 | G4 B4 A4 A4 | G4*4';
const HANS1 = 'D5 B4 B4*2 | C5 A4 A4*2 | G4 A4 B4 C5 | D5 D5 D5*2 | D5 B4 B4*2 | C5 A4 A4*2 | G4 B4 D5 D5 | G4*4';
const HANS2 = 'A4 A4 A4 A4 | A4 B4 C5*2 | B4 B4 B4 B4 | B4 C5 D5*2 | D5 B4 B4*2 | C5 A4 A4*2 | G4 B4 D5 D5 | G4*4';
/* Inno in Sol: F1 e F2 con il ritmo semplificato, V1 e V2 con quello vero, CENTRO = terza frase */
const INIZIO = 'B4 B4 C5 D5 | D5 C5 B4 A4 | G4 G4 A4 B4 | ';
const F1 = INIZIO + 'B4*2 A4*2', F2 = INIZIO + 'A4*2 G4*2';
const V1 = INIZIO + 'B4*1.5 A4*.5 A4*2', V2 = INIZIO + 'A4*1.5 G4*.5 G4*2';
const CENTRO = 'A4 A4 B4 G4 | A4 B4*.5 C5*.5 B4 G4 | A4 B4*.5 C5*.5 B4 A4 | G4 A4 D4*2';
const JINGLE = 'B4 B4 B4*2 | B4 B4 B4*2 | B4 D5 G4 A4 | B4*4 | C5 C5 C5 C5 | C5 B4 B4 B4 | D5 D5 C5 A4 | G4*4';
const FATTORIA = 'G4 G4 G4 D4 | E4 E4 D4*2 | B4 B4 A4 A4 | G4*4 | G4 G4 G4 D4 | E4 E4 D4*2 | B4 B4 A4 A4 | G4*4';
const SCALA = 'C4 D4 E4 F4 | G4 A4 B4 C5';
const MAMAN = 'C4 C4 G4 G4 | A4 A4 G4*2 | F4 F4 E4 E4 | D4 D4 C4*2';
const MAMANG = 'G4 G4 D5 D5 | E5 E5 D5*2 | C5 C5 B4 B4 | A4 A4 G4*2';
const MAMANG2 = 'D5 D5 C5 C5 | B4 B4 A4*2 | D5 D5 C5 C5 | B4 B4 A4*2';
const TEMPUS1 = 'G4 G4 G4 A4 | G4 G4 D4*2 | E4 D4 E4 F#4 | G4*2 G4*2';
const TEMPUS2 = 'D5 C5 B4 A4 | B4 A4 G4*2 | E4 D4 E4 F#4 | G4*2 G4*2 | D4 D4 E4 F#4 | G4 G4 A4*2 | D5 C5 B4 A4 | G4*2 C5*2 | G4*4';
const CROSS = 'B4 A4 G4*2 | B4 A4 G4*2 | G4*.5 G4*.5 G4*.5 G4*.5 A4*.5 A4*.5 A4*.5 A4*.5 | B4 A4 G4*2';
const MARTINO1 = 'F4 G4 A4 F4 | F4 G4 A4 F4 | A4 Bb4 C5*2 | A4 Bb4 C5*2';
const MARTINO2 = 'C5*.5 D5*.5 C5*.5 Bb4*.5 A4 F4 | C5*.5 D5*.5 C5*.5 Bb4*.5 A4 F4 | F4 C4 F4*2 | F4 C4 F4*2';
const VALZER = 'G4*2 B4 | D5*3 | C5*2 A4 | B4*3 | G4*2 B4 | A4*2 F#4 | G4*3 | G4*3';
const INNOACUTO = 'E5 E5 F5 G5 | G5 F5 E5 D5 | C5 C5 D5 E5 | E5*1.5 D5*.5 D5*2 | E5 E5 F5 G5 | G5 F5 E5 D5 | C5 C5 D5 E5 | D5*1.5 C5*.5 C5*2';
/* 6/8 in Sol. La prima battuta è un'introduzione nostra: così la nota in levare cade al suo posto */
const STELLE_A = 'D5 E5*.5 D5 C5*.5 | C5*.5 B4 B4 A4*.5 | B4*.5 C5*.5 D5*.5 D5*.5 C5*.5 B4*.5 | A4*1.5 A4 B4*.5';
const STELLE_B = 'A4 B4*.5 C5 B4*.5 | A4*1.5 E5 E5*.5 | D5*.5 E5*.5 D5*.5 C5*.5 B4*.5 A4*.5 | ';
const STROFA = `D5*1.5 D5 D5*.5 | ${STELLE_A} | ${STELLE_B}B4*1.5 B4 B4*.5 | ${STELLE_B}G4*1.5 G4*1.5`;
const RITORNELLO = 'C5 C5*.5 A4*.5 B4*.5 C5*.5 | B4 B4*.5 B4*.5 C5*.5 D5*.5 | C5 C5*.5 A4*.5 B4*.5 C5*.5 | B4*1.5 B4 A4*.5 | B4*.5 C5*.5 D5*.5 D5*.5 C5*.5 B4*.5 | A4*1.5 A4 B4*.5 | A4 B4*.5 C5 B4*.5 | A4*1.5 E5*1.5 | D5*.5 E5*.5 D5*.5 C5*.5 B4*.5 A4*.5 | G4*1.5 G4*1.5';

Corsi.aggiungi({ id: 'flauto', unita: [

/* ───────────────────────── 1. IL PRIMO SUONO ───────────────────────── */
{ id: 'primo-suono', titolo: 'Il primo suono', desc: 'Le parti del flauto, come si tiene, il soffio e la prima nota', livello: 'base', lezioni: [

{ id: 'parti', titolo: 'Le parti del flauto', passi: [
  sp('Un tubo, otto fori', [
    'Il <b>flauto dolce</b> è un tubo con dei fori. Tu soffi in cima e le dita scelgono la nota, una alla volta.',
    'In queste lezioni usiamo il <b>soprano</b>, quello della scuola: è lungo poco più di 30 centimetri. Senti la sua voce.'], au('G4 A4 B4 C5 | D5*2 B4*2 | C5 B4 A4 B4 | G4*4', 96)),
  sp('Testa, corpo, piede', [
    'In alto c’è la <b>testa</b>. Finisce con l’<b>imboccatura</b>, dove appoggi le labbra. L’apertura poco sotto si chiama <b>finestra</b>: il suono nasce lì.',
    'In mezzo c’è il <b>corpo</b>, con quasi tutti i fori. In fondo c’è il <b>piede</b>, con l’ultimo.',
    'Alcuni flauti si smontano in due o tre pezzi, altri sono un pezzo unico. Le parti sono le stesse.'], chiusi('')),
  ab('Che cosa c’è in ogni parte?', [['Imboccatura', 'ci appoggi le labbra'], ['Finestra', 'lì nasce il suono'], ['Corpo', 'ha quasi tutti i fori'], ['Piede', 'ha l’ultimo foro']]),
  sp('Contare i fori', [
    'Davanti ci sono <b>sette fori</b>, contati dall’alto. Dietro ce n’è uno solo: è il <b>foro del pollice</b>.',
    'Spesso il 6 e il 7 sono doppi: due forellini vicini, che si chiudono con un dito solo.',
    'Nei disegni un foro colorato è <b>chiuso</b>, uno bianco è <b>aperto</b>.'], chiusi('012')),
  sc('Quanti fori ci sono davanti? Un foro doppio conta uno', ['Sette', 'Otto', 'Nove'],
    'Sette davanti e uno dietro, per il pollice: in tutto otto.'),
  sc('Quali fori davanti sono chiusi in questo disegno?', ['1, 2 e 3', '4, 5, 6 e 7', 'Tutti', 'Nessuno'],
    'I fori colorati sono chiusi, quelli bianchi sono aperti.', chiusi('0123')),
  pr('Toccalo pezzo per pezzo', [
    'Se il tuo flauto si smonta, uniscilo <b>girando</b> piano, senza forzare. La finestra e i fori davanti stanno in fila, dalla stessa parte.',
    'Se il piede è un pezzo a sé, giralo appena verso destra: il mignolo ci arriva meglio.',
    'Poi di’ a voce e tocca: imboccatura, finestra, i sette fori uno per uno, il foro del pollice.'],
    ['Trovi il foro dietro senza girare il flauto per cercarlo.'],
    ['Spingere i pezzi dritti, senza girare: si rovinano.', 'Infilare qualcosa nella finestra: il suo bordo è delicato.'], 60),
  or('Metti in ordine, partendo da dove soffi', ['Imboccatura', 'Finestra', 'Foro 1', 'Foro 7'],
    { perche: 'I fori si contano dall’alto: l’1 è vicino alla bocca, il 7 è in fondo.' }),
  sc('Che cosa non va mai coperto mentre suoni?', ['La finestra', 'Il foro del pollice', 'Il foro 1'],
    'Il suono nasce nella finestra: se la copri, si spegne.')
] },

{ id: 'tenerlo', titolo: 'Come si tiene', passi: [
  sp('La sinistra sta in alto', [
    'La mano <b>sinistra</b> sta sopra, vicino alla bocca. Vale per tutti, anche per chi è mancino: il flauto è costruito così.',
    'Il pollice sinistro chiude il foro dietro. Indice, medio e anulare chiudono i fori <b>1, 2 e 3</b>.',
    'Il mignolo sinistro non lavora: resta in aria, rilassato.'], chiusi('0123')),
  sp('La destra sta sotto', [
    'Indice, medio, anulare e mignolo della mano <b>destra</b> hanno i fori <b>4, 5, 6 e 7</b>.',
    'Il pollice destro sta dietro, più o meno all’altezza dei fori 4 e 5. Non chiude niente: <b>regge</b> il flauto.'], chiusi('4567')),
  ab('Quale dito chiude il foro?', [['Foro 1', 'indice sinistro'], ['Foro 3', 'anulare sinistro'], ['Foro 4', 'indice destro'], ['Foro 7', 'mignolo destro']],
    { perche: 'Sinistra: 1, 2, 3 e il foro dietro. Destra: 4, 5, 6 e 7.' }),
  pr('In posizione', [
    'Schiena dritta, spalle basse. Il flauto scende in diagonale davanti a te, né attaccato al petto né dritto in avanti.',
    'Posa tutte le dita, senza soffiare. I fori si chiudono con il <b>polpastrello</b>, la parte morbida del dito. Poi togli le mani, scuotile e ricomincia, cinque volte.',
    'L’app non vede le tue mani: qui il controllo è tuo. Se senti dolore a mani, polsi o collo, fermati e riposa.'],
    ['Quando alzi le dita, su ogni polpastrello c’è il segno rotondo del foro.'],
    ['Mettere la destra in alto: poi va reimparato tutto.', 'Stringere forte: basta il peso delle dita.'], 60),
  sc('Quale mano sta più vicina alla bocca?', ['La sinistra', 'La destra', 'Quella con cui scrivi'],
    'Sinistra in alto e destra in basso, per tutti.'),
  sp('Le labbra', [
    'Appoggia l’imboccatura sul labbro di sotto e chiudi le labbra intorno, morbide.',
    'In bocca entra solo la punta. I denti non la toccano.'],
    { ok: ['L’aria non scappa dagli angoli della bocca.'], errori: ['Mordere l’imboccatura: si rovina, e il suono si irrigidisce.'] }),
  sc('Come si tiene l’imboccatura?', ['Fra le labbra, solo la punta', 'Fra i denti, ben stretta', 'Tutta dentro la bocca'],
    'Le labbra bastano: i denti restano fuori dal gioco.'),
  sc('Quale mano chiude questi fori?', ['La destra', 'La sinistra'],
    'I fori dal 4 al 7 sono della mano destra.', chiusi('4567')),
  sc('A che cosa serve il pollice destro?', ['Regge il flauto da dietro', 'Chiude il foro dietro', 'Chiude il foro 7'],
    'Il foro dietro è del pollice sinistro; il destro fa da sostegno.')
] },

{ id: 'soffio', titolo: 'Il soffio e la lingua', passi: [
  sp('Pochissimo fiato', [
    'Soffia come per appannare un vetro, ma con un filo d’aria più sottile. Il soffio resta <b>uguale</b> dall’inizio alla fine.',
    'Se spingi, la nota sale. Se spingi ancora, fischia.',
    'Se ti gira la testa stai usando troppo fiato: fermati e respira normalmente finché passa.'], au('B4*6', 60)),
  pr('Il soffio sul palmo', [
    'Senza flauto. Metti il palmo a una spanna dalla bocca.',
    'Segui il cerchio: mentre si allarga prendi aria con calma, mentre si stringe soffia piano sul palmo.'],
    ['L’aria sul palmo è uguale fino alla fine.'],
    ['Gonfiare le guance.', 'Alzare le spalle quando prendi aria.'], 54, { respiro: [3, 0, 6] }),
  sp('Comincia la lingua', [
    'La nota non parte con una spinta di fiato: parte con la <b>lingua</b>.',
    'Di’ “tu” sottovoce. La punta della lingua tocca dietro i denti di sopra e si stacca: l’aria parte subito, pulita.',
    'È il <b>colpo di lingua</b>: se ne fa uno per ogni nota. Se “tu” ti viene duro, prova con “du”.'], au('B4 B4 B4 B4*2', 70)),
  sc('Che cosa fa cominciare bene una nota?', ['Un colpo di lingua', 'Un soffio più forte', 'Un colpo delle dita'],
    'La lingua si stacca e l’aria parte subito, senza bisogno di spingere.'),
  pr('Tu, tu, tu, tu', [
    'Ancora senza flauto. Prendi aria una volta sola e di’ quattro “tu” senza voce, uno per ogni clic.',
    'Il clic regolare è il <b>metronomo</b>. Lo spazio fra un clic e l’altro è un <b>battito</b>.'],
    ['Quattro “tu” con un soffio solo.', 'Sono tutti uguali.'],
    ['Riprendere aria a ogni “tu”.', 'Dire “fu”: così la lingua non lavora e la nota parte molle.'], 45, clic(60)),
  sc('In quale ascolto la lingua stacca quattro note?', [{ audio: art('B4 B4 B4 B4', 76, .8) }, { audio: son('B4*4', 76) }],
    'In uno senti quattro note separate, nell’altro una sola nota lunga.'),
  sp('Perché fischia', [
    'Prima o poi il flauto fischia. Capita a tutti, e quasi sempre la causa è una di queste tre.',
    '<b>Troppo fiato</b>: soffia più piano. <b>Un foro chiuso male</b>: il polpastrello deve coprirlo tutto. <b>Il pollice che perde</b>: controlla il foro dietro.']),
  sc('Il flauto fischia. Che cosa fai?', ['Soffio più piano e controllo i fori', 'Soffio più forte, così lo copro', 'Stringo l’imboccatura con i denti'],
    'Troppo fiato, un foro aperto a metà, il pollice che perde: si parte sempre da qui.'),
  sc('Tieni una nota e soffi sempre più forte. Che cosa succede?', ['La nota sale, poi fischia', 'La nota scende', 'Cambia solo il volume'],
    'Sul flauto dolce il fiato cambia anche l’altezza: per questo deve restare leggero.')
] },

{ id: 'nota-si', titolo: 'Il Si, la prima nota', passi: [
  sp('Pollice e indice', [
    'Il <b>Si</b> si fa con due dita della sinistra: il pollice dietro e l’indice sul foro 1.',
    'Le altre dita restano sospese, vicine ai loro fori. Il pollice destro regge il flauto.'], { ...fl('B4'), ...au('B4*4', 66) }),
  fo('B4', 'Pollice dietro e indice sul foro 1.'),
  ti('B4', 'Tieni un Si', ['Di’ “tu” e tieni la nota per tre secondi. L’app ascolta con il microfono e ti dice se è giusta e se resta ferma.', 'Sente solo il suono: le dita le controlli tu.'],
    ['Il suono è liscio, senza tremare.'],
    ['Spingere: la nota sale o fischia.', 'Indice o pollice spostati: passa aria e il suono è soffiato.']),
  sc('Il Si viene soffiato e debole. Che cosa controlli per prima cosa?', ['I fori chiusi', 'Il piede del flauto', 'Il mignolo sinistro'],
    'Basta una fessura sotto il pollice o l’indice e l’aria scappa.'),
  pr('Un Si per ogni clic', [
    'Un “tu” per ogni clic, quattro Si di fila. Poi quattro clic di pausa per respirare.',
    'Il fiato va avanti: è solo la lingua che separa le note.'],
    ['I quattro Si sono uguali: nessuno è più forte.'],
    ['Alzare le dita fra una nota e l’altra: restano ferme al loro posto.'], 60, { ...clic(60), ...au('B4 B4 B4 B4', 60) }),
  su('Otto volte Si', 'B4 B4 B4 B4 | B4 B4 B4 B4', 60, 'L’app va avanti quando sente la nota giusta, e ti aspetta. Stacca ogni Si con un “tu” chiaro. Le righe con le note le leggeremo fra poco: per ora guarda i fori.', ES),
  sp('Quando hai finito', [
    'Dentro il flauto resta umidità. Smontalo, se si smonta, e asciugalo con lo <b>scovolo</b>, l’asticella che trovi nella custodia, avvolta in un panno sottile.',
    'La plastica si lava con acqua tiepida e poco sapone. Il legno no: solo il panno asciutto.',
    'L’imboccatura va in bocca, come lo spazzolino: il flauto <b>non si presta</b>.']),
  sc('Hai finito di suonare. Che cosa fai con il flauto?', ['Lo asciugo dentro', 'Lo chiudo subito nella custodia', 'Lo metto sul termosifone'],
    'Chiuso bagnato si sporca, e il calore forte lo può rovinare.'),
  sc('Un amico vuole provare il tuo flauto. Come fate?', ['Ognuno usa il suo', 'Lo provate a turno', 'Basta scuoterlo prima'],
    'Va in bocca, quindi è personale: proprio come lo spazzolino.')
] }
] },

/* ───────────────────────── 2. SI, LA, SOL ───────────────────────── */
{ id: 'si-la-sol', titolo: 'Si, La, Sol', desc: 'Tre note, il pentagramma, le durate e le prime melodie', livello: 'base', lezioni: [

{ id: 'nota-la', titolo: 'Il La', passi: [
  sp('Un dito in più', [
    'Per il <b>La</b> parti dal Si e posa anche il medio, sul foro 2.',
    'Un suono <b>acuto</b> è alto, come un fischio. Un suono <b>grave</b> è basso, come un tuono. Hai chiuso un foro in più, e la nota è un po’ più grave.'], { ...fl(['B4', 'A4']), ...au('B4*2 A4*2', 66) }),
  fo('A4', 'Pollice, 1 e 2: è il Si con il medio in più.'),
  ti('A4', 'Tieni un La', ['Prima posa il medio, poi soffia: “tu”.'],
    ['Il La esce pieno come il Si.'],
    ['Il medio copre mezzo foro: il suono fischia o si spezza.', 'Soffiare di più perché la nota è nuova: il fiato resta lo stesso.']),
  sc('Senti due note. Com’è la seconda?', ['Più grave', 'Più acuta', 'Uguale'],
    'Prima il Si, poi il La: con un foro chiuso in più la nota scende.', au('B4*2 A4*2', 66)),
  sc('Che nota è?', ['La', 'Si'], 'Pollice, indice e medio chiusi: è il La.', muto('A4')),
  pr('Il medio su e giù', [
    'Due Si, due La, due Si, due La: una nota per clic, ognuna con il suo “tu”.',
    'Quando il medio si alza, resta vicino al foro.'],
    ['Il dito arriva insieme al clic e alla lingua.'],
    ['Alzare molto il dito: ha più strada da fare e arriva tardi.'], 60, { ...clic(60), ...au('B4 B4 A4 A4 B4 B4 A4 A4', 60) }),
  sc('Dal Si al La, che cosa fanno le dita?', ['Scende il medio', 'Si alza l’indice', 'Si stacca il pollice'],
    'Pollice e indice restano dove sono: si aggiunge solo il medio.'),
  su('Si e La', 'B4 B4 A4 A4 | B4 A4 B4 B4 | A4 A4 B4 B4 | A4 B4 A4 A4', 60, 'Guarda il disegno sotto “Poi”: prepara il dito prima di soffiare.', ES),
  fo('B4', 'Il Si ha un dito in meno del La: pollice e indice.', 'Torna al Si: quali fori chiudi?')
] },

{ id: 'nota-sol', titolo: 'Il Sol', passi: [
  sp('Tutta la sinistra', [
    'Per il <b>Sol</b> aggiungi l’anulare, sul foro 3. Ora la mano sinistra è tutta al lavoro, tranne il mignolo.',
    'Si, La, Sol: ogni dito che posi, la musica scende di un gradino.',
    'I nomi delle note sono sette, dal basso: Do, Re, Mi, Fa, Sol, La, Si. Poi si ricomincia da Do.'], { ...fl(['B4', 'A4', 'G4']), ...au('B4*2 A4*2 G4*4', 76) }),
  fo('G4', 'Pollice, 1, 2 e 3.'),
  ti('G4', 'Tieni un Sol', ['Soffia un filo più piano che sul Si.'],
    ['Il suono è basso e tranquillo.'],
    ['L’anulare lascia una fessura: di solito è il dito più pigro.', 'La nota salta in alto: troppo fiato, o il pollice che perde.']),
  ab('Quali fori chiude ogni nota?', [['Si', 'pollice e 1'], ['La', 'pollice, 1 e 2'], ['Sol', 'pollice, 1, 2 e 3']],
    { perche: 'Un dito davanti è Si, due sono La, tre sono Sol.' }),
  or('Dalla più acuta alla più grave', ['Si', 'La', 'Sol'], { perche: 'Più fori chiudi, più la nota scende.' }),
  pr('Due dita insieme', [
    'Due Si, due Sol, due Si, due Sol. Una nota per clic.',
    'Dal Si al Sol medio e anulare scendono <b>insieme</b>.'],
    ['Fra il Si e il Sol non senti nessuna nota di passaggio.'],
    ['Posare un dito alla volta: in mezzo spunta un La.'], 60, { ...clic(56), ...au('B4 B4 G4 G4 B4 B4 G4 G4', 56) }),
  sc('Quale ascolto scende un gradino alla volta?', [{ audio: son('B4 A4 G4*2', 76) }, { audio: son('G4 A4 B4*2', 76) }],
    'Si, La, Sol scende; Sol, La, Si sale.'),
  su('Scendi e sali', 'B4 A4 G4 G4 | G4 A4 B4 B4 | G4 B4 A4 G4 | B4 A4 G4 G4', 60, 'Quando ti fermi, tieni le dita sui fori: l’app aspetta.', ES),
  sc('Da sinistra a destra, quali note sono?', ['Sol, Si, La', 'Si, Sol, La', 'La, Si, Sol'],
    'Conta le dita davanti: tre è Sol, una è Si, due è La.', muto(['G4', 'B4', 'A4'])),
  sc('Dal Sol al La, che cosa cambia?', ['Si alza l’anulare', 'Si alza il medio', 'Scende il mignolo'],
    'Si toglie l’ultimo dito posato: restano pollice, 1 e 2.')
] },

{ id: 'leggere', titolo: 'Le tre note scritte', passi: [
  sp('Cinque righe', [
    'La musica si scrive sul <b>pentagramma</b>: cinque righe e quattro spazi, contati <b>dal basso</b>.',
    'Il segno all’inizio è la <b>chiave di sol</b>. Il suo ricciolo gira intorno alla <b>seconda riga</b>: chi sta lì è un Sol.'], { ...righe(['G4'], { righi: true }), ...au('G4*3', 66) }),
  sc('Su quale riga si scrive il Sol?', ['La seconda dal basso', 'La prima dal basso', 'La terza dal basso'],
    'La chiave di sol serve proprio a segnare quella riga.'),
  sp('Riga, spazio, riga', [
    'Un gradino sopra il Sol, nel <b>secondo spazio</b>, sta il La.',
    'Un altro gradino e sei sulla <b>terza riga</b>, quella in mezzo: è il Si.',
    'Più una nota è acuta, più sta in alto.'], { ...righe(['G4', 'A4', 'B4']), ...au('G4*2 A4*2 B4*2', 76) }),
  le(['G4', 'A4', 'B4'], ['Sol', 'La', 'Si']),
  pi(['G4', 'A4', 'B4']),
  sc('Quali note leggi?', ['Si, La, Sol', 'Sol, La, Si', 'La, Si, Sol'],
    'La prima è sulla riga di mezzo, poi si scende: spazio, riga.', { fig: { k: 'pentagramma', chiave: 'sol', note: ['B4', 'A4', 'G4'] } }),
  sc('Come suoni questa nota?', ['Pollice, 1 e 2', 'Pollice e 1', 'Pollice, 1, 2 e 3'],
    'Sta nel secondo spazio: è un La.', { fig: { k: 'pentagramma', chiave: 'sol', note: ['A4'], larga: 130 } }),
  su('Leggi, poi suona', 'G4 A4 B4 A4 | G4 B4 A4 G4 | B4 B4 A4 G4 | A4 B4 G4 G4', 60, 'Guarda prima la nota sul pentagramma e di’ il suo nome. Poi controlla con i disegni.', ES),
  le(['B4', 'G4', 'A4'], ['Sol', 'La', 'Si', 'Fa'])
] },

{ id: 'durate', titolo: 'Uno, due, quattro battiti', passi: [
  sp('Quanto dura una nota', [
    'La <b>semiminima</b> è nera, con il gambo: dura <b>un battito</b>. La <b>minima</b> è vuota, con il gambo: ne dura <b>due</b>.',
    'La <b>semibreve</b> è vuota e senza gambo: ne dura <b>quattro</b>.',
    'Una nota lunga vuole un “tu” solo, poi il soffio continua.'], { ...rit(['q', 'q', 'h', 'w']), ...au('G4 G4 G4*2 G4*4', 72, { clic: true }) }),
  ab('Quanto dura?', [[{ fig: { k: 'segno', x: 'q' } }, 'un battito'], [{ fig: { k: 'segno', x: 'h' } }, 'due battiti'], [{ fig: { k: 'segno', x: 'w' } }, 'quattro battiti']],
    { perche: 'Nera uno, vuota con il gambo due, vuota senza gambo quattro.' }),
  sp('La battuta', [
    'Le righe verticali dividono la musica in gruppi uguali: le <b>battute</b>.',
    'All’inizio c’è scritto <b>4/4</b>, si legge “quattro quarti”: ogni battuta dura quattro battiti.'], { ...rigo('B4 A4 G4*2 | B4 A4 G4*2'), ...au('B4 A4 G4*2 | B4 A4 G4*2', 76, { clic: true }) }),
  ri('Batti: due corte e una lunga, due volte', ['q', 'q', 'h', 'q', 'q', 'h'], 70, 'Sulla minima non si batte due volte: si batte e si aspetta.'),
  sc('Una battuta di 4/4 comincia con una minima. Quanti battiti restano?', ['Due', 'Uno', 'Tre'],
    'La minima ne occupa due, e la battuta ne ha quattro.'),
  su('Mary Had a Little Lamb', AGNELLINO, 80, 'È la tua prima <b>melodia</b>: note in fila che formano un motivo. Questa versione ne usa solo tre. L’app aspetta la nota giusta, ma non misura la durata: contala tu.', MARY),
  pr('Dove respirare', [
    'Respira <b>dopo una nota lunga</b>, dalla bocca, senza staccare il flauto dal labbro di sotto.',
    'Prova: Si, La, Sol lungo. Respira. Di nuovo.'],
    ['Il respiro è veloce e silenzioso, e la nota dopo arriva in tempo.'],
    ['Prendere tantissima aria: per il flauto dolce ne basta poca.', 'Togliere il flauto dalla bocca ogni volta.'], 60, { ...clic(60), ...au('B4 A4 G4*2 | B4 A4 G4*2', 60) }),
  su('Au clair de la lune', LUNA, 76, 'Nella seconda battuta ci sono due minime. L’ultima nota dura quattro battiti.', LUN),
  sc('Quale figura dura come due semiminime?', ['La minima', 'La semibreve', 'Una semiminima più grande'],
    'Uno più uno fa due: è la minima. La grandezza del disegno non conta.')
] }
] },

/* ───────────────────────── 3. DO E RE ACUTI ───────────────────────── */
{ id: 'do-re-acuti', titolo: 'Do e Re acuti', desc: 'Due note nuove, i cambi delicati e melodie di cinque note', livello: 'base', lezioni: [

{ id: 'do-acuto', titolo: 'Il Do acuto', passi: [
  sp('L’indice si alza', [
    'Un gradino sopra il Si c’è il <b>Do acuto</b>: pollice dietro e medio sul foro 2.',
    'Il foro 1 è aperto. L’indice resta alzato, appena sopra.'], { ...fl(['A4', 'C5']), ...au('A4 B4 C5*3', 76) }),
  fo('C5', 'Pollice e foro 2: l’indice è alzato.'),
  ti('C5', 'Tieni un Do acuto', ['Posa prima il medio, controlla che l’indice sia alzato, poi “tu”.'],
    ['Il suono è chiaro e leggero.'],
    ['L’indice tocca ancora il foro 1: esce un La.', 'Il medio si raddrizza e lascia una fessura.']),
  sc('Dal La al Do acuto si muove un dito solo. Quale?', ['L’indice', 'Il medio', 'L’anulare'],
    'Il La ha i fori 1 e 2, il Do acuto solo il 2: l’indice si alza.'),
  pr('Lo scambio', [
    'Due Si, due Do, due Si, due Do. L’indice si alza mentre il medio scende.',
    'Prima prova in silenzio, poi con il clic.'],
    ['Le due dita si scambiano di posto nello stesso istante.'],
    ['Posare il medio prima di alzare l’indice: in mezzo spunta un La.'], 60, { ...clic(54), ...au('B4 B4 C5 C5 B4 B4 C5 C5', 54) }),
  sp('Dove si scrive', [
    'Il Do acuto sta nel <b>terzo spazio</b>, appena sopra la riga del Si.'], { ...righe(['G4', 'A4', 'B4', 'C5']), ...au('G4 A4 B4 C5*2', 80) }),
  le(['A4', 'B4', 'C5'], ['Sol', 'La', 'Si', 'Do']),
  su('Dal Sol al Do', 'G4 A4 B4 C5 | C5 B4 A4*2 | B4 C5 B4 A4 | G4*2 G4*2', 66, 'Fra Si e Do vai piano: conta che lo scambio sia pulito.', ES),
  sc('Che nota è?', ['Do acuto', 'La', 'Si', 'Sol'], 'Un foro solo davanti, il 2, più il pollice.', muto('C5'))
] },

{ id: 're-acuto', titolo: 'Il Re acuto', passi: [
  sp('Via il pollice', [
    'Per il <b>Re acuto</b> parti dal Do acuto e <b>stacca il pollice sinistro</b>. Resta chiuso solo il foro 2.',
    'Il flauto ora lo reggono le labbra e il pollice destro. Se balla, appoggia il mignolo destro sul piede, accanto al foro 7, senza chiuderlo.'], { ...fl(['C5', 'D5']), ...au('C5*2 D5*3', 72) }),
  fo('D5', 'Solo il foro 2: il pollice si stacca.'),
  ti('D5', 'Tieni un Re acuto', ['Il pollice si scosta appena: resta a pochi millimetri dal foro.'],
    ['Il flauto non si muove, anche senza il pollice sinistro.'],
    ['Lasciare il pollice appoggiato a metà: il suono si sporca.', 'Alzare anche il medio: il foro 2 resta chiuso.']),
  sc('Quale nota si suona con il foro dietro aperto?', ['Re acuto', 'Do acuto', 'Si'],
    'Nel Re acuto il pollice si stacca; nelle altre due chiude il foro.'),
  pr('Il pollice si scosta', [
    'Due Do, due Re, due Do, due Re. Si muove <b>solo</b> il pollice sinistro.',
    'Pensa a un piccolo movimento di lato, non a un salto.'],
    ['Il pollice ritrova il foro senza cercarlo.'],
    ['Stringere il flauto con i denti per tenerlo fermo.'], 60, { ...clic(56), ...au('C5 C5 D5 D5 C5 C5 D5 D5', 56) }),
  sp('Cinque note in fila', [
    'Il Re acuto sta sulla <b>quarta riga</b>.',
    'Ora hai cinque note: Sol, La, Si, Do, Re. Bastano per tantissime melodie.'], { ...righe(['G4', 'A4', 'B4', 'C5', 'D5']), ...au('G4 A4 B4 C5 D5*2', 84) }),
  le(['B4', 'C5', 'D5'], ['Si', 'Do', 'Re', 'La']),
  su('Su e giù per cinque note', 'G4 A4 B4 C5 | D5*2 D5*2 | D5 C5 B4 A4 | G4*4', 66, 'Alla fine della seconda battuta c’è il posto per respirare.', ES),
  sc('Da sinistra a destra, quali note sono?', ['Do, Re, Si', 'Re, Do, Si', 'Do, Si, Re'],
    'Do e Re acuti hanno chiuso il foro 2; nel Re il pollice è staccato.', muto(['C5', 'D5', 'B4'])),
  pi(['C5', 'D5', 'A4'])
] },

{ id: 'cambi', titolo: 'Cambi delicati', passi: [
  sp('Tre dita insieme', [
    'Dal Si al Re acuto si muovono tre dita: pollice e indice si alzano, il medio scende.',
    'È il cambio più scomodo fra le note che conosci. Si impara lento, poi va da solo.'], { ...fl(['B4', 'D5']), ...au('B4*2 D5*2 B4*2 D5*2', 80) }),
  pr('In silenzio', [
    'Senza soffiare, passa dal Si al Re acuto e torna indietro. Dieci volte, lentamente.',
    'Se puoi, guardati in uno specchio: piegare il flauto per vedere le dita le sposta dai fori.'],
    ['Le tre dita si muovono in un gesto solo.'],
    ['Muovere le dita una alla volta: andata e ritorno devono essere un gesto unico.'], 45),
  sc('Dal Si al Re acuto, quale dito scende?', ['Il medio', 'L’indice', 'Il pollice'],
    'Il medio chiude il foro 2; indice e pollice si alzano.'),
  su('Si e Re', 'B4 B4 D5 D5 | B4 D5 B4*2 | D5 D5 B4 B4 | D5 B4 D5*2', 60, 'Una nota sporca fra il Si e il Re è normale, all’inizio. Rallenta finché sparisce.', ES),
  su('Hänschen klein, prima parte', HANS1, 76, 'Il titolo vuol dire “il piccolo Hans”. La melodia scende due volte, poi sale di gradino in gradino fino al Re.', HANS),
  or('Ascolta la settima battuta: la prima nota è un Sol', ['Sol', 'Si', 'Re', 'Re'], { extra: ['La'], ...au('G4 B4 D5 D5', 66), perche: 'Sol, Si, Re: a ogni salto si scavalca una nota.' }),
  pr('I salti del finale', [
    'Suona Sol, Si, Re, Re. Poi un Sol da quattro battiti.',
    'Dal Re al Sol tornano giù tutte insieme pollice, indice e anulare. Il medio non si muove.'],
    ['Il Sol finale parte pulito, senza fischiare.'],
    ['Soffiare sul Sol come sul Re: più in basso il fiato si calma.'], 60, { ...clic(56), ...au('G4 B4 D5 D5 | G4*4', 56) }),
  su('Hänschen klein, seconda parte', HANS2, 76, 'Comincia con cinque La: ognuno ha il suo “tu”. Poi torna la melodia dell’inizio.', HANS),
  sc('Dal Re acuto al Sol, quale dito resta fermo?', ['Il medio', 'L’indice', 'L’anulare'],
    'Il foro 2 è chiuso in tutte e due le note.')
] },

{ id: 'melodie-cinque', titolo: 'Melodie di cinque note', passi: [
  sp('L’Inno alla gioia', [
    'È il tema del finale della Nona sinfonia di Beethoven, del 1824. Cammina quasi sempre un gradino alla volta.',
    'Qui senti la prima <b>frase</b>: un pezzo di melodia che sta in piedi da solo, come una frase parlata.',
    'Le ultime due note hanno un ritmo semplificato. Più avanti suonerai quello vero.'], au(F1, 104)),
  sc('Quali note leggi?', ['Si, Si, Do, Re', 'Sol, Sol, La, Si', 'La, La, Si, Do'],
    'La riga di mezzo è il Si, poi si sale: spazio, riga.', rigo('B4 B4 C5 D5')),
  su('Inno alla gioia, prima frase', F1, 76, 'Due Si, poi si sale fino al Re e si torna giù.', BEET),
  pr('Una frase, un respiro', [
    'Quando parli, respiri alla fine della frase, non in mezzo a una parola. Con il flauto è lo stesso.',
    'Suona la prima frase dell’Inno, quattro battute, con un respiro solo. Se il fiato non basta, respira anche dopo due battute.'],
    ['Alla fine ti resta ancora un po’ d’aria.'],
    ['Respirare dove capita, magari fra due note uguali.'], 75, au(F1, 84)),
  su('Inno alla gioia, seconda frase', F2, 76, 'Cambia solo l’ultima battuta: La e Sol, tutti e due da due battiti.', BEET),
  sc('Quale dei due finali sembra un punto, alla fine del discorso?', [{ audio: son('G4 G4 A4 B4 | A4*2 G4*2', 96) }, { audio: son('G4 G4 A4 B4 | B4*2 A4*2', 96) }],
    'Quello che si posa sul Sol. L’altro si ferma sul La e resta in sospeso.'),
  ri('Batti l’inizio di Jingle Bells', ['q', 'q', 'h', 'q', 'q', 'h'], 84, 'Corta, corta, lunga: due volte.'),
  su('Jingle Bells, il ritornello', JINGLE, 92, 'È la seconda metà del ritornello, con il ritmo un po’ semplificato. Attenzione al salto dal Re al Sol, nella terza battuta.', PIER),
  fo('D5', 'Solo il foro 2, senza pollice.', 'Il Re acuto a memoria: quali fori chiudi?')
] }
] },

/* ───────────────────────── 4. LA MANO DESTRA ───────────────────────── */
{ id: 'mano-destra', titolo: 'La mano destra', desc: 'Le note basse, il tipo di flauto e la scala di Do', livello: 'base', lezioni: [

{ id: 'mi-basso', titolo: 'Il Mi basso', passi: [
  sp('Arriva la destra', [
    'Per il <b>Mi basso</b> tieni tutto il Sol e aggiungi indice e medio della destra, sui fori <b>4 e 5</b>.',
    'Più la nota è bassa, meno fiato vuole: aria lenta e calda.'], { ...fl(['G4', 'E4']), ...au('G4*2 E4*3', 66) }),
  fo('E4', 'È il Sol, più i fori 4 e 5.', 'Chiudi i fori per il Mi basso'),
  ti('E4', 'Tieni un Mi basso', ['Posa le dita, controlla con calma, poi un “du” morbido.'],
    ['Il suono è basso e rotondo.'],
    ['Soffiare come sul Si: la nota salta in alto.', 'Pensare solo alla destra: spesso perde un dito della sinistra.']),
  sc('Il Mi basso salta in alto e fischia. Che cosa provi?', ['Soffio più piano', 'Soffio più forte', 'Alzo l’indice sinistro'],
    'Le note basse vogliono pochissimo fiato e tutti i fori ben chiusi.'),
  sp('Dove si scrive', [
    'Il Mi basso sta sulla <b>prima riga</b>, quella più in basso.',
    'Fra il Mi e il Sol c’è uno spazio libero: è il posto del Fa. Arriva fra due lezioni.'], { ...righe(['E4', 'G4', 'A4', 'B4']), ...au('E4*2 G4*2 A4*2 B4*2', 84) }),
  le(['E4', 'G4', 'A4'], ['Mi', 'Sol', 'La', 'Si']),
  pr('Indice e medio insieme', [
    'Due Sol, due Mi, due Sol, due Mi. La sinistra non si muove.',
    'Le due dita della destra scendono insieme, dalla posizione “sospesa” appena sopra i fori.'],
    ['I due Mi escono subito, senza fischio all’inizio.'],
    ['Soffiare mentre le dita stanno ancora cercando i fori.'], 60, { ...clic(54), ...au('G4 G4 E4 E4 G4 G4 E4 E4', 54) }),
  su('Sol e Mi', 'G4 G4 E4*2 | G4 A4 G4*2 | B4 A4 G4 E4 | G4*4', 66, 'Il fiato segue la melodia: scendi e si calma, sali e si ravviva appena.', ES),
  sc('Che nota è?', ['Mi basso', 'Sol', 'La', 'Do acuto'], 'Tutta la sinistra, più i fori 4 e 5.', muto('E4'))
] },

{ id: 're-basso', titolo: 'Il Re basso', passi: [
  sp('Il foro 6', [
    'Per il <b>Re basso</b> parti dal Mi basso e aggiungi l’anulare destro, sul foro <b>6</b>.',
    'Se il foro è doppio, il polpastrello chiude tutti e due i forellini.'], { ...fl(['E4', 'D4']), ...au('E4*2 D4*3', 66) }),
  fo('D4', 'Tutti i fori tranne il 7.', 'Chiudi i fori per il Re basso'),
  ti('D4', 'Tieni un Re basso', ['Ancora meno fiato che sul Mi. “Du”, e lascia uscire l’aria.'],
    ['La nota parte bassa e resta bassa.'],
    ['Chiudere un forellino solo del foro doppio: la nota è troppo alta.', 'Tendere le dita: più sono rigide, meno chiudono.']),
  sp('Due Re', [
    'Il Re basso si scrive <b>sotto la prima riga</b>.',
    'Conosci già un altro Re, quello acuto. Hanno lo stesso nome e si somigliano: la distanza fra i due si chiama <b>ottava</b>.'], { ...righe(['D4', 'E4', 'G4', 'D5']), ...au('D4*2 D5*2 D4*2', 72) }),
  sc('Due Re. In quale ordine li senti?', ['Prima l’acuto, poi il basso', 'Prima il basso, poi l’acuto'],
    'Stesso nome, un’ottava di distanza: il secondo è più grave.', au('D5*2 D4*2', 66)),
  le(['D4', 'E4', 'G4'], ['Re', 'Mi', 'Sol', 'La']),
  su('Passi bassi', 'E4 D4 E4 G4 | E4*2 D4*2 | D4 E4 G4 A4 | G4*4', 63, 'Se una nota non esce, fermati e controlla i fori dall’alto: pollice, 1, 2, 3, poi la destra.', ES),
  su('Nella vecchia fattoria, l’inizio', FATTORIA, 84, 'La melodia della fattoria, con la quarta battuta semplificata. Dal Sol al Re basso scendono insieme tre dita della destra.', MAC),
  sc('Da sinistra a destra, quali note sono?', ['Mi, Re, Sol', 'Re, Mi, Sol', 'Sol, Mi, Re'],
    'La destra dice tutto: due dita è Mi, tre è Re, nessuna è Sol.', muto(['E4', 'D4', 'G4']))
] },

{ id: 'fa-basso', titolo: 'Che flauto hai? Il Fa', passi: [
  sp('Due famiglie', [
    'Le note che hai suonato finora si fanno allo stesso modo su tutti i flauti dolci soprani. Il Fa no.',
    'Esistono due tipi di flauto: <b>barocco</b> e <b>tedesco</b>. Hanno alcuni fori di misura diversa, quindi certe note si fanno con dita diverse.',
    'Prendi in mano il tuo: adesso scopri quale hai.']),
  { t: 'tipo', titolo: 'Che flauto hai?', testo: ['Confronta i fori 4 e 5. Se il 4 è più <b>piccolo</b> del 5 è barocco, se è più <b>grande</b> è tedesco.', 'Spesso c’è anche una lettera dietro, vicino al foro del pollice: <b>B</b> per barocco, <b>G</b> per tedesco.', 'Tocca il tuo: da qui in poi i disegni valgono per il tuo flauto.'] },
  sc('Il foro 4 è più piccolo del 5. Che flauto è?', ['Barocco', 'Tedesco'],
    'Nel tedesco è il contrario: il 4 è più grande del 5.'),
  fo('F4', 'È la posizione giusta per il tipo di flauto che hai scelto.', 'Chiudi i fori per il Fa del tuo flauto'),
  ti('F4', 'Tieni un Fa', ['<b>Barocco</b>: tutto chiuso tranne il foro 5. <b>Tedesco</b>: chiusi fino al 4, aperti 5, 6 e 7.', 'Se l’app sente sempre un Fa troppo alto o troppo basso, forse il tipo scelto non è il tuo. Si cambia in Strumenti, “Note del flauto”.'],
    ['L’app riconosce il Fa tre volte su tre.'],
    ['Barocco: lasciare aperto il 6 o il 7, e la nota è alta.', 'Tedesco: posare anche il 5, ed esce un Mi.']),
  sp('Il posto vuoto', [
    'Il Fa sta nel <b>primo spazio</b>, fra la riga del Mi e quella del Sol.'], { ...righe(['D4', 'E4', 'F4', 'G4']), ...au('D4 E4 F4 G4*2', 76) }),
  le(['E4', 'F4', 'G4', 'D4'], ['Re', 'Mi', 'Fa', 'Sol']),
  pr('Dal Mi al Fa', [
    'Due Mi, due Fa, due Mi, due Fa. Guarda i due disegni e cerca quali dita si muovono.',
    '<b>Barocco</b>: il medio destro si alza mentre anulare e mignolo scendono. <b>Tedesco</b>: si alza solo il medio destro.'],
    ['Fra Mi e Fa non spunta un’altra nota.'],
    ['Andare in fretta: è un cambio da fare lentissimo, soprattutto sul barocco.'], 75, { ...clic(50), ...fl(['E4', 'F4']) }),
  su('Mi, Fa, Sol', 'E4 F4 G4*2 | G4 F4 E4*2 | D4 E4 F4 G4 | E4*4', 60, 'I disegni sono quelli del tuo flauto. Fiato leggero su tutta la riga.', ES)
] },

{ id: 'do-basso', titolo: 'Il Do basso e la scala', passi: [
  sp('Tutto chiuso', [
    'Per il <b>Do basso</b> chiudi tutti i fori, anche il 7 con il mignolo destro.',
    'È la nota più bassa del flauto, e la più delicata. Soffia <b>pianissimo</b>, con un “du” appena accennato.'], { ...fl('C4'), ...au('D4*2 C4*4', 60) }),
  fo('C4', 'Otto dita, otto fori: tutto chiuso.', 'Chiudi i fori per il Do basso'),
  ti('C4', 'Tieni un Do basso', ['Parti dal Re basso e tieni il suono. Poi aggiungi solo il mignolo.'],
    ['Esce un suono piccolo e scuro. Va bene così.'],
    ['Spingere perché non esce: salta subito all’ottava.', 'Il mignolo si allunga e l’anulare si sposta: ricontrolla il foro 6.']),
  sc('Il Do basso non esce. Che cosa provi per prima cosa?', ['Meno fiato', 'Più fiato', 'Tolgo il pollice'],
    'Quasi sempre è troppo fiato. Se non basta, si controllano i fori uno per uno.'),
  sp('La scala di Do', [
    'Una <b>scala</b> è una fila di note che sale o scende un gradino alla volta. Dal Do basso al Do acuto sono otto note: è la <b>scala di Do</b>.',
    'Il Do basso ha una piccola riga tutta sua, sotto il pentagramma.'], { ...righe(['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5']), ...au(SCALA, 100) }),
  le(['C4', 'D4', 'E4', 'F4'], ['Do', 'Re', 'Mi', 'Fa']),
  or('La scala di Do in salita: che cosa viene dopo il primo Do?', ['Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'],
    { perche: 'Dopo il Si torna il Do, un’ottava più in alto.' }),
  su('La scala, su e giù', SCALA + ' | C5 B4 A4 G4 | F4 E4 D4 C4', 60, 'In basso poco fiato. Salendo, l’aria va appena più veloce.', ES),
  su('Ah! vous dirai-je, maman: l’inizio', MAMAN, 72, 'È la melodia di “Brilla brilla la stellina”. All’inizio, dal Do basso al Sol, si alzano insieme quattro dita: tutta la mano destra.', MAMA)
] }
] },

/* ───────────────────────── 5. DIESIS, BEMOLLE, CROME ───────────────────────── */
{ id: 'diesis-bemolle', titolo: 'Diesis, bemolle e crome', desc: 'Fa♯ e Si♭, note veloci, legato e staccato, il punto', livello: 'avanzato', lezioni: [

{ id: 'fa-diesis', titolo: 'Il Fa♯ e la casa del Sol', passi: [
  sp('Una nota in mezzo', [
    'Fra il Fa e il Sol c’è ancora una nota: il <b>Fa diesis</b>, scritto Fa♯.',
    'Il <b>diesis</b> ♯ alza una nota di un <b>semitono</b>, il passo più piccolo che facciamo da una nota all’altra.'], { ...righe(['F4', 'F#4', 'G4']), ...au('F4*2 F#4*2 G4*2', 76) }),
  fo('F#4', 'Dal Fa al Fa♯ si apre il foro 4 e si chiude il 5. Gli altri dipendono dal tipo di flauto.'),
  ti('F#4', 'Tieni un Fa♯', ['In tutti e due i tipi di flauto il foro 4 è aperto e il 5 è chiuso. Per il 6 e il 7 guarda il disegno: è quello del tuo.'],
    ['Il Fa♯ sembra voler salire al Sol.'],
    ['Lasciare chiuso il foro 4, come nel Fa: la nota è troppo bassa.']),
  sc('Senti due note vicine. Com’è la seconda?', ['Appena più acuta', 'Appena più grave', 'Uguale'],
    'Fa e poi Fa♯: il diesis alza di un semitono.', au('F4*2 F#4*3', 66)),
  sp('La casa', [
    'Quasi ogni melodia ha una nota di <b>casa</b>, dove si riposa. Se la casa è il Sol e i Fa sono tutti Fa♯, la melodia è in <b>Sol maggiore</b>.',
    'Negli <b>spartiti</b>, i fogli con la musica scritta, il diesis si scrive una volta sola, accanto alla chiave: vale per <b>tutti</b> i Fa del brano.',
    'Quando suoni con l’app, invece, il ♯ è accanto a ogni Fa.'], { ...righe(['G4', 'A4', 'B4', 'C5', 'D5'], { tono: 1 }), ...au('G4 A4 B4 A4 G4 F#4 G4*2', 92) }),
  sc('Accanto alla chiave c’è un diesis. Quale nota cambia?', ['Il Fa', 'Il Sol', 'Il Do'],
    'Quel diesis sta sulla riga più alta, che è quella del Fa.', { fig: { k: 'pentagramma', chiave: 'sol', tono: 1, note: ['G4', 'B4'] } }),
  pr('Mi, Fa♯, Sol', [
    'Quattro note per giro: Mi, Fa♯, Sol, Fa♯. Poi ricomincia.',
    'Prima muovi le dita in silenzio, guardando i disegni.'],
    ['Quando arrivi al Sol senti che la musica si posa.'],
    ['Alzare la sinistra: dal Mi al Sol lavora soltanto la destra.'], 75, { ...clic(50), ...fl(['E4', 'F#4', 'G4']), ...au('E4 F#4 G4 F#4 | E4 F#4 G4*2', 60) }),
  su('Tempus adest floridum, prima frase', TEMPUS1, 72, 'Un canto antico per la primavera. In Inghilterra, con altre parole, è diventato un canto di Natale.', TEMP),
  le(['F4', 'F#4', 'G4'], ['Mi', 'Fa', 'Fa♯', 'Sol']),
  su('Tempus adest floridum, il resto', TEMPUS2, 72, 'Parte dal Re acuto e scende. Le battute 3 e 4 sono uguali alla fine della prima frase.', TEMP)
] },

{ id: 'crome', titolo: 'Crome, legato e staccato', passi: [
  sp('Due note in un battito', [
    'La <b>croma</b> dura <b>mezzo battito</b>: due crome riempiono un battito.',
    'Da sola ha una codina. Due vicine sono unite da una barra.',
    'Contale così: “uno-e, due-e”. La seconda cade sulla “e”.'], { ...rit(['q', 'e', 'e', 'q', 'e', 'e']), audio: { ritmo: ['q', 'e', 'e', 'q', 'e', 'e'], bpm: 72, clic: true } }),
  ri('Batti: una, due veloci, una lunga', ['q', 'e', 'e', 'h', 'q', 'e', 'e', 'h'], 72, 'Le due crome stanno dentro un clic solo.'),
  sc('Quante crome durano come una minima?', ['Quattro', 'Due', 'Otto'],
    'Due per ogni battito, e la minima ne dura due.'),
  su('Hot Cross Buns', CROSS, 66, 'Otto crome nella terza battuta: a ognuna il suo “tu”, piccolo e leggero.', HOT),
  sp('Legato', [
    'Finora ogni nota aveva il suo colpo di lingua. Nel <b>legato</b> fai “tu” solo sulla prima: poi il fiato continua e si muovono <b>solo le dita</b>.',
    'Si scrive con un arco che abbraccia le note: la <b>legatura</b>.'], { audio: art('G4 A4 B4 A4 | G4 A4 G4*2', 80, 1.25) }),
  pr('A due a due', [
    'Lega Sol-La, poi La-Si, poi Si-La, poi La-Sol: un “tu” ogni due note, una nota per clic.',
    'L’app riconosce le note, ma non sa dirti se sono legate. Qui ascolta tu.'],
    ['Fra le due note legate non c’è nessun silenzio.'],
    ['Dita in ritardo: senza la lingua, ogni imprecisione si sente.'], 60, { ...clic(60), audio: art('G4 A4 A4 B4 | B4 A4 A4 G4', 60, 1.2, .7) }),
  sp('Staccato', [
    'Lo <b>staccato</b> è il contrario: ogni nota è corta, e dopo c’è un piccolo silenzio.',
    'Si scrive con un <b>puntino sopra o sotto</b> la testa della nota.',
    'Di’ “tut”: la lingua apre la nota e la richiude subito.'], { audio: art('G4 A4 B4 A4 | G4 A4 G4*2', 80, .35) }),
  sc('Quale ascolto è staccato?', [{ audio: art('B4 A4 G4 A4 B4 B4', 84, .35) }, { audio: art('B4 A4 G4 A4 B4 B4', 84, 1.2) }],
    'Note corte con un silenzio in mezzo: è lo staccato. Nell’altro si toccano.'),
  pr('Due caratteri', [
    'Suona le prime due battute di Hot Cross Buns tutte in staccato: “tut, tut, tut”.',
    'Poi suonale in legato, con un “tu” solo per battuta.'],
    ['Chi ascolta sente due versioni diverse della stessa melodia.'],
    ['Nello staccato, accelerare: le note sono più corte, ma il battito non cambia.'], 60, { ...clic(66), audio: art('B4 A4 G4*2 | B4 A4 G4*2', 66, .35) }),
  sc('Tre note sotto una legatura. Quanti colpi di lingua fai?', ['Uno', 'Tre', 'Nessuno'],
    'Solo sulla prima: le altre le cambiano le dita, mentre il fiato continua.')
] },

{ id: 'si-bemolle', titolo: 'Il Si♭ e la casa del Fa', passi: [
  sp('Un semitono sotto', [
    'Il <b>bemolle</b> ♭ fa il contrario del diesis: <b>abbassa</b> una nota di un semitono.',
    'Fra il Si e il La c’è il <b>Si bemolle</b>, scritto Si♭.'], { ...righe(['B4', 'Bb4', 'A4']), ...au('B4*2 Bb4*2 A4*2', 76) }),
  sp('Un foro saltato', [
    'Il <b>Si♭</b> si fa con pollice, 1, 3 e 4. Il foro 2 resta aperto in mezzo agli altri: è una posizione <b>a forchetta</b>.',
    'È uguale sul barocco e sul tedesco.'], fl(['A4', 'Bb4'])),
  fo('Bb4', 'Pollice, 1, 3 e 4: il medio sinistro è alzato.'),
  ti('Bb4', 'Tieni un Si♭', ['Ora lavorano insieme anulare sinistro e indice destro.'],
    ['Il Si♭ sta fra il La e il Si, e non assomiglia a nessuno dei due.'],
    ['Dimenticare il foro 4: la nota è troppo alta.', 'Il medio sinistro si abbassa da solo: tienilo su.']),
  sp('La casa del Fa', [
    'Se la casa è il Fa e i Si sono tutti Si♭, la melodia è in <b>Fa maggiore</b>.',
    'Il bemolle accanto alla chiave sta sulla riga di mezzo, quella del Si, e vale per tutto il brano.'], { ...righe(['F4', 'G4', 'A4', 'C5'], { tono: -1 }), ...au('F4 G4 A4 Bb4 C5 Bb4 A4 G4 F4*2', 100) }),
  le(['Bb4', 'A4', 'C5'], ['Si♭', 'Si', 'La', 'Do']),
  pr('La, Si♭, Do', [
    'La, Si♭, Do, Si♭: una nota per clic, poi ricomincia.',
    'Dal Si♭ al Do acuto si aprono i fori 1, 3 e 4 e si chiude il 2: provalo prima in silenzio.'],
    ['Riconosci il Si♭ anche a occhi chiusi.'],
    ['Lasciare l’indice destro sul foro 4 quando arriva il Do.'], 75, { ...clic(50), ...fl(['A4', 'Bb4', 'C5']), ...au('A4 Bb4 C5 Bb4 | A4 Bb4 C5*2', 60) }),
  su('Fra Martino, prima parte', MARTINO1, 72, 'Ogni battuta si suona due volte. Comincia dal Fa del tuo flauto.', MART, { bem: true }),
  su('Fra Martino, seconda parte', MARTINO2, 60, 'Quattro crome, poi due note da un battito. Alla fine arriva il Do basso: calma il fiato prima di scendere.', MART, { bem: true }),
  sc('Una melodia è in Fa maggiore. Quale nota ha il bemolle?', ['Il Si', 'Il Fa', 'Il Do'],
    'In Fa maggiore il Si diventa sempre Si♭.')
] },

{ id: 'punto', titolo: 'Il punto accanto alla nota', passi: [
  sp('Metà in più', [
    'Un punto <b>accanto</b> alla nota, a destra, la allunga della metà: è il <b>punto di valore</b>.',
    'La semiminima con il punto dura un battito e mezzo. La minima con il punto ne dura tre.',
    'Non confonderlo con il puntino dello staccato, che sta sopra o sotto.'], { ...rit(['q.', 'e', 'h']), audio: { ritmo: ['q.', 'e', 'h', 'q.', 'e', 'h'], bpm: 72, clic: true } }),
  sc('Quanto dura una minima con il punto?', ['Tre battiti', 'Due battiti e mezzo', 'Quattro battiti'],
    'La minima dura due battiti, la sua metà è uno: due più uno.'),
  ri('Batti: lunga, corta, più lunga', ['q.', 'e', 'h', 'q.', 'e', 'h'], 66, 'La corta arriva sulla “e” del due.'),
  ab('Che cosa vuol dire?', [['Punto accanto', 'nota più lunga'], ['Puntino sopra', 'staccato'], ['Arco sulle note', 'legato']],
    { perche: 'Conta la posizione: accanto allunga, sopra o sotto stacca.' }),
  pr('Il finale della frase', [
    'Si lungo, La corto, La da due battiti. Conta: “uno-e-due” sul Si, “e” sul La corto, “tre, quattro” sull’ultimo.',
    'Ripeti la battuta finché il La corto cade sempre nello stesso punto.'],
    ['Il La corto è leggero e vicino a quello lungo che segue.'],
    ['Suonare Si e La uguali: il Si deve durare tre volte tanto.'], 60, { ...clic(60), ...au('B4*1.5 A4*.5 A4*2 | B4*1.5 A4*.5 A4*2', 60) }),
  su('Inno alla gioia con il ritmo vero', V1 + ' | ' + V2, 80, 'Le stesse due frasi di prima. Ora le battute 4 e 8 hanno il punto.', BEET),
  sc('Quale dei due finali ha il ritmo con il punto?', [{ audio: son('G4 G4 A4 B4 | B4*1.5 A4*.5 A4*2', 96) }, { audio: son('G4 G4 A4 B4 | B4*2 A4*2', 96) }],
    'Lunga, corta, lunga: la seconda nota arriva come una spintarella.'),
  sp('Contare in tre', [
    'In <b>3/4</b>, “tre quarti”, ogni battuta dura tre battiti: <b>uno</b>, due, tre. È il tempo del valzer.',
    'La minima con il punto riempie una battuta intera.'], { ...rit(['q', 'q', 'q', 'h.'], { tempo: '3/4' }), ...au('G4 G4 G4 | G4*3', 92, { clic: true, tempo: '3/4' }) }),
  su('Un piccolo valzer', VALZER, 92, 'In Sol maggiore, con un Fa♯ quasi alla fine. L’ultima nota si ripete: tu-tu, senza fretta.', ES, { tempo: '3/4' })
] }
] },

/* ───────────────────────── 6. NOTE ACUTE E BRANI INTERI ───────────────────────── */
{ id: 'note-acute', titolo: 'Note acute e brani interi', desc: 'Il pollice a metà, il respiro nelle frasi e tre brani famosi', livello: 'avanzato', lezioni: [

{ id: 'mi-acuto', titolo: 'Il Mi acuto', passi: [
  sp('Uno spiraglio', [
    'Dal <b>Mi acuto</b> in su il pollice non chiude tutto il foro: lascia uno <b>spiraglio</b>.',
    'Quello spiraglio fa saltare il suono all’ottava sopra. Davanti le dita sono quelle del Mi basso.',
    'Sul pentagramma sta nel <b>quarto spazio</b>, il più alto.'], { ...fl(['E4', 'E5']), ...au('E4*2 E5*3', 66) }),
  sp('Come si fa', [
    'Piega il pollice sinistro, così il bordo dell’unghia entra appena nel foro. Si apre una fessura sottile, in alto.',
    'Si dice “a metà”, e nel disegno vedi mezzo foro. In realtà di solito basta molto meno.'],
    { ok: ['Il pollice si piega, ma resta appoggiato: non si stacca dal foro.'], errori: ['Aprire troppo: la nota è soffiata o non parte.'] }),
  fo('E5', 'Pollice a metà, poi 1, 2, 3, 4 e 5.'),
  ti('E5', 'Tieni un Mi acuto', ['Un “tu” netto e un filo d’aria più veloce. Più veloce, non più forte.'],
    ['La nota parte subito, senza un fischio prima.'],
    ['Pollice tutto chiuso: esce il Mi basso.', 'Un dito davanti che si è spostato mentre pensavi al pollice.']),
  sc('Quale dito fa lo spiraglio?', ['Il pollice sinistro', 'Il pollice destro', 'L’indice sinistro'],
    'È il pollice che sta sul foro dietro; il destro regge il flauto.'),
  le(['C5', 'D5', 'E5', 'B4'], ['Si', 'Do', 'Re', 'Mi']),
  pr('Dal Re al Mi', [
    'Due Re acuti, due Mi acuti, e così via. Il medio sinistro resta giù: tutte le altre dita scendono insieme, e il pollice arriva già piegato.',
    'Prima in silenzio, molto lentamente.'],
    ['Il Mi risponde al primo colpo di lingua, tre volte su quattro.'],
    ['Pensare al pollice per ultimo: è lui che decide se la nota esce.'], 75, { ...clic(50), ...fl(['D5', 'E5']), ...au('D5 D5 E5 E5 D5 D5 E5 E5', 54) }),
  sp('Trasportare', [
    '<b>Trasportare</b> una melodia vuol dire suonarla tutta più in alto o più in basso. Le note cambiano, i salti fra una e l’altra restano uguali.',
    '“Ah! vous dirai-je, maman” l’hai suonata dal Do basso. Ora parte dal Sol.'], au(MAMANG, 96)),
  su('Ah! vous dirai-je, maman: l’inizio in Sol', MAMANG, 69, 'La nota più alta è il Mi acuto: prepara il pollice mentre suoni i due Re.', MAMA),
  sc('Trasporti una melodia. Che cosa resta uguale?', ['I salti fra le note', 'I nomi delle note', 'Le dita sui fori'],
    'Per questo la riconosci anche se comincia da un’altra nota.')
] },

{ id: 'fa-sol-acuti', titolo: 'Fa e Sol acuti', passi: [
  sp('Il pollice resta così', [
    'Per il <b>Sol acuto</b> fai le dita del Sol, 1, 2 e 3, con il pollice a metà.',
    'Per il <b>Fa acuto</b> guarda il disegno del tuo flauto. Sul <b>barocco</b> attento: il foro 7 resta aperto, mentre nel Fa basso è chiuso. Sul <b>tedesco</b> davanti le dita sono quelle del Fa basso.'], { ...fl(['E5', 'F5', 'G5']), ...au('E5*2 F5*2 G5*2', 76) }),
  fo('G5', 'Come il Sol, ma con il pollice a metà.', 'Chiudi i fori per il Sol acuto'),
  ti('G5', 'Tieni un Sol acuto', ['L’aria è veloce e sottile. La gola resta aperta, come quando sbadigli.'],
    ['Il suono è limpido, anche piano.'],
    ['Soffiare forte per “arrivarci”: la nota sale troppo e punge.', 'Pollice troppo chiuso: esce il Sol normale.']),
  fo('F5', 'Pollice a metà, e davanti le dita giuste per il tipo di flauto che hai scelto.'),
  ti('F5', 'Tieni un Fa acuto', ['Parti dal Mi acuto, che conosci. Poi cambia le dita e tieni fermo il pollice.'],
    ['Lo spiraglio resta della stessa misura.'],
    ['Usare le dita dell’altro tipo di flauto: il Fa esce troppo alto o troppo basso.']),
  sp('In cima al pentagramma', [
    'Il Fa acuto sta sulla <b>quinta riga</b>, la più alta. Il Sol acuto sta appena sopra.'], { ...righe(['D5', 'E5', 'F5', 'G5']), ...au('D5 E5 F5 G5*2', 84) }),
  le(['D5', 'E5', 'F5', 'G5'], ['Re', 'Mi', 'Fa', 'Sol']),
  pr('Mi, Fa, Sol, in alto', [
    'Mi, Fa, Sol, Fa: una nota per clic, tutte acute. Il pollice a metà non si muove mai.',
    'Dopo due giri riposa: le note alte stancano le labbra e l’orecchio.'],
    ['Le note hanno lo stesso colore, nessuna urla.'],
    ['Muovere il pollice a ogni nota: lavorano solo le dita davanti.'], 60, { ...clic(54), ...fl(['E5', 'F5', 'G5']), ...au('E5 F5 G5 F5 | E5 F5 G5*2', 63) }),
  sc('Che nota è?', ['Sol acuto', 'Sol', 'La', 'Mi acuto'], 'Fori 1, 2 e 3 come nel Sol, ma il pollice è a metà.', muto('G5')),
  su('Inno alla gioia, trasportato in alto', INNOACUTO, 72, 'Le due frasi che conosci, ma cominciano dal Mi acuto. Quando scendi al Re e al Do il pollice cambia: prima si stacca, poi chiude tutto.', BEET)
] },

{ id: 'sei-ottavi', titolo: 'Respirare in sei ottavi', passi: [
  sp('Un dondolio', [
    'In <b>6/8</b>, “sei ottavi”, una battuta dura <b>sei crome</b>. Si contano in due gruppi di tre: <b>uno</b> due tre, <b>quattro</b> cinque sei.',
    'La semiminima vale due crome. Quella con il punto ne vale tre.'], { ...rit(['q', 'e', 'q', 'e'], { tempo: '6/8' }), audio: { ritmo: ['q', 'e', 'q', 'e', 'e', 'e', 'e', 'q.'], bpm: 66, tempo: '6/8', clic: true } }),
  ri('Batti in 6/8: ogni clic è una croma', ['q', 'e', 'q', 'e', 'e', 'e', 'e', 'q.'], 60, 'Lunga, corta, lunga, corta, poi tre crome e una nota da tre.', { tempo: '6/8' }),
  sc('Quante crome dura una battuta di 6/8?', ['Sei', 'Otto', 'Tre'],
    'Il numero sopra dice quante, quello sotto dice quali: ottavi, cioè crome.'),
  sp('Il tempo per respirare', [
    'In molti spartiti una <b>virgola</b> in alto dice: qui respira.',
    'Il tempo del respiro si toglie <b>alla nota che finisce</b>: la accorci un poco. Quella dopo arriva puntuale.']),
  sc('Dove prendi il tempo per respirare?', ['Dalla fine della nota prima', 'Dall’inizio della nota dopo', 'Aggiungo un battito'],
    'Accorci la nota che lasci: così la musica non si ferma.'),
  sp('Una rincorsa', [
    '“Tu scendi dalle stelle” è un canto del Settecento, attribuito a Sant’Alfonso Maria de’ Liguori. Il suo dondolio ricorda le zampogne dei pastori.',
    'La melodia comincia con una nota <b>prima</b> dell’“uno”, come una rincorsa: si chiama <b>levare</b>.',
    'La prima battuta l’abbiamo aggiunta noi: due Re tenuti, che ti portano al levare.'], { audio: { ...son(`D5*1.5 D5 D5*.5 | ${STELLE_A.replace(/ B4\*\.5$/, ' -*.5')}`, 66), tempo: '6/8' } }),
  pr('Il salto al Mi', [
    'È il punto più difficile: La lungo, Mi acuto, poi le crome fino al Sol. Suona solo questo pezzo.',
    'Il pollice si piega mentre tieni ancora il La, così è pronto.'],
    ['Il Mi esce senza fischiare e la discesa scorre.'],
    ['Respirare fra La e Mi: respira prima, all’inizio della frase.'], 75, { audio: { ...son('A4*1.5 E5 E5*.5 | D5*.5 E5*.5 D5*.5 C5*.5 B4*.5 A4*.5 | G4*3', 54), tempo: '6/8' } }),
  su('Tu scendi dalle stelle, la strofa', STROFA, 60, 'Dopo l’introduzione respira, poi parti dal levare. La seconda metà si ripete, e la seconda volta finisce sul Sol.', LIG, { tempo: '6/8' }),
  sc('Che cos’è il levare?', ['Una rincorsa prima dell’“uno”', 'L’ultima nota del brano', 'Un respiro lungo'],
    'Sono le note che cominciano prima della prima battuta intera.'),
  su('Tu scendi dalle stelle, il ritornello', RITORNELLO, 60, 'Questa parte comincia sull’“uno”, senza rincorsa. Le ultime quattro battute somigliano alla fine della strofa.', LIG, { tempo: '6/8' })
] },

{ id: 'brani-interi', titolo: 'Brani interi', passi: [
  sp('Quattro frasi', [
    'L’Inno alla gioia intero ha quattro frasi. Le prime due le conosci: una resta <b>sospesa</b> sul La, l’altra torna <b>a casa</b> sul Sol.',
    'La terza è nuova: più mossa, scende fino al Re basso. Senti.',
    'Per chiudere torna la seconda frase, uguale.'], au(CENTRO, 92)),
  su('Inno alla gioia, la terza frase', CENTRO, 72, 'Due volte ci sono due crome in mezzo alla battuta. Per il Re basso calma il fiato.', BEET),
  sc('Quale dei due ascolti è la frase nuova?', [{ audio: son(CENTRO, 104) }, { audio: son(V1, 104) }],
    'Parte dal La, ha le crome e scende al Re basso.'),
  or('Metti in ordine le quattro frasi dell’Inno alla gioia', ['Sospesa', 'A casa', 'Nuova', 'A casa'],
    { perche: 'Dopo la frase nuova torna quella che finisce sul Sol.' }),
  su('Inno alla gioia, tutto intero', [V1, V2, CENTRO, V2].join(' | '), 80, 'Sedici battute. Respira alla fine di ogni frase, accorciando un poco la nota lunga. In Beethoven l’ultima frase entra un battito prima: questa è la versione più semplice.', BEET),
  pr('Studiare un brano', [
    'Scegli la battuta che si inceppa e suona <b>solo quella</b>, piano, cinque volte giuste di fila.',
    'Poi aggiungi la battuta prima, poi quella dopo. Solo alla fine riprendi dall’inizio.'],
    ['La battuta difficile ora va alla velocità delle altre.'],
    ['Ricominciare sempre da capo: l’inizio diventa bellissimo, il resto no.'], 90, clic(60)),
  sc('Una battuta si inceppa sempre. Che cosa fai?', ['La ripeto lenta, da sola', 'Riparto ogni volta dall’inizio', 'La suono più veloce'],
    'Cinque ripetizioni giuste e lente valgono più di venti veloci e sbagliate.'),
  sc('Quale parte di “Ah! vous dirai-je, maman” senti?', ['Quella di mezzo', 'L’inizio'],
    'Parte dal Re acuto e scende, due volte. L’inizio, invece, sale dal Sol.', au(MAMANG2, 104)),
  su('Ah! vous dirai-je, maman: tutta in Sol', [MAMANG, MAMANG2, MAMANG].join(' | '), 76, 'L’inizio, la parte di mezzo, di nuovo l’inizio. Prova a suonare la parte di mezzo più piano, ma senza far calare la nota.', MAMA),
  sp('Da qui in avanti', [
    'Hai tutte le note della scala dal Do basso al Sol acuto, più il Fa♯ e il Si♭. Bastano per moltissima musica.',
    'Quindici minuti al giorno valgono più di due ore la domenica: note tenute, una scala, un brano.',
    'In <b>Allenati</b> trovi il Canzoniere con tutti i brani, e il gioco “Che nota fanno?” per ripassare i fori.'])
] }
] }

] });
}
