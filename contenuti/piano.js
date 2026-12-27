/* Pianoforte, livello base: dalla tastiera alle due mani e ai primi accordi */
{
const sp = (titolo, testo, x) => ({ t: 'spiega', titolo, testo, ...x });
const sc = (d, opz, perche, x) => ({ t: 'scelta', d, opz, perche, ...x });
const ab = (d, coppie, x) => ({ t: 'abbina', d, coppie, ...x });
const or = (d, giusto, x) => ({ t: 'ordina', d, giusto, ...x });
const ta = (d, note, x) => ({ t: 'tasti', d, note, da: 'C4', a: 'B4', nomi: false, ...x });
const le = (nota, opz, chiave = 'sol') => ({ t: 'leggi', nota, chiave, ...(opz ? { opz } : {}) });
const pi = (nota, chiave = 'sol') => ({ t: 'piazza', nota, chiave });
const ri = (d, figure, bpm, perche) => ({ t: 'ritmo', d, figure, tempo: '4/4', bpm, ascolta: true, nascosto: false, perche });
const pr = (titolo, testo, ok, errori, sec, x) => ({ t: 'pratica', titolo, testo, ok, errori, sec, ...x });
const su = (titolo, seq, bpm, testo, brano) => ({ t: 'suona', strum: 'piano', titolo, seq, bpm, testo, ...(brano ? { brano } : {}) });
const ac = (n, testo, ok, errori) => ({ t: 'accordo', n, testo, ok, errori });
const ca = (acc, bpm, battiti, giri, testo, ok, errori) => ({ t: 'cambio', acc, bpm, battiti, giri, testo, ok, errori });

/* posizione di Do: ogni nota ha il suo dito, a sinistra (Do3-Sol3) e a destra (Do4-Sol4) */
const SIN = { C3: 5, D3: 4, E3: 3, F3: 2, G3: 1 }, DES = { C4: 1, D4: 2, E4: 3, F4: 4, G4: 5 }, DITO = { ...SIN, ...DES };
/* 'E4 F4*2 A4:5*.5 | C3+E4 ...' (* = battiti, : = dito diverso dal solito, | = battuta, + = insieme, solo per dueVoci) */
const voci = s => s.split(/[\s|]+/).filter(Boolean).map(x => { const [q, b] = x.split('*'), [n, d] = q.split(':'); return [n, +(b || 1), d ? +d : DITO[n]]; });
const mel = s => voci(s);
const son = (s, bpm = 80, x) => ({ seq: voci(s).map(([n, b]) => [n, b]), bpm, strum: 'piano', ...x });
/* due voci (note insieme = '+'): bassi e melodia restano a suonare ognuno fino alla propria nota successiva.
   Ogni voce = [note, durata, volume, per quanti battiti risuona]; il volume pareggia le note sole e quelle insieme */
const dueVoci = (s, bpm) => { const v = voci(s).map(([n, b]) => [n.split('+'), b]), basso = n => Musica.midi(n) < 60, dura = (n, i) => { let t = v[i][1]; for (let j = i + 1; j < v.length && !v[j][0].some(x => basso(x) === basso(n)); j++) t += v[j][1]; return t; };
  return { seq: v.map(([n, b], i) => n.length > 1 ? [n, b, 1, n.map(x => dura(x, i))] : [n[0], b, .62, dura(n[0], i)]), bpm, strum: 'piano' }; };
const acc = (bpm, ...x) => ({ seq: x.map(([n, b]) => [n.split('+'), b]), bpm, strum: 'piano' });
const img = n => ({ fig: { k: 'img', n } });
const kb = (da, a, dita, x) => ({ fig: { k: 'tastiera', da, a, evid: Object.keys(dita), dita, ...x } });
const pent = (note, x) => ({ fig: { k: 'pentagramma', chiave: 'sol', note, ...x } });
const pentFa = (note, x) => ({ fig: { k: 'pentagramma', chiave: 'fa', note, ...x } });
const SINISTRA = { da: 'C3', a: 'B3' };

const GIOIA1 = 'E4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | E4*1.5 D4*.5 D4*2';
const GIOIA2 = 'E4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | D4*1.5 C4*.5 C4*2';
const GIOIA1S = 'E3 E3 F3 G3 | G3 F3 E3 D3 | C3 C3 D3 E3 | E3*1.5 D3*.5 D3*2';
const GIOIA2S = 'E3 E3 F3 G3 | G3 F3 E3 D3 | C3 C3 D3 E3 | D3*1.5 C3*.5 C3*2';
const LUNA = 'C4 C4 C4 D4 | E4*2 D4*2 | C4 E4 D4 D4 | C4*4';
const LUNAS = 'C3 C3 C3 D3 | E3*2 D3*2 | C3 E3 D3 D3 | C3*4';
const HANS = 'G4 E4 E4*2 | F4 D4 D4*2 | C4 D4 E4 F4 | G4 G4 G4*2 | G4 E4 E4*2 | F4 D4 D4*2 | C4 E4 G4 G4 | C4*4';
const LARGO = 'E4*1.5 G4*.5 G4*2 | E4*1.5 D4*.5 C4*2 | D4 E4 G4*1.5 E4*.5 | D4*4 | E4*1.5 G4*.5 G4*2 | E4*1.5 D4*.5 C4*2 | D4 E4 D4*1.5 C4*.5 | C4*4';
const JINGLE = 'E4 E4 E4*2 | E4 E4 E4*2 | E4 G4 C4*1.5 D4*.5 | E4*4 | F4 F4 F4*1.5 F4*.5 | F4 E4 E4 E4*.5 E4*.5 | E4 D4 D4 E4 | D4*2 G4*2';
const MARTINO1 = 'C4 D4 E4 C4 | C4 D4 E4 C4 | E4 F4 G4*2 | E4 F4 G4*2';
const VELOCE = 'G4:4*.5 A4:5*.5 G4:4*.5 F4:3*.5 E4:2 C4:1';
const FINALE = 'C4 G3 C4*2 | C4 G3 C4*2';
/* due mani: il basso (o l’accordo) cade sul primo battito */
const INNO2M1 = 'C3+E4 E4 F4 G4 | G3+G4 F4 E4 D4 | C3+C4 C4 D4 E4 | G3+E4*1.5 D4*.5 D4*2';
const INNO2M2 = 'C3+E4 E4 F4 G4 | G3+G4 F4 E4 D4 | C3+C4 C4 D4 E4 | G3+D4*1.5 C4*.5 C3+C4*2';
const INNOAC1 = 'C3+E3+G3+E4 E4 F4 G4 | B2+F3+G3+G4 F4 E4 D4 | C3+E3+G3+C4 C4 D4 E4 | B2+F3+G3+E4*1.5 D4*.5 D4*2';
const INNOAC2 = 'C3+E3+G3+E4 E4 F4 G4 | B2+F3+G3+G4 F4 E4 D4 | C3+E3+G3+C4 C4 D4 E4 | B2+F3+G3+D4*1.5 C4*.5 C3+E3+G3+C4*2';
const LUNASP = 'C3+C4 G3+C4 E3+C4 G3+D4 | C3+E4 G3 B2+D4 G3 | C3+C4 G3+E4 B2+D4 G3+D4 | C3+C4*4';
const BEET = 'Ludwig van Beethoven, tema dalla Nona sinfonia (1824)';
const MART = 'Canone popolare francese (“Frère Jacques”)';
const LUN = 'Melodia popolare francese';

Corsi.aggiungi({ id: 'piano', unita: [

/* ───────────────────────── 1. CONOSCERE LA TASTIERA ───────────────────────── */
{ id: 'tastiera', titolo: 'Conoscere la tastiera', desc: 'Tasti bianchi e neri, i nomi delle note e come sedersi', livello: 'base', lezioni: [

{ id: 'bianchi-neri', titolo: 'Tasti bianchi e tasti neri', passi: [
  sp('La tastiera', [
    'Va bene un pianoforte, una tastiera elettronica anche piccola, oppure quella sullo schermo.',
    'I tasti a sinistra danno suoni <b>gravi</b>, cioè bassi. Quelli a destra danno suoni <b>acuti</b>, cioè alti.'],
    { fig: { k: 'tastiera', da: 'C4', a: 'B5', evid: [] }, audio: son('C3:1 G3 C4 G4 C5:1 G5:1', 100) }),
  sc('Verso quale lato della tastiera vanno queste note?', ['Verso destra', 'Verso sinistra'],
    'Il suono diventa sempre più acuto: si va verso destra.', { audio: son('C3 E3 G3 C4 E4 G4', 110) }),
  pr('Da una parte all’altra', [
    'Con l’indice destro suona un tasto bianco ogni tanto, partendo da sinistra. Ascolta il suono che sale.',
    'Poi torna indietro.'],
    ['Senti con chiarezza il grave a sinistra e l’acuto a destra.'],
    ['Picchiare il tasto: basta appoggiare il dito e lasciarlo scendere.'], 40),
  sp('La mappa dei tasti neri', [
    'I tasti neri sono a gruppi: due, tre, due, tre.',
    'È la tua mappa. Senza quei gruppi i tasti bianchi sembrerebbero tutti uguali.'], { fig: { k: 'tastiera', da: 'C4', a: 'B5', evid: [] } }),
  ta('Tocca i due tasti neri vicini, da sinistra a destra', ['C#4', 'D#4'], { perche: 'Questo è il gruppo di due.' }),
  ta('Tocca i tre tasti neri vicini, da sinistra a destra', ['F#4', 'G#4', 'A#4'], { perche: 'Questo è il gruppo di tre.' }),
  pr('Trova tutti i gruppi', [
    'Con indice e medio insieme, suona tutti i gruppi di due neri, da sinistra a destra.',
    'Poi, con tre dita, tutti i gruppi di tre.'],
    ['Riconosci i gruppi a colpo d’occhio, senza contare.'],
    ['Guardare i tasti bianchi: per orientarti guarda sempre i neri.'], 60),
  sc('Come sono messi i tasti neri?', ['A gruppi di due e di tre', 'Tutti alla stessa distanza', 'A gruppi di quattro'],
    'Due, tre, due, tre: sempre così, per tutta la tastiera.'),
  sc('Quale suono viene da un tasto più a destra?', [{ audio: son('C6:1*2', 60) }, { audio: son('C3*2', 60) }],
    'Il più acuto dei due è più a destra.')
] },

{ id: 'nomi-tasti', titolo: 'I nomi dei tasti bianchi', passi: [
  sp('Sette nomi', [
    'I tasti bianchi hanno sette nomi: <b>Do, Re, Mi, Fa, Sol, La, Si</b>.',
    'Dopo il Si si ricomincia da Do, lungo tutta la tastiera.'],
    { fig: { k: 'tastiera', da: 'C4', a: 'B5', evid: [], nomi: true }, audio: son('C4 D4 E4 F4 G4 A4:1 B4:1 C5:1', 110) }),
  or('I nomi delle note, partendo da Do', ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'], { perche: 'Sette nomi, sempre in quest’ordine verso destra.' }),
  sp('Come trovare Do e Fa', [
    'Cerca due tasti neri vicini. Il tasto bianco subito alla loro sinistra è un <b>Do</b>.',
    'Cerca tre tasti neri vicini. Il tasto bianco subito alla loro sinistra è un <b>Fa</b>.'],
    { fig: { k: 'tastiera', da: 'C4', a: 'B4', evid: ['C4', 'F4'], nomi: true } }),
  ta('Tocca il Do', ['C4'], { perche: 'Il Do è subito a sinistra dei due neri.' }),
  ta('Tocca il Fa', ['F4'], { perche: 'Il Fa è subito a sinistra dei tre neri.' }),
  sc('Quale tasto bianco sta in mezzo ai due neri vicini?', ['Re', 'Do', 'Mi'],
    'Do a sinistra dei due neri, Re in mezzo, Mi a destra.'),
  pr('Tutti i Do, tutti i Fa', [
    'Sulla tua tastiera suona tutti i Do, da sinistra a destra. Di’ il nome a voce.',
    'Poi tutti i Fa. Se ne hai solo uno o due va benissimo.'],
    ['Trovi ogni Do guardando i due neri, senza contare da capo.'],
    ['Confondere Do e Fa: controlla se i neri sono due o tre.'], 60),
  ta('Tocca Do, Mi, Sol', ['C4', 'E4', 'G4']),
  ta('Tocca Re, Fa, La', ['D4', 'F4', 'A4']),
  sc('Dopo il Si, andando verso destra, quale nota viene?', ['Do', 'La', 'Re'],
    'I sette nomi ricominciano da capo.')
] },

{ id: 'sedersi-piano', titolo: 'Sedersi e usare le dita', passi: [
  sp('Come sedersi', [
    'Siediti sulla metà davanti della panca, o di una sedia, con i piedi per terra.',
    'L’altezza è giusta quando gli avambracci sono quasi orizzontali, al livello dei tasti.',
    'Se usi lo schermo, appoggia il telefono su un tavolo.'], img('piano-seduto')),
  pr('Trova la tua distanza', [
    'Appoggia le dita sui tasti. I gomiti stanno un po’ davanti al busto, liberi.',
    'Se sei troppo in basso, metti un cuscino duro. Lascia cadere le braccia, poi rimettile sui tasti: tre volte.'],
    ['Le spalle sono basse e i polsi non sono piegati.'],
    ['Sederti troppo vicino: i gomiti finiscono contro i fianchi.'], 45, img('piano-seduto')),
  sc('Quando è giusta l’altezza della sedia al pianoforte?', ['Quando gli avambracci sono orizzontali', 'Quando le ginocchia toccano i tasti', 'Quando le braccia sono tese in avanti'],
    'Con gli avambracci orizzontali i polsi restano dritti e comodi.'),
  sp('Le dita hanno un numero', [
    'Da 1 a 5, uguali nelle due mani: <b>1</b> pollice, <b>2</b> indice, <b>3</b> medio, <b>4</b> anulare, <b>5</b> mignolo.',
    'Le mani sono allo specchio: i due pollici si guardano.'], img('piano-mani')),
  ab('Al pianoforte, che numero ha ogni dito?', [['Pollice', '1'], ['Indice', '2'], ['Medio', '3'], ['Anulare', '4'], ['Mignolo', '5']]),
  pr('Dita curve sul tavolo', [
    'Posa la mano destra su un tavolo come se coprisse una pallina. Batti un dito per volta: 1, 2, 3, 4, 5 e ritorno.',
    'Poi fai lo stesso con la sinistra.'],
    ['Si muove un dito solo e gli altri riposano sul tavolo.'],
    ['Appiattire le dita. Il pollice tocca con il lato, le altre con la punta.'], 60, img('piano-mani')),
  sc('Nella mano sinistra, che dito è il 5?', ['Il mignolo', 'Il pollice', 'Il medio'],
    'Si conta sempre dal pollice, in tutte e due le mani.'),
  sp('Unghie, pause, dolore', [
    'Tieni le unghie corte in tutte e due le mani, altrimenti le dita non restano curve.',
    'Quindici minuti quasi ogni giorno valgono più di due ore la domenica. Fai una pausa ogni 15 o 20 minuti.',
    'Se senti <b>dolore</b> a polso, braccio o schiena, fermati. Se torna ogni volta, parlane con un medico.']),
  sc('Suonando senti dolore al polso. Che cosa fai?', ['Mi fermo e controllo la posizione', 'Continuo, tanto passa', 'Premo i tasti con più forza'],
    'Il dolore non fa parte dello studio: è un segnale per fermarsi.')
] },

{ id: 'do-centrale', titolo: 'Il Do centrale', passi: [
  sp('L’ottava', [
    'Da un Do al Do successivo c’è un’<b>ottava</b>: stesso nome, suono più acuto o più grave.',
    'Il <b>Do centrale</b> è quello più vicino a metà tastiera. Nei disegni di questa app ha un puntino.'],
    { fig: { k: 'tastiera', da: 'C4', a: 'B5', evid: ['C4', 'C5'], nomi: true }, audio: son('C4*2 C5:1*2', 70) }),
  sc('Senti due Do. Com’è il secondo?', ['Un’ottava più acuto', 'Un’ottava più grave', 'Uguale al primo'],
    'Ha lo stesso nome, ma è più a destra sulla tastiera.', { audio: son('C4*2 C5:1*2', 70) }),
  ta('Tocca il Do centrale, poi il Do un’ottava sopra', ['C4', 'C5'], { a: 'B5', perche: 'Il puntino segna il Do centrale; l’altro è il Do successivo verso destra.' }),
  pr('Trovalo sul tuo strumento', [
    'Conta i Do partendo da sinistra. Su un pianoforte con 88 tasti il Do centrale è il quarto.',
    'Su una tastiera con 61 tasti di solito è il terzo. Siediti con il Do centrale davanti a te.'],
    ['Lo ritrovi subito anche dopo una pausa.'],
    ['Contare i Fa: controlla che a destra ci siano due neri, non tre.'], 45),
  sp('Ora l’app ti ascolta', [
    'L’app sente <b>una nota alla volta</b>, dal microfono o dalla tastiera sullo schermo. Va avanti quando è giusta e ti aspetta.',
    'Non vede le dita e non sente due note insieme: quello controllalo tu.']),
  su('Tre note', mel('C4 D4 E4 D4 | C4 E4 D4 C4'), 66, 'Pollice destro sul Do centrale. Segui i nomi sotto le note: a leggere il pentagramma impari fra poco.', 'Esercizio originale'),
  ta('Tocca i due Mi: prima il più grave, poi il più acuto', ['E4', 'E5'], { a: 'B5', perche: 'Il Mi è subito a destra dei due neri, in ogni ottava.' }),
  sc('Un Mi e il Mi successivo hanno lo stesso nome. Che cosa cambia?', ['L’altezza del suono', 'La durata del suono', 'Niente'],
    'Sono a un’ottava di distanza: uno è più grave, l’altro più acuto.'),
  sc('Nei disegni della tastiera, che cosa segna il puntino?', ['Il Do centrale', 'Il tasto più acuto', 'Il tasto del mignolo'],
    'Il puntino ti aiuta a capire quale parte della tastiera stai guardando.')
] }
] },

/* ───────────────────────── 2. MANO DESTRA ───────────────────────── */
{ id: 'mano-destra-do', titolo: 'Mano destra, prime melodie', desc: 'Cinque dita su cinque tasti, il pentagramma e i primi brani', livello: 'base', lezioni: [

{ id: 'posizione-do', titolo: 'La posizione di Do', passi: [
  sp('Un dito per tasto', [
    'Pollice destro sul Do centrale, poi un dito per ogni tasto bianco: <b>Do 1, Re 2, Mi 3, Fa 4, Sol 5</b>.',
    'Si chiama <b>posizione di Do</b>. La mano non si sposta: si muovono solo le dita.'],
    { ...kb('C4', 'B4', DES), audio: son('C4 D4 E4 F4 G4*2', 90) }),
  pr('Appoggia la mano', [
    'Metti le cinque dita sui loro tasti, senza premere. Conta fino a cinque, togli la mano, rimettila.',
    'Ripeti cinque volte. Trova il Do guardando i due tasti neri.'],
    ['Le dita sono curve e ognuna copre un tasto solo.'],
    ['Lasciare il pollice fuori dalla tastiera: anche lui sta sul suo tasto.'], 45, kb('C4', 'B4', DES)),
  su('Sali e scendi', mel('C4 D4 E4 F4 | G4 F4 E4 D4 | C4 E4 G4 E4 | C4*4'), 72, 'Un dito per tasto. Il numero sul tasto è il dito.', 'Esercizio originale'),
  ab('Mano destra in posizione di Do: quale dito?', [['Do', '1'], ['Re', '2'], ['Mi', '3'], ['Fa', '4'], ['Sol', '5']]),
  ta('Mano destra in posizione di Do: tocca i tasti delle dita 1, 3 e 5', ['C4', 'E4', 'G4'], { perche: 'Dito 1 sul Do, 3 sul Mi, 5 sul Sol.' }),
  pr('Note legate', [
    'Suona Do, Re, Mi, Fa, Sol e torna indietro, una nota per clic.',
    'Lascia un tasto <b>solo quando premi il successivo</b>. Le note si toccano, senza buchi: si dice <b>legato</b>.',
    'Il clic è il <b>metronomo</b>: batte un tempo sempre uguale e tu lo segui.'],
    ['Il suono è un filo unico, senza silenzi fra le note.'],
    ['Tenere giù due tasti insieme: il suono si sporca.'], 60, { metro: { bpm: 60, bar: 4 } }),
  sc('Mano destra in posizione di Do: quale dito suona il Fa?', ['Il 4', 'Il 3', 'Il 5'],
    'Do 1, Re 2, Mi 3, Fa 4.'),
  su('Tre alla volta', mel('C4 D4 E4 C4 | D4 E4 F4 D4 | E4 F4 G4 E4 | D4*2 C4*2'), 72, 'Il quarto e il quinto dito sono più deboli: vai con calma.', 'Esercizio originale'),
  sc('Queste note vanno verso destra o verso sinistra?', ['Verso sinistra', 'Verso destra'],
    'Scendono verso il grave: da Sol a Do.', { audio: son('G4 F4 E4 D4 C4*2', 100) })
] },

{ id: 'pentagramma-do', titolo: 'Cinque note sul pentagramma', passi: [
  sp('Cinque righe', [
    'La musica si scrive su cinque righe: il <b>pentagramma</b>. Le note stanno sulle righe e negli spazi. Più sono in alto, più sono acute.',
    'La <b>chiave di sol</b>, il segno all’inizio, si arrotola sulla seconda riga dal basso: lì c’è il <b>Sol</b>.'], pent(['G4'], { nomi: true })),
  sp('Dal Do al Sol', [
    'Il Do centrale sta sotto, su una piccola riga tutta sua.',
    'Poi si sale un gradino alla volta: il Re sotto la prima riga, il Mi sulla prima riga, il Fa nello spazio, il Sol sulla seconda.'],
    { ...pent(['C4', 'D4', 'E4', 'F4', 'G4'], { nomi: true }), audio: son('C4 D4 E4 F4 G4*2', 90) }),
  le(['C4', 'G4'], ['Do', 'Mi', 'Fa', 'Sol']),
  le(['D4', 'E4', 'F4'], ['Re', 'Mi', 'Fa', 'Sol']),
  pi(['C4', 'E4', 'G4']),
  sc('In chiave di sol, dove sta il Do centrale?', ['Sotto, su una piccola riga in più', 'Sulla seconda riga', 'Nello spazio più in alto'],
    'È appena sotto il pentagramma, con la sua piccola riga.'),
  pr('Dal foglio alla tastiera', [
    'Mano destra in posizione di Do. Suona queste note leggendo solo il pentagramma.',
    'Guarda il foglio, non le dita: ogni dito ha già il suo tasto.'],
    ['Quando le note salgono, le dita vanno verso destra.'],
    ['Contare le righe ogni volta: guarda se la nota sale o scende di un gradino.'], 60,
    { ...pent(['C4', 'D4', 'E4', 'F4', 'E4', 'D4', 'C4']), audio: son('C4 D4 E4 F4 E4 D4 C4*2', 80) }),
  or('Leggi le note da sinistra a destra', ['Mi', 'Sol', 'Fa', 'Do'], { extra: ['Re', 'La'], perche: 'Prima riga, seconda riga, spazio in mezzo, piccola riga sotto.', ...pent(['E4', 'G4', 'F4', 'C4']) }),
  ta('Leggi e suona', ['E4', 'F4', 'G4'], pent(['E4', 'F4', 'G4'])),
  le(['C4', 'D4', 'E4', 'F4', 'G4'])
] },

{ id: 'durate-piano', titolo: 'Note corte e note lunghe', passi: [
  sp('Quanto dura una nota', [
    'Il <b>battito</b> è il passo regolare della musica. La <b>semiminima</b> dura 1 battito, la <b>minima</b> 2, la <b>semibreve</b> 4.',
    'La linea verticale chiude la <b>battuta</b>, un gruppo di battiti.',
    'I due numeri all’inizio si leggono “quattro quarti”: ogni battuta ha quattro battiti.'],
    { fig: { k: 'ritmo', tempo: '4/4', figure: ['q', 'q', 'h', 'w'], conta: true }, audio: son('G4 G4 G4*2 G4*4', 80, { clic: true }) }),
  ab('Quanto dura ogni nota?', [[{ fig: { k: 'segno', x: 'q' } }, '1 battito'], [{ fig: { k: 'segno', x: 'h' } }, '2 battiti'], [{ fig: { k: 'segno', x: 'w' } }, '4 battiti']], { perche: 'Piena con il gambo 1, vuota con il gambo 2, vuota senza gambo 4.' }),
  ri('Batti: corta, corta, lunga', ['q', 'q', 'h', 'q', 'q', 'h'], 70, 'Sulla nota lunga batti una volta sola e conta due.'),
  sc('Come si chiama questa nota?', ['Minima', 'Semiminima', 'Semibreve'],
    'È vuota e ha il gambo: è la minima e dura due battiti.', { fig: { k: 'segno', x: 'h' } }),
  su('Au clair de la lune', mel(LUNA), 76, 'La tua prima <b>melodia</b>: note in fila che formano un motivo. Bastano le dita 1, 2 e 3.', LUN),
  sc('Quanti battiti ha una battuta in quattro quarti?', ['Quattro', 'Due', 'Tre'],
    'Il primo numero dice proprio quanti battiti ci sono.'),
  ri('Una battuta mista, poi una nota lunghissima', ['h', 'q', 'q', 'w'], 70, 'La semibreve riempie tutta la battuta: un colpo, poi conti fino a quattro.'),
  sc('Due semiminime insieme durano quanto…', ['una minima', 'una semibreve', 'una semiminima'],
    'Un battito più un battito fa due battiti, cioè una minima.'),
  pr('A tempo', [
    'Suona Au clair de la lune con il metronomo, un battito per clic.',
    'Ascolta quattro clic, poi parti. Sulle note lunghe tieni giù il tasto e conta.'],
    ['L’ultima nota resta giù per quattro clic.'],
    ['Lasciare il tasto troppo presto nelle note lunghe.'], 60, { metro: { bpm: 66, bar: 4 }, audio: son(LUNA, 80) })
] },

{ id: 'inno-gioia-piano', titolo: 'Inno alla gioia', passi: [
  sp('Un tema famoso', [
    'È il tema del finale della Nona sinfonia di Beethoven, del 1824.',
    'Sta tutto in posizione di Do: cinque note, cinque dita.'], { audio: son(GIOIA1, 96) }),
  sp('Il punto', [
    'Il <b>punto</b> accanto a una nota la allunga della metà. La semiminima col punto dura un battito e mezzo.',
    'Dopo arriva una <b>croma</b>, la nota con la codina: dura mezzo battito.'],
    { fig: { k: 'ritmo', tempo: '4/4', figure: ['q.', 'e', 'h'], conta: true }, audio: son('E4*1.5 D4*.5 D4*2 | E4*1.5 D4*.5 D4*2', 70) }),
  ri('Batti la fine della frase: lunga, corta, lunga', ['q', 'q', 'q', 'q', 'q.', 'e', 'h'], 66, 'La croma arriva subito prima del terzo battito.'),
  su('La prima frase', mel(GIOIA1), 72, 'Comincia con il dito 3 sul Mi. Se sbagli, riprendi da lì.', BEET),
  sc('Quanto dura una croma?', ['Mezzo battito', 'Un battito', 'Due battiti'],
    'Due crome stanno in un battito.'),
  su('La seconda frase', mel(GIOIA2), 72, 'È uguale alla prima, tranne le ultime tre note.', BEET),
  sc('Questa è la seconda frase dell’Inno alla gioia. Su quale nota finisce?', ['Do', 'Re', 'Sol'],
    'La prima frase si ferma sul Re, la seconda si riposa sul Do.', { audio: son(GIOIA2, 110) }),
  ta('Ascolta e ripeti: comincia dal Mi', ['E4', 'F4', 'G4'], { audio: true, perche: 'Mi, Fa, Sol: tre tasti in salita.' }),
  su('Le due frasi insieme', mel(GIOIA1 + '|' + GIOIA2), 80, 'Alla fine della prima frase respira, poi riparti.', BEET)
] },

{ id: 'melodie-salti', titolo: 'Passi e salti', passi: [
  sp('Vicine o lontane', [
    'Se due note sono su tasti bianchi vicini, la melodia fa un <b>passo</b>. Se ne scavalchi qualcuno, fa un <b>salto</b>.',
    'Sul pentagramma il passo va da una riga allo spazio accanto. Un salto piccolo va da riga a riga, o da spazio a spazio.'],
    { ...pent(['E4', 'F4', 'E4', 'G4'], { nomi: true }), audio: son('E4 F4*2 E4 G4*2', 80) }),
  sc('Da una nota all’altra: passo o salto?', ['Un salto', 'Un passo'],
    'Da riga a riga: fra Mi e Sol si scavalca il Fa.', pent(['E4', 'G4'])),
  su('Hänschen klein', mel(HANS), 80, 'Comincia dal mignolo, con un salto da Sol a Mi.', 'Melodia popolare tedesca'),
  ta('Ascolta e ripeti: comincia dal Sol', ['G4', 'E4', 'C4'], { audio: true, perche: 'Sol, Mi, Do: due salti in discesa.' }),
  su('Largo “Dal Nuovo Mondo”', mel(LARGO), 66, 'Lento e cantato. Tieni bene le note lunghe.', 'Antonín Dvořák, Sinfonia n. 9 (1893), tema semplificato'),
  sc('Queste due note fanno un passo o un salto?', ['Un passo', 'Un salto'],
    'Sono Fa e Sol, due tasti bianchi vicini.', pent(['F4', 'G4'])),
  su('Jingle Bells, il ritornello', mel(JINGLE), 88, 'Attenzione al salto da Sol a Do nella terza battuta.', 'James Lord Pierpont, 1857'),
  le(['C4', 'D4', 'E4', 'F4', 'G4']),
  or('Leggi le note: c’è un salto in mezzo', ['Do', 'Re', 'Sol', 'Fa'], { extra: ['Mi', 'La'], perche: 'Da Re a Sol si scavalcano Mi e Fa.', ...pent(['C4', 'D4', 'G4', 'F4']) })
] }
] },

/* ───────────────────────── 3. MANO SINISTRA ───────────────────────── */
{ id: 'mano-sinistra-do', titolo: 'La mano sinistra', desc: 'La stessa posizione un’ottava sotto, la chiave di basso e i bassi lunghi', livello: 'base', lezioni: [

{ id: 'posizione-sinistra', titolo: 'La sinistra in posizione', passi: [
  sp('Un’ottava sotto', [
    'La sinistra usa gli stessi cinque nomi, un’ottava più in basso: dal Do a sinistra del Do centrale fino al Sol.',
    'Il mignolo sta sul Do: <b>Do 5, Re 4, Mi 3, Fa 2, Sol 1</b>. I numeri vanno al contrario della destra.'],
    { ...kb('C3', 'B3', SIN), audio: son('C3 D3 E3 F3 G3*2', 90) }),
  pr('Appoggia la sinistra', [
    'Trova il Do un’ottava sotto quello centrale e posaci il mignolo. Le altre dita vengono da sole.',
    'Conta fino a cinque, togli la mano, rimettila. Cinque volte.'],
    ['Il polso è dritto e il pollice sta sul Sol, non nell’aria.'],
    ['Mettere il pollice sul Do: a sinistra sul Do c’è il mignolo.'], 45, kb('C3', 'B3', SIN)),
  su('Sali e scendi con la sinistra', mel('C3 D3 E3 F3 | G3 F3 E3 D3 | C3 E3 G3 E3 | C3*4'), 66, 'Comincia dal mignolo. È più lento della destra: è normale.', 'Esercizio originale'),
  ab('Mano sinistra in posizione di Do: quale dito?', [['Do', '5'], ['Re', '4'], ['Mi', '3'], ['Fa', '2'], ['Sol', '1']]),
  ta('Mano sinistra in posizione di Do: tocca i tasti delle dita 5, 3 e 1', ['C3', 'E3', 'G3'], { ...SINISTRA, perche: 'Dito 5 sul Do, 3 sul Mi, 1 sul Sol.' }),
  sc('Mano sinistra in posizione di Do: quale dito suona il Re?', ['Il 4', 'Il 2', 'Il 5'],
    'Do 5, Re 4: a sinistra i numeri scendono mentre le note salgono.'),
  pr('Il mignolo pigro', [
    'Suona Do, Re, Do, Re con le dita 5 e 4, una nota per clic. Poi Do, Mi, Do, Sol.',
    'Il mignolo suona con la punta, aiutato da un piccolo peso della mano.'],
    ['Il Do si sente quanto le altre note.'],
    ['Sdraiare il mignolo sul tasto, o tenere il polso storto per aiutarlo.'], 60, { metro: { bpm: 56, bar: 4 } }),
  su('In discesa', mel('G3 F3 E3 G3 | F3 E3 D3 F3 | E3 D3 C3 E3 | D3*2 C3*2'), 66, 'Ora comincia dal pollice, sul Sol.', 'Esercizio originale'),
  sc('In posizione di Do, quale nota suona il dito 3 in tutte e due le mani?', ['Mi', 'Fa', 'Re'],
    'Il medio è in mezzo: a destra e a sinistra capita sempre sul Mi.')
] },

{ id: 'chiave-di-basso', titolo: 'La chiave di basso', passi: [
  sp('Un segno per le note gravi', [
    'Le note gravi si scrivono con un altro segno all’inizio: la <b>chiave di basso</b>, o chiave di fa.',
    'I suoi due puntini abbracciano la quarta riga dal basso: lì c’è il <b>Fa</b>, quello del dito 2 della sinistra.'], pentFa(['F3'], { nomi: true })),
  sp('Dal Do al Sol', [
    'Il Do della sinistra sta nel secondo spazio dal basso.',
    'Poi si sale: Re sulla riga di mezzo, Mi nello spazio, Fa sulla quarta riga, Sol nello spazio più in alto.'],
    { ...pentFa(['C3', 'D3', 'E3', 'F3', 'G3'], { nomi: true }), audio: son('C3 D3 E3 F3 G3*2', 90) }),
  le(['F3', 'C3'], ['Do', 'Mi', 'Fa', 'Sol'], 'fa'),
  le(['D3', 'E3', 'G3'], ['Do', 'Re', 'Mi', 'Sol'], 'fa'),
  pi(['F3', 'D3', 'E3'], 'fa'),
  sc('A che cosa serve la chiave di basso?', ['A scrivere le note gravi', 'A suonare più piano', 'A scrivere le note acute'],
    'Per le note acute c’è la chiave di sol.'),
  or('Chiave di basso: leggi le note da sinistra a destra', ['Do', 'Mi', 'Sol', 'Fa'], { extra: ['Re', 'La'], perche: 'Tre spazi in salita, poi la quarta riga, quella dei due puntini.', ...pentFa(['C3', 'E3', 'G3', 'F3']) }),
  ta('Leggi e suona con la sinistra', ['C3', 'D3', 'E3'], { ...SINISTRA, ...pentFa(['C3', 'D3', 'E3']) }),
  su('Leggi senza guardare le dita', mel('E3 D3 C3 D3 | E3 F3 G3*2 | G3 F3 E3 D3 | C3*4'), 66, 'Tieni gli occhi sulle note scritte: le dita sono già al loro posto.', 'Esercizio originale'),
  le(['C3', 'D3', 'E3', 'F3', 'G3'], null, 'fa')
] },

{ id: 'melodie-sinistra', titolo: 'Melodie con la sinistra', passi: [
  sp('Stessa melodia, altra mano', [
    'Le melodie che conosci funzionano anche a sinistra, un’ottava più in basso.',
    'Cambiano solo le dita: dove la destra usava l’1, la sinistra usa il 5.'], { audio: son(LUNAS, 90) }),
  su('Au clair de la lune, a sinistra', mel(LUNAS), 72, 'Dita 5, 4 e 3. Il primo Do è del mignolo.', LUN),
  sc('In posizione di Do, con quale dito la sinistra suona il Do?', ['Con il 5', 'Con l’1', 'Con il 3'],
    'A sinistra il mignolo sta sulla nota più grave.'),
  sc('Senti la stessa melodia due volte. La seconda volta è…', ['un’ottava più in basso', 'un’ottava più in alto', 'uguale alla prima'],
    'Prima la destra, poi la sinistra: stessi nomi, suono più grave.', { audio: son('E4 E4 F4 G4*2 E3 E3 F3 G3*2', 90) }),
  su('Inno alla gioia a sinistra, prima frase', mel(GIOIA1S), 66, 'Comincia con il dito 3, come a destra.', BEET),
  le(['C3', 'D3', 'E3', 'F3', 'G3'], null, 'fa'),
  su('Inno alla gioia a sinistra, seconda frase', mel(GIOIA2S), 66, 'Le ultime tre note: Re lungo, Do corto, Do lungo.', BEET),
  ta('Ascolta e ripeti: comincia dal Do', ['C3', 'E3', 'G3'], { ...SINISTRA, audio: true, perche: 'Do, Mi, Sol: due salti in salita.' }),
  pr('Prima la destra, poi la sinistra', [
    'Suona la prima frase dell’Inno con la destra. Subito dopo, senza fermarti, con la sinistra.',
    'Ascolta se le due mani sono ugualmente regolari.'],
    ['Le due mani hanno la stessa velocità e un volume simile.'],
    ['Accelerare con la destra e poi inciampare con la sinistra: parti dalla velocità della sinistra.'], 90, { audio: son(GIOIA1, 84) })
] },

{ id: 'bassi-lunghi', titolo: 'I bassi lunghi', passi: [
  sp('Che cosa sono i bassi', [
    'Mentre la destra suona la melodia, la sinistra spesso tiene poche note lunghe e gravi: sono i <b>bassi</b>.',
    'Per cominciare ne bastano due: Do con il mignolo e Sol con il pollice.'],
    { ...kb('C3', 'B3', { C3: 5, G3: 1 }), audio: son('C3*4 G3*4 C3*4', 100) }),
  su('Do e Sol', mel('C3*4 | G3*4 | C3*4 | G3*4 | C3*2 G3*2 | C3*2 G3*2 | G3*4 | C3*4'), 80, 'Conta ogni nota fino in fondo prima di passare alla successiva.', 'Esercizio originale'),
  ri('Batti: una lunghissima, due lunghe', ['w', 'h', 'h'], 70, 'La semibreve dura quattro battiti, la minima due.'),
  sc('Quanto dura una semibreve?', ['Quattro battiti', 'Due battiti', 'Un battito'],
    'In quattro quarti riempie tutta la battuta.'),
  pr('Tieni giù il tasto', [
    'Suona un Do e tienilo per quattro clic. Poi un Sol per quattro clic.',
    'Mentre tieni il tasto la mano si rilassa: basta il peso del dito.'],
    ['La nuova nota arriva esattamente quando finisce la vecchia.'],
    ['Premere sempre più forte mentre aspetti: dopo il colpo la forza non serve.'], 60, { metro: { bpm: 60, bar: 4 } }),
  ta('Tocca i bassi Do, Sol, Do', ['C3', 'G3', 'C3'], { ...SINISTRA, perche: 'Do con il mignolo, Sol con il pollice, Do con il mignolo.' }),
  sc('Mano sinistra in posizione di Do: con quali dita suoni Do e Sol?', ['Do con il 5, Sol con l’1', 'Do con l’1, Sol con il 5', 'Do con il 4, Sol con il 2'],
    'Mignolo sulla nota più grave, pollice su quella più acuta.'),
  su('Anche il Fa', mel('C3*2 F3*2 | C3*2 G3*2 | F3*2 G3*2 | C3*4'), 76, 'Il Fa è del dito 2, accanto al pollice.', 'Esercizio originale'),
  pr('Canticchia e accompagna', [
    'Canticchia la prima frase dell’Inno alla gioia. Con la sinistra tieni un basso per battuta: Do, Sol, Do, Sol.',
    'L’esempio ti fa sentire come stanno insieme.'],
    ['Cambi basso ogni quattro battiti, senza perdere la melodia.'],
    ['Seguire il ritmo della melodia con la sinistra: i bassi restano lunghi.'], 60, { audio: dueVoci(INNO2M1, 80) })
] }
] },

/* ───────────────────────── 4. LE DUE MANI ───────────────────────── */
{ id: 'due-mani', titolo: 'Le due mani', desc: 'Prima una alla volta, poi insieme con note lunghe', livello: 'base', lezioni: [

{ id: 'mani-alternate', titolo: 'Domanda e risposta', passi: [
  sp('Una mano alla volta', [
    'Metti tutte e due le mani in posizione di Do: la destra dal Do centrale, la sinistra un’ottava sotto.',
    'Per ora non suonano insieme: una fa la domanda, l’altra risponde.'],
    { ...kb('C3', 'B4', DITO), audio: son('E4 D4 C4*2 | E3 D3 C3*2', 84) }),
  pr('Prepara le due mani', [
    'Trova il Do centrale con il pollice destro. Un’ottava sotto, il mignolo sinistro.',
    'Posa tutte le dita, conta fino a cinque, togli le mani. Ripeti cinque volte.'],
    ['Le due mani arrivano sui tasti nello stesso momento.'],
    ['Alzare le spalle quando usi due mani: lasciale cadere.'], 45, kb('C3', 'B4', DITO)),
  su('L’eco', mel('E4 D4 C4*2 | E3 D3 C3*2 | G4 F4 E4*2 | G3 F3 E3*2'), 72, 'Due pentagrammi: sopra le note della destra, sotto quelle della sinistra, che ripete più in basso.', 'Esercizio originale'),
  ta('Tocca il Do della destra, poi quello della sinistra', ['C4', 'C3'], { da: 'C3', a: 'B4', perche: 'La destra comincia dal Do centrale, quello con il puntino.' }),
  sp('Due pentagrammi', [
    'Nella musica per pianoforte ci sono due pentagrammi, uno sopra l’altro.',
    'Sopra, in chiave di sol, suona di solito la destra. Sotto, in chiave di basso, di solito la sinistra.']),
  sc('Musica per pianoforte: chi suona di solito il pentagramma in basso?', ['La mano sinistra', 'La mano destra', 'Tutte e due a turno'],
    'In basso ci sono le note gravi, che stanno a sinistra sulla tastiera.'),
  su('Dalla destra alla sinistra', mel('C4 D4 E4 F4 | G4*4 | G3 F3 E3 D3 | C3*4'), 76, 'La destra sale, la sinistra scende e riporta a casa.', 'Esercizio originale'),
  sc('Tutte e due le mani in posizione di Do: chi suona il Do centrale?', ['Il pollice destro', 'Il pollice sinistro', 'Il mignolo sinistro'],
    'Il pollice sinistro è sul Sol, il mignolo sinistro sul Do più grave.'),
  pr('Senza buchi', [
    'Suona l’eco con il metronomo: una battuta alla destra, una alla sinistra.',
    'Mentre una mano suona la nota lunga, l’altra è già pronta sui tasti.'],
    ['Non si sente il momento in cui cambia la mano.'],
    ['Guardare una mano e dimenticare l’altra: guarda in mezzo.'], 60, { metro: { bpm: 60, bar: 4 }, audio: son('E4 D4 C4*2 | E3 D3 C3*2 | G4 F4 E4*2 | G3 F3 E3*2', 76) })
] },

{ id: 'fra-martino-piano', titolo: 'Fra Martino', passi: [
  sp('Un tasto più in là', [
    'Fra Martino usa anche il <b>La</b>, il tasto dopo il Sol. Sul pentagramma sta nel secondo spazio.',
    'Per arrivarci la mano destra si sposta un attimo: 5 sul La, 4 sul Sol. Poi torna in posizione di Do.'],
    { ...kb('C4', 'B4', { C4: 1, E4: 2, F4: 3, G4: 4, A4: 5 }), audio: son(VELOCE, 72) }),
  le(['A4', 'G4', 'F4'], ['Fa', 'Sol', 'La', 'Mi']),
  su('Fra Martino, prima parte', mel(MARTINO1), 80, 'Posizione di Do. Ogni pezzetto si ripete due volte.', MART),
  su('Il pezzo veloce', mel(VELOCE + '|' + VELOCE), 60, 'Dita 4, 5, 4, 3, 2, 1. Le prime quattro note durano mezzo battito.', MART),
  sc('Se il mignolo destro va sul La, quale dito suona il Sol?', ['Il 4', 'Il 5', 'Il 3'],
    'Le dita si spostano tutte di un tasto: 5 sul La, 4 sul Sol.'),
  ta('Il finale: Do centrale, Sol della sinistra, Do centrale', ['C4', 'G3', 'C4'], { da: 'C3', a: 'B4', perche: 'Il Sol grave è del pollice sinistro.' }),
  su('Il finale a due mani', mel(FINALE), 72, 'Do con il pollice destro, Sol grave con il pollice sinistro.', MART),
  sc('Nel finale di Fra Martino, chi suona il Sol grave?', ['Il pollice sinistro', 'Il mignolo destro', 'Il mignolo sinistro'],
    'In posizione di Do il pollice sinistro è già sul Sol.'),
  su('Fra Martino tutto intero', mel(MARTINO1 + '|' + VELOCE + '|' + VELOCE + '|' + FINALE), 72, 'Tieni la sinistra pronta sul Sol fin dall’inizio.', MART)
] },

{ id: 'mani-insieme', titolo: 'Insieme, con note lunghe', passi: [
  sp('Allo specchio', [
    'Il modo più facile di suonare a due mani è usare <b>le stesse dita</b> nello stesso momento.',
    'I due pollici partono insieme, Sol a sinistra e Do a destra. Poi 2, 3, 4, 5: le mani si allontanano.'],
    { ...kb('C3', 'B4', DITO), audio: dueVoci('G3+C4 F3+D4 E3+E4 D3+F4 C3+G4*2', 66) }),
  pr('Le mani si allontanano', [
    'Pollici insieme, poi i 2, i 3, i 4, i 5. Torna indietro allo stesso modo.',
    'Qui l’app non ti ascolta: sente solo una nota alla volta. Giudica con l’orecchio.'],
    ['Le due note cadono insieme, come un suono solo.'],
    ['Una mano arriva prima: rallenta finché coincidono.'], 90, { metro: { bpm: 50, bar: 4 }, audio: dueVoci('G3+C4 F3+D4 E3+E4 D3+F4 C3+G4 D3+F4 E3+E4 F3+D4 G3+C4*2', 66) }),
  sc('Quante note senti nello stesso momento?', ['Due', 'Una', 'Cinque'],
    'Una grave e una acuta, suonate insieme.', { audio: dueVoci('C3+E4*3', 60) }),
  pr('Il basso sta fermo, la destra cammina', [
    'La sinistra preme il Do e lo tiene. La destra suona Do, Re, Mi, Fa.',
    'Poi la sinistra passa al Sol mentre la destra suona Sol, Fa, Mi, Re. Finite insieme sul Do.'],
    ['Il basso continua a suonare sotto le quattro note.'],
    ['La sinistra si alza ogni volta che la destra suona: lasciala pesare sul tasto.'], 90, { audio: dueVoci('C3+C4 D4 E4 F4 | G3+G4 F4 E4 D4 | C3+C4*4', 72) }),
  sc('La sinistra tiene una semibreve, la destra suona quattro semiminime. Quando si alza la sinistra?', ['Dopo quattro battiti', 'Dopo ogni nota della destra', 'Dopo due battiti'],
    'La semibreve dura quattro battiti, quanto tutte e quattro le semiminime.'),
  ab('Tutte e due le mani in posizione di Do: chi suona?', [['Do centrale', 'pollice destro'], ['Do un’ottava sotto', 'mignolo sinistro'], ['Sol più grave', 'pollice sinistro'], ['Sol più acuto', 'mignolo destro']]),
  pr('Due bassi per battuta', [
    'La destra suona Mi, Fa, Sol, Fa, poi Mi, Sol, Re lungo, e chiude sul Do. La sinistra alterna Do e Sol, due battiti ciascuno, e chiude sul Do.',
    'Prima una mano, poi l’altra, poi insieme.'],
    ['Il basso cade sull’“uno” e sul “tre”.'],
    ['Provare subito insieme: se non va, torna alle mani separate.'], 90, { audio: dueVoci('C3+E4 F4 G3+G4 F4 | C3+E4 G4 G3+D4*2 | C3+C4*4', 66) }),
  sc('Ascolta le due voci insieme. Quale si muove di più?', ['Quella acuta', 'Quella grave', 'Si muovono allo stesso modo'],
    'Sotto c’è una nota sola per battuta, sopra la melodia cammina.', { audio: dueVoci('C3+C4 D4 E4 D4 | C3+C4 E4 G4 E4', 84) })
] },

{ id: 'inno-due-mani', titolo: 'Inno alla gioia a due mani', passi: [
  sp('Il piano', [
    'La destra conosce già la melodia. La sinistra usa solo Do e Sol, un basso per battuta.',
    'Prima frase: Do, Sol, Do, Sol. La seconda è uguale, ma nell’ultima battuta il Sol dura due battiti e poi torna il Do.'], { audio: dueVoci(INNO2M2, 88) }),
  su('Prima i bassi', mel('C3*4 | G3*4 | C3*4 | G3*4 | C3*4 | G3*4 | C3*4 | G3*2 C3*2'), 88, 'Sono i bassi delle due frasi. Conta fino a quattro.', 'Accompagnamento originale'),
  or('Ascolta i bassi della prima frase e mettili in ordine', ['Do', 'Sol', 'Do', 'Sol'], { audio: son('C3*2 G3*2 C3*2 G3*2', 90), perche: 'Do e Sol si alternano, uno per battuta.' }),
  pr('Le prime due battute', [
    'Destra: Mi, Mi, Fa, Sol e poi Sol, Fa, Mi, Re. Sinistra: Do, poi Sol.',
    'Le due mani suonano insieme solo sull’“uno”.'],
    ['Riesci a farle tre volte di fila senza fermarti.'],
    ['Correre nelle note facili e fermarti sul cambio di basso.'], 90, { audio: dueVoci('C3+E4 E4 F4 G4 | G3+G4 F4 E4 D4', 72) }),
  sc('Un basso lungo per ogni battuta: su quale battito cade?', ['Sul primo', 'Sul terzo', 'Sul quarto'],
    'Il primo battito è l’“uno”, quello con cui comincia la battuta.'),
  pr('Terza e quarta battuta', [
    'Destra: Do, Do, Re, Mi e poi Mi lungo, Re corto, Re lungo. Sinistra: Do, poi Sol.'],
    ['Il basso resta giù mentre la destra fa la nota corta.'],
    ['Sbagliare la durata del Mi lungo: ascolta l’esempio.'], 90, { audio: dueVoci('C3+C4 C4 D4 E4 | G3+E4*1.5 D4*.5 D4*2', 72) }),
  ta('Tocca i bassi dell’ultima battuta: Sol, poi Do', ['G3', 'C3'], { ...SINISTRA, perche: 'Dal Sol si torna a casa sul Do.' }),
  pr('La seconda frase', [
    'Le prime tre battute sono uguali. Nell’ultima: Sol con il Re lungo, poi Do insieme al Do della destra.'],
    ['Le due mani arrivano insieme sull’ultimo Do.'],
    ['Alzare la sinistra prima della fine.'], 90, { audio: dueVoci(INNO2M2, 76) }),
  sc('Su quale basso finisce l’Inno alla gioia in posizione di Do?', ['Do', 'Sol', 'Fa'],
    'Il Do è la nota di casa: melodia e basso si riposano lì.'),
  pr('Dall’inizio alla fine', [
    'Le due frasi di fila, con il metronomo. Se una nota manca, vai avanti lo stesso.',
    'Quando ti riesce tre volte, sali di cinque battiti.'],
    ['Arrivi in fondo senza ricominciare.'],
    ['Partire troppo veloce: scegli la velocità della battuta più difficile.'], 120, { metro: { bpm: 56, bar: 4 } })
] }
] },

/* ───────────────────────── 5. ACCORDI E ACCOMPAGNAMENTO ───────────────────────── */
{ id: 'accordi-piano', titolo: 'Accordi e accompagnamento', desc: 'Do, Fa, Sol, La minore, l’accordo spezzato e il primo brano completo', livello: 'base', lezioni: [

{ id: 'accordo-do', titolo: 'Il primo accordo: Do', passi: [
  sp('Uno sì, uno no', [
    'Un <b>accordo</b> sono tre o più note suonate insieme.',
    'Parti dal Do e scavalca un tasto bianco ogni volta: <b>Do, Mi, Sol</b>. È l’accordo di <b>Do maggiore</b>.'],
    { ...kb('C4', 'B4', { C4: 1, E4: 3, G4: 5 }), audio: acc(70, ['C4', 1], ['E4', 1], ['G4', 1], ['C4+E4+G4', 3]) }),
  ac('C', ['Mano destra: pollice sul Do, medio sul Mi, mignolo sul Sol.', 'Le dita 2 e 4 restano un po’ sollevate, rilassate.'],
    ['Le tre note partono insieme e si sentono tutte.'],
    ['Il mignolo suona in ritardo o troppo piano.', 'Il 2 o il 4 sfiorano un tasto in mezzo.']),
  ta('Tocca le tre note di Do maggiore, da sinistra a destra', ['C4', 'E4', 'G4'], { perche: 'Do, Mi, Sol: un tasto bianco sì e uno no.' }),
  sc('Partendo dal Do, come trovi le note di Do maggiore?', ['Un tasto bianco sì e uno no', 'Tre tasti bianchi vicini', 'Tre tasti neri'],
    'Do, scavalchi il Re, Mi, scavalchi il Fa, Sol.'),
  pr('Tre note, un suono', [
    'Suona Do maggiore sull’“uno” e tienilo fino al quattro. La mano scende tutta insieme, dal braccio.',
    'Poi alza appena il polso e ricomincia.'],
    ['Senti un colpo solo, non tre note in fila.'],
    ['Colpire dall’alto con le dita rigide: parti già a contatto con i tasti.'], 60, { metro: { bpm: 60, bar: 4 } }),
  pr('Anche con la sinistra', [
    'Stesso accordo un’ottava sotto. Mignolo sul Do, medio sul Mi, pollice sul Sol.',
    'Quattro volte con la sinistra, quattro con la destra.'],
    ['Le due mani suonano l’accordo con lo stesso volume.'],
    ['Il Do del mignolo si perde: è lui che regge l’accordo.'], 60, { ...kb('C3', 'B3', { C3: 5, E3: 3, G3: 1 }), audio: acc(60, ['C3+E3+G3', 3]) }),
  sc('Che cosa senti?', ['Tre note insieme', 'Tre note una dopo l’altra', 'Una nota sola'],
    'È un accordo: le note partono nello stesso momento.', { audio: acc(60, ['C4+E4+G4', 3]) }),
  ab('Do maggiore con la mano sinistra: quale dito?', [['Do', '5'], ['Mi', '3'], ['Sol', '1']])
] },

{ id: 'fa-e-sol', titolo: 'Fa maggiore e Sol maggiore', passi: [
  sp('La stessa forma, altrove', [
    'La mano tiene la forma 1, 3, 5 e si sposta tutta insieme.',
    'Dal Fa ottieni <b>Fa maggiore</b>: Fa, La, Do. Dal Sol ottieni <b>Sol maggiore</b>: Sol, Si, Re.'],
    { ...kb('C4', 'E5', { F4: 1, A4: 3, C5: 5 }), audio: acc(70, ['C4+E4+G4', 2], ['F4+A4+C5', 2], ['G4+B4+D5', 2], ['C4+E4+G4', 3]) }),
  ac('F', ['Pollice sul Fa, medio sul La, mignolo sul Do.', 'È la forma di Do maggiore, spostata di tre tasti bianchi verso destra.'],
    ['Le tre note partono insieme.'],
    ['Allargare o stringere la mano: la forma resta uguale.']),
  ta('Tocca le tre note di Fa maggiore, da sinistra a destra', ['F4', 'A4', 'C5'], { a: 'E5', perche: 'Fa, La, Do: un tasto bianco sì e uno no.' }),
  ca(['C', 'F'], 50, 4, 5, 'Mano destra. Suona sull’“uno”, poi sposta la mano mentre conti “tre, quattro”.',
    ['La mano arriva sopra i tasti prima del nuovo “uno”.'],
    ['Cercare le note una per una: trova il pollice, le altre dita seguono.']),
  ac('G', ['Pollice sul Sol, medio sul Si, mignolo sul Re.', 'È un tasto bianco più a destra di Fa maggiore.'],
    ['Riconosci il Sol dai tre tasti neri: è il bianco fra il primo e il secondo.'],
    ['Guardare solo il mignolo: il riferimento è il pollice.']),
  ta('Tocca le tre note di Sol maggiore, da sinistra a destra', ['G4', 'B4', 'D5'], { a: 'E5', perche: 'Sol, Si, Re.' }),
  sc('Forma 1, 3, 5 con la destra: quale nota dà il nome all’accordo?', ['Quella del pollice', 'Quella del medio', 'Quella del mignolo'],
    'Pollice sul Fa vuol dire Fa maggiore, pollice sul Sol vuol dire Sol maggiore.'),
  ca(['C', 'F', 'G', 'C'], 50, 4, 3, 'Tre accordi bastano per accompagnare moltissime canzoni.',
    ['Il ritmo non si ferma, anche se una nota è sbagliata.'],
    ['Staccare la mano troppo in alto: resta vicino ai tasti.']),
  ab('Quali note formano ogni accordo?', [['Do maggiore', 'Do, Mi, Sol'], ['Fa maggiore', 'Fa, La, Do'], ['Sol maggiore', 'Sol, Si, Re']])
] },

{ id: 'la-minore-piano', titolo: 'La minore e un giro', passi: [
  sp('Maggiore e minore', [
    'Parti dal La: La, Do, Mi. È <b>La minore</b>.',
    'A molti un accordo <b>minore</b> sembra più scuro, uno <b>maggiore</b> più luminoso.',
    'Cambia la nota di mezzo: nel minore è un tasto più vicina alla prima, contando anche i neri.'],
    { ...kb('C4', 'E5', { A4: 1, C5: 3, E5: 5 }), audio: acc(60, ['C4+E4+G4', 3], ['A4+C5+E5', 3]) }),
  ac('Am', ['Pollice sul La, medio sul Do, mignolo sul Mi.', 'Il La è il tasto bianco fra il secondo e il terzo dei tre neri.', 'In breve si scrive <b>Lam</b>: la “m” sta per minore.'],
    ['Le tre note partono insieme.'],
    ['Partire dal Sol per sbaglio: controlla i tre neri.']),
  ta('Tocca le tre note di La minore, da sinistra a destra', ['A4', 'C5', 'E5'], { a: 'E5', perche: 'La, Do, Mi.' }),
  sc('Senti due accordi che partono dalla stessa nota. Com’è il secondo?', ['Minore', 'Maggiore'],
    'Nel secondo la nota di mezzo è scesa di un tasto: è La minore.', { audio: acc(60, ['A4+C#5+E5', 3], ['A4+C5+E5', 3]) }),
  sc('Quali note hanno in comune Do maggiore e La minore?', ['Do e Mi', 'Sol e La', 'Do e Sol'],
    'Do, Mi, Sol e La, Do, Mi: per questo stanno bene vicini.'),
  sp('Un giro di accordi', [
    'Un <b>giro</b> è una fila di accordi che si ripete.',
    'Questo si trova in moltissime canzoni: Do, La minore, Fa, Sol. Poi si ricomincia.'],
    { audio: acc(84, ['C4+E4+G4', 4], ['A4+C5+E5', 4], ['F4+A4+C5', 4], ['G4+B4+D5', 4]) }),
  or('Ascolta e metti in ordine il giro: comincia da Do', ['Do', 'La minore', 'Fa', 'Sol'],
    { audio: acc(90, ['C4+E4+G4', 3], ['A4+C5+E5', 3], ['F4+A4+C5', 3], ['G4+B4+D5', 3]), perche: 'Il Sol chiude il giro e fa venire voglia di tornare al Do.' }),
  ca(['C', 'Am', 'F', 'G'], 50, 4, 3, 'Il salto più lungo è da Do a La minore: guarda subito dove va il pollice.',
    ['Il pollice arriva per primo sulla nota giusta.'],
    ['Aspettare l’ultimo battito per muoverti.']),
  sc('Quali note formano La minore?', ['La, Do, Mi', 'La, Si, Do', 'La, Re, Fa'],
    'Dal La, un tasto bianco sì e uno no.')
] },

{ id: 'accordo-spezzato', titolo: 'L’accordo spezzato', passi: [
  sp('Una nota alla volta', [
    'Se suoni le note di un accordo una dopo l’altra, hai un <b>accordo spezzato</b>.',
    'Un ordine famoso è grave, acuta, media, acuta: <b>Do, Sol, Mi, Sol</b>. Si chiama <b>basso albertino</b>, da Domenico Alberti, musicista del Settecento.'],
    { ...kb('C3', 'B3', { C3: 5, E3: 3, G3: 1 }), audio: son('C3 G3 E3 G3 | C3 G3 E3 G3', 120) }),
  or('Do maggiore come basso albertino: ascolta e metti in ordine', ['Do', 'Sol', 'Mi', 'Sol'], { audio: son('C3 G3 E3 G3', 84), perche: 'La più grave, la più acuta, quella di mezzo, la più acuta.' }),
  su('Il basso albertino', mel('C3 G3 E3 G3 | C3 G3 E3 G3 | C3 G3 E3 G3 | C3*4'), 80, 'Mano sinistra, dita 5, 1, 3, 1. Il polso dondola appena.', 'Esercizio originale'),
  sp('Sol settima, vicino vicino', [
    'Dal Do maggiore della sinistra, il mignolo va sul Si, un tasto a sinistra. L’indice va sul Fa. Il pollice resta sul Sol.',
    'Si, Fa, Sol: è una versione facile di <b>Sol settima</b>, un accordo che chiede di tornare a Do.'],
    { ...kb('A2', 'B3', { B2: 5, F3: 2, G3: 1 }), audio: acc(66, ['C3+E3+G3', 2], ['B2+F3+G3', 2], ['C3+E3+G3', 3]) }),
  ta('Tocca Sol settima facile: Si, Fa, Sol', ['B2', 'F3', 'G3'], { da: 'A2', a: 'C4', perche: 'Il Si è il tasto subito a sinistra del Do.' }),
  pr('Do e Sol settima, note insieme', [
    'Con la sinistra: Do, Mi, Sol per quattro clic, poi Si, Fa, Sol per quattro clic.',
    'Il pollice suona sempre il Sol: usalo come àncora.'],
    ['Il mignolo trova il Si senza che tu guardi.'],
    ['Spostare tutta la mano: il mignolo si allunga sul Si e l’indice scende sul Fa.'], 60, { metro: { bpm: 56, bar: 4 }, audio: acc(66, ['C3+E3+G3', 4], ['B2+F3+G3', 4], ['C3+E3+G3', 4]) }),
  sc('Sinistra: da Do, Mi, Sol a Si, Fa, Sol. Quale dito resta sul suo tasto?', ['Il pollice, sul Sol', 'Il mignolo, sul Do', 'Il medio, sul Mi'],
    'Il Sol è in tutti e due gli accordi, quindi il pollice non si muove.'),
  su('Spezzato su due accordi', mel('C3 G3 E3 G3 | B2:5 G3 F3 G3 | B2:5 G3 F3 G3 | C3 G3 E3 G3 | C3*4'), 76, 'Do, Sol settima, Sol settima, Do. Le note gravi cambiano, il pollice no.', 'Esercizio originale'),
  sc('Che cos’è un accordo spezzato?', ['Le note di un accordo una alla volta', 'Un accordo suonato male', 'Un accordo con una nota in meno'],
    'Le note sono le stesse dell’accordo, ma arrivano una dopo l’altra.')
] },

{ id: 'melodia-e-accordi', titolo: 'Melodia e accompagnamento', passi: [
  sp('Un brano completo', [
    'La destra suona la melodia, la sinistra gli accordi: è l’<b>accompagnamento</b>.',
    'Nell’Inno alla gioia bastano due accordi: Do maggiore e Sol settima facile, uno per battuta.'], { audio: dueVoci(INNOAC2, 88) }),
  pr('Solo la sinistra', [
    'Sull’“uno” di ogni battuta: Do, Sol settima, Do, Sol settima. Tieni l’accordo per quattro clic.',
    'Ripeti finché il cambio arriva da solo.'],
    ['Puoi contare a voce mentre suoni.'],
    ['Accordi più forti della melodia che verrà: suona piano.'], 60, { metro: { bpm: 60, bar: 4 }, audio: acc(80, ['C3+E3+G3', 4], ['B2+F3+G3', 4], ['C3+E3+G3', 4], ['B2+F3+G3', 4]) }),
  ta('Tocca la nota più grave di Do, poi quella di Sol settima facile', ['C3', 'B2'], { da: 'A2', a: 'C4', perche: 'Do e Si, tasti vicini: il mignolo si sposta di pochissimo.' }),
  pr('La prima frase, due mani', [
    'Una battuta alla volta, lentissimo. L’accordo cade insieme alla prima nota della battuta.',
    'Poi collega le battute a due a due.'],
    ['La melodia si sente bene sopra gli accordi.'],
    ['Fermarti a ogni battuta per sempre: appena ne sai due, uniscile.'], 120, { audio: dueVoci(INNOAC1, 72) }),
  sc('Quando suoni a due mani, che cosa deve sentirsi di più?', ['La melodia', 'L’accompagnamento', 'Il metronomo'],
    'L’accompagnamento sostiene: se è più forte, la melodia sparisce.'),
  pr('La seconda frase, due mani', [
    'Nell’ultima battuta gli accordi sono due: Sol settima sull’“uno”, Do sul “tre”.'],
    ['L’ultimo accordo e l’ultimo Do cadono insieme.'],
    ['Correre verso la fine.'], 120, { audio: dueVoci(INNOAC2, 72) }),
  sc('Con quale accordo finisce l’Inno alla gioia in posizione di Do?', ['Do maggiore', 'Sol settima', 'La minore'],
    'Sol settima chiede di tornare a casa e Do maggiore risponde.', { audio: dueVoci('B2+F3+G3+D4*1.5 C4*.5 C3+E3+G3+C4*2', 60) }),
  pr('Au clair de la lune con l’accordo spezzato', [
    'La sinistra suona una nota per battito. Prima battuta: Do, Sol, Mi, Sol.',
    'Seconda e terza battuta: Do, Sol, Si, Sol. Alla fine un Do lungo.',
    'Prima impara la sinistra da sola, poi aggiungi la destra.'],
    ['La sinistra va avanti regolare, una nota per battito, anche quando la destra tiene una nota lunga.'],
    ['La sinistra copre la destra: suonala più piano.'], 120, { audio: dueVoci(LUNASP, 76) }),
  or('Ascolta la sinistra, che comincia da Do: metti in ordine le note', ['Do', 'Sol', 'Si', 'Sol'], { extra: ['Mi'], audio: son('C3 G3 B2:5 G3', 76), perche: 'Do e Sol, poi il mignolo scende sul Si e il pollice ripete il Sol.' }),
  pr('Il tuo piccolo concerto', [
    'Scegli un brano: Inno alla gioia con gli accordi, oppure Au clair de la lune con l’accordo spezzato.',
    'Suonalo una volta dall’inizio alla fine, come se qualcuno ascoltasse. Se sbagli, continua.'],
    ['Arrivi in fondo senza fermarti.'],
    ['Ricominciare al primo errore: chi ascolta spesso non se ne accorge nemmeno.'], 120)
] }
] }
] });
}
