/* Ukulele (Sol acuto, Do, Mi, La): dal tenerlo in mano alla melodia con gli accordi sotto */
{
const sp = (titolo, testo, x) => ({ t: 'spiega', titolo, testo, ...x });
const sc = (d, opz, perche, x) => ({ t: 'scelta', d, opz, perche, ...x });
const ab = (d, coppie, x) => ({ t: 'abbina', d, coppie, ...x });
const or = (d, giusto, x) => ({ t: 'ordina', d, giusto, ...x });
const ma = (d, pos, perche) => ({ t: 'manico', d, pos, tasti: 4, perche });
const pr = (titolo, testo, ok, errori, sec, x) => ({ t: 'pratica', titolo, testo, ok, errori, sec, ...x });
const ri = (d, figure, bpm, perche, x) => ({ t: 'ritmo', d, figure, bpm, ascolta: true, perche, ...x });
const su = (titolo, seq, bpm, testo, brano, x) => ({ t: 'suona', strum: 'ukulele', titolo, seq, bpm, testo, ...(brano ? { brano } : {}), ...x });
const ac = (n, testo, ok, errori) => ({ t: 'accordo', n, testo, ok, errori });
const ca = (acc, bpm, battiti, giri, testo, ok, errori, x) => ({ t: 'cambio', acc, bpm, battiti, giri, testo, ok, errori, ...x });

/* Le melodie si scrivono con le note reali: 'E4 F4*2 | ...' (* = battiti, | = battuta).
   Nota -> [corda, tasto]; il numero del dito è uguale al tasto. Il Sol si prende sulla corda 2, non sulla 4 a vuoto. */
const POS = { C4: [3, 0], D4: [3, 2], E4: [2, 0], F4: [2, 1], G4: [2, 3], A4: [1, 0], 'A#4': [1, 1], B4: [1, 2], C5: [1, 3] };
const voci = s => s.split(/[\s|]+/).filter(Boolean).map(x => { const [n, b] = x.split('*'); return [n, +(b || 1)]; });
const mel = s => voci(s).map(([n, b]) => [...POS[n], b, POS[n][1]]);
const son = (s, bpm = 80, x) => ({ seq: voci(s), bpm, strum: 'ukulele', ...x });
/* corda per corda: '4.0 3.2*2 | ...' = corda.tasto*battiti; conDita: p sulle corde 4 e 3, i sulle corde 2 e 1 */
const corde = s => voci(s).map(([v, b]) => { const [c, t] = v.split('.').map(Number); return [c, t, b, t]; });
const conDita = s => corde(s).map(v => [...v, v[0] > 2 ? 'p' : 'i']);

/* Le note di un accordo dalla corda 4 alla 1. Si legge la tabella dell'ukulele: mentre il file si carica
   lo strumento in uso è ancora la chitarra, quindi Musica.noteAccordo qui non va bene. '0' = corde a vuoto */
const VUOTE = [67, 60, 64, 69];
const note = k => [...(k === '0' ? '0000' : Musica.tuttiAccordi.ukulele[k].t)].map((c, i) => Musica.daMidi(VUOTE[i] + +c));
/* pennate: 'C C^*.5 | - ...'  C = giù, C^ = su (solo corde 1, 2, 3), - = silenzio, *battiti, @volume */
const pen = (s, bpm, x) => ({ seq: s.split(/[\s|]+/).filter(Boolean).map(z => { const [, k, su, b, v] = /^([A-G][b#]?m?7?|0|-)(\^?)(?:\*([\d.]+))?(?:@([\d.]+))?$/.exec(z); return [k === '-' ? null : su ? note(k).slice(1).reverse() : note(k), +(b || 1), +(v || (su ? .75 : 1))]; }), bpm, strum: 'ukulele', pennata: .02, ...x });
/* giù, giù-su, (tre a vuoto) su, giù-su. La pennata in su del due continua a suonare anche sul tre */
const isola = (k, ultima = k) => `${k} ${k}*.5 ${k}^*1 ${k}^*.5 ${k}*.5 ${ultima}^*.5`;
const valzer = s => s.split(' ').map(k => `${k} ${k}@.5 ${k}@.5`).join(' | ');
/* arpeggio: corda 4, 3, 2, 1; ogni nota risuona fino alla fine del gruppo di quattro */
const arp = (s, bpm) => ({ seq: s.split(' ').flatMap(k => note(k).map((n, i) => [n, 1, 1, 4 - i])), bpm, strum: 'ukulele' });

const img = n => ({ fig: { k: 'img', n } });
const diag = n => ({ fig: { k: 'accordo', n } });
const punti = p => ({ fig: { k: 'manico', punti: p, tasti: 4 } });
const tab = s => ({ fig: { k: 'tab', seq: corde(s) } });
/* tablatura per le domande: senza i nomi delle note scritti sotto */
const tabMuta = s => ({ fig: { k: 'tab', nomi: false, seq: typeof s === 'string' ? corde(s) : s } });
const rit = (figure, x) => ({ fig: { k: 'ritmo', tempo: '4/4', figure, conta: true, ...x } });

const GIOIA1 = 'E4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | E4*1.5 D4*.5 D4*2';
const GIOIA2 = 'E4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | D4*1.5 C4*.5 C4*2';
const GIOIAF1 = 'A4 A4 A#4 C5 | C5 A#4 A4 G4 | F4 F4 G4 A4 | A4*1.5 G4*.5 G4*2';
const GIOIAF2 = 'A4 A4 A#4 C5 | C5 A#4 A4 G4 | F4 F4 G4 A4 | G4*1.5 F4*.5 F4*2';
const MAMAN1 = 'C4 C4 G4 G4 | A4 A4 G4*2 | F4 F4 E4 E4 | D4 D4 C4*2';
const MAMAN2 = 'G4 G4 F4 F4 | E4 E4 D4*2 | G4 G4 F4 F4 | E4 E4 D4*2';
const BEET = 'Ludwig van Beethoven, tema dalla Nona sinfonia (1824)';
const MAMA = 'Melodia popolare francese del Settecento';
const ISOLA = ['q', 'e', 'e', 're', 'e', 'e', 'e'];
const BLUES = ['C7', 'C7', 'C7', 'C7', 'F', 'F', 'C7', 'C7', 'G7', 'F', 'C7', 'C7'];
/* melodia dell'Inno in Fa con una pennata sull'"uno" di ogni battuta: la nota della melodia è l'ultima corda toccata */
const INNO_ACC = { seq: [[note('F'), 1], ['A4', 1], ['A#4', 1], ['C5', 1], [note('C'), 1], ['A#4', 1], ['A4', 1], ['G4', 1], [note('F').slice(0, 3), 1], ['F4', 1], ['G4', 1], ['A4', 1], [note('F'), 1.5], ['G4', .5], ['G4', 2]], bpm: 76, strum: 'ukulele', pennata: .045 };

Corsi.aggiungi({ id: 'ukulele', unita: [

/* ───────────────────────── 1. CONOSCERE L'UKULELE ───────────────────────── */
{ id: 'conoscere', titolo: 'Conoscere l’ukulele', desc: 'Le parti, come si tiene, le quattro corde e come si accordano', livello: 'base', lezioni: [

{ id: 'parti', titolo: 'Le parti dell’ukulele', passi: [
  sp('Quattro corde', [
    'L’<b>ukulele</b> è un piccolo strumento a quattro corde. È nato alle Hawaii verso la fine dell’Ottocento, dalle piccole chitarre portate dagli emigranti portoghesi.',
    'Le corde si suonano una alla volta, oppure tutte insieme. Senti la differenza.'], { audio: { seq: [...voci('G4 C4 E4 C5*2'), [note('C'), 3]], bpm: 76, strum: 'ukulele', pennata: .02 } }),
  sp('Dalla testa in giù', [
    'Prendi l’ukulele. In cima c’è la <b>paletta</b>, con quattro <b>chiavette</b>: servono a tendere le corde.',
    'La parte lunga è il <b>manico</b>. La barretta dove comincia, spesso bianca, è il <b>capotasto</b>.',
    'La <b>cassa</b> è il corpo vuoto di legno: rende forte il suono. Il foro è la <b>buca</b>. Le corde finiscono sul <b>ponticello</b>.'], img('ukulele')),
  ab('Che cosa fa ogni parte dell’ukulele?', [['Chiavette', 'tendono le corde'], ['Cassa', 'rende forte il suono'], ['Ponticello', 'tiene le corde sulla cassa'], ['Capotasto', 'segna dove comincia il manico']]),
  pr('Toccale una per una', [
    'Di’ il nome a voce e tocca la parte: paletta, chiavette, capotasto, manico, buca, cassa, ponticello.',
    'Poi rifallo al contrario, partendo dal ponticello.',
    'Le lezioni sono scritte per chi suona le corde con la mano destra. Con un ukulele per mancini, scambia destra e sinistra.'],
    ['Trovi ogni parte senza pensarci troppo.'],
    ['Saltare il capotasto: è piccolo, ma è da lì che si contano i tasti.'], 60),
  sp('I tasti sono spazi', [
    'Lungo il manico ci sono barrette di metallo: si chiamano <b>traversine</b>.',
    'Il <b>tasto</b> è lo spazio fra una traversina e l’altra. Il tasto 1 è il primo dopo il capotasto. Poi si conta andando verso la buca.',
    'Nel disegno vedi i primi quattro tasti.'], punti([[2, 1, 1], [2, 2, 2], [2, 3, 3], [2, 4, 4]])),
  sc('Che cos’è un tasto dell’ukulele?', ['Lo spazio fra due traversine', 'La barretta di metallo', 'La chiavetta sulla paletta'],
    'Le barrette di metallo sono le traversine; il tasto è lo spazio in mezzo.'),
  sc('Dove si trova il tasto 1?', ['Subito dopo il capotasto', 'Accanto alla buca', 'Vicino al ponticello'],
    'Si conta dal capotasto verso la buca: il primo spazio è il tasto 1.'),
  or('Parti dalla testa dell’ukulele e scendi', ['Paletta', 'Capotasto', 'Tasto 1', 'Buca', 'Ponticello'],
    { perche: 'Dalla paletta al ponticello: è la strada che fanno le corde.' }),
  sc('Giri una chiavetta. Che cosa cambia?', ['Quanto è tesa una corda', 'Quanto è lungo il manico', 'Quanto è grande la buca'],
    'Ogni chiavetta tende o allenta una sola corda.')
] },

{ id: 'tipi', titolo: 'Soprano, concerto, tenore', passi: [
  sp('Tre misure, le stesse note', [
    'Il <b>soprano</b> è il più piccolo dei tre ukulele più comuni: poco più di mezzo metro. Il <b>concerto</b> è un po’ più grande. Il <b>tenore</b> lo è ancora di più, circa 65 centimetri.',
    'Di solito le quattro corde danno le stesse note su tutti e tre. Queste lezioni vanno bene per ognuno.']),
  or('Metti in ordine gli ukulele, dal più piccolo al più grande', ['Soprano', 'Concerto', 'Tenore'],
    { perche: 'Il soprano è il più piccolo, il tenore il più grande dei tre.' }),
  sp('Che cosa cambia', [
    'Sul soprano i tasti sono stretti e il suono è breve e brillante. Sul tenore le dita hanno più spazio e il suono dura di più.',
    'C’è anche il <b>baritono</b>, più grande del tenore. Di solito le sue corde danno altre note: per lui queste lezioni non vanno bene.']),
  sc('Hai un tenore, la tua amica un soprano. Potete fare le stesse lezioni?', ['Sì, le note sono le stesse', 'No, il tenore ha altre note', 'No, il tenore ha sei corde'],
    'Soprano, concerto e tenore hanno quattro corde con le stesse note.'),
  sc('Quale ukulele di solito ha altre note sulle corde?', ['Il baritono', 'Il concerto', 'Il soprano'],
    'Il baritono è il più grande e fa storia a sé.'),
  sp('Corde e legno', [
    'L’ukulele vuole corde di <b>nylon</b> o di una plastica simile. Quelle di metallo tirano troppo e possono rovinarlo.',
    'Il legno soffre il gran caldo. Quando non suoni, tieni lo strumento nella custodia, lontano dal termosifone e dall’auto al sole.']),
  sc('Quali corde vanno bene per l’ukulele?', ['Corde di nylon o simili', 'Corde di metallo', 'Qualunque corda da chitarra'],
    'Il metallo tira troppo per uno strumento così leggero.'),
  pr('Le unghie della sinistra', [
    'La mano sinistra preme le corde con la punta delle dita: lì le unghie vanno corte.',
    'Metti le punte delle dita della sinistra sul tavolo, quasi in verticale. Se l’unghia tocca prima della pelle, accorciala.'],
    ['Tocchi il tavolo con la pelle, non con l’unghia.'],
    ['Controllare solo l’indice: vanno corte tutte, tranne quella del pollice.'], 30),
  sc('Quali unghie devono essere corte per forza?', ['Quelle della mano sinistra', 'Quelle della mano destra', 'Nessuna'],
    'Con l’unghia lunga la punta del dito sinistro non riesce a premere bene la corda.')
] },

{ id: 'tenerlo', titolo: 'Tenerlo senza tracolla', passi: [
  sp('Un abbraccio leggero', [
    'La <b>tracolla</b> è la cinghia che regge uno strumento appeso alla spalla. Con l’ukulele di solito se ne fa a meno: pesa pochissimo.',
    'Appoggia il retro della cassa poco sotto il petto. L’avambraccio destro la tiene ferma, premendo piano.',
    'Il manico va verso sinistra e sale un poco, fin quasi all’altezza della spalla.']),
  pr('Da seduto', [
    'Siediti sulla metà davanti della sedia, con la schiena dritta. Metti l’ukulele in posizione.',
    'Se scivola, appoggia il fondo della cassa sulla coscia destra.'],
    ['Togli per un momento la mano sinistra: l’ukulele resta su.', 'Le spalle sono basse e respiri normalmente.'],
    ['Schiacciare la cassa con il braccio: il suono si spegne.', 'Girare le corde verso il viso per guardarle.'], 60),
  sc('Che cosa tiene ferma la cassa contro il corpo?', ['L’avambraccio destro', 'Il mento', 'La mano sinistra, stringendo forte'],
    'La mano sinistra deve potersi muovere, quindi non può stringere.'),
  sp('La mano sinistra', [
    'Il manico riposa fra il pollice e l’indice, senza stringere. Il pollice sta dietro, vicino ai primi due tasti.',
    'Le altre dita stanno ad arco sopra le corde. Ognuna ha un numero: <b>1</b> indice, <b>2</b> medio, <b>3</b> anulare, <b>4</b> mignolo.'], img('mano-sinistra')),
  ab('Mano sinistra: quale dito è?', [['1', 'indice'], ['2', 'medio'], ['3', 'anulare'], ['4', 'mignolo']]),
  sp('Quando fermarsi', [
    'Nelle prime settimane i polpastrelli un po’ indolenziti sono normali.',
    'Il <b>dolore</b> a polso, braccio o spalla no. Fermati, riposa e controlla la posizione.',
    'Se torna ogni volta che suoni, parlane con un medico.']),
  sc('Ti fa male il polso mentre suoni. Che cosa fai?', ['Mi fermo e controllo la posizione', 'Continuo, tanto passa', 'Stringo di più il manico'],
    'Il dolore al polso non fa parte dello studio: è un segnale per fermarsi.'),
  pr('In piedi', [
    'Alzati e prendi l’ukulele da capo: cassa sotto il petto, avambraccio destro, manico fra pollice e indice.',
    'Posalo e ripeti, tre volte.'],
    ['Alla terza volta trovi la posizione in pochi secondi.', 'Fai due passi e l’ukulele non scivola.'],
    ['Lasciar cadere il manico verso il pavimento: tienilo un po’ in salita.'], 60),
  sc('Dove riposa il manico?', ['Fra il pollice e l’indice', 'Nel pugno chiuso', 'Sulla spalla sinistra'],
    'La mano resta aperta e leggera: così le dita arrivano a tutte le corde.')
] },

{ id: 'accordare', titolo: 'Le quattro corde e accordare', passi: [
  sp('Sol, Do, Mi, La', [
    'Le corde hanno un numero. La <b>1</b> è la più vicina al pavimento, la <b>4</b> è la più vicina al viso.',
    'Dalla 4 alla 1 si chiamano: <b>Sol, Do, Mi, La</b>.',
    'Una corda che suona senza che la sinistra prema niente è una <b>corda a vuoto</b>.'], { audio: son('G4 C4 E4 A4*2', 60) }),
  or('I nomi delle corde, dalla 4 alla 1', ['Sol', 'Do', 'Mi', 'La'],
    { perche: 'Sol, Do, Mi, La: dillo a voce qualche volta e resta.' }),
  sp('La più grave sta in mezzo', [
    'Un suono <b>acuto</b> è alto, come un fischio. Un suono <b>grave</b> è basso, come un tuono.',
    'Sull’ukulele la corda più grave è la <b>3</b>, il Do. La 4, il Sol, è acuta: quasi quanto la 1.'], { audio: son('G4*2 C4*2 | A4*2 C4*2', 70) }),
  sc('Quale corda a vuoto dà la nota più grave?', ['La 3, il Do', 'La 4, il Sol', 'La 1, il La'],
    'Le altre tre corde sono tutte più acute del Do.'),
  sp('Il disegno del manico', [
    'È il manico come lo vedi abbassando lo sguardo mentre suoni. La corda 1 sta <b>in alto</b>, la 4 in basso.',
    'Lo <b>0</b>, prima del tasto 1, vuol dire corda a vuoto.'], punti([4, 3, 2, 1].map(s => [s, 0, 0]))),
  ma('Tocca a vuoto Sol, Do, Mi, La, in quest’ordine', [[4, 0], [3, 0], [2, 0], [1, 0]], 'Sol è la corda 4, Do la 3, Mi la 2, La la 1.'),
  sp('Accordare', [
    '<b>Accordare</b> vuol dire portare ogni corda alla sua nota, girando la chiavetta. Più la corda è tesa, più il suono è acuto.',
    'L’app sente <b>una nota alla volta</b>. Pizzica una corda sola e leggi l’indicazione. Gira poco, poi pizzica di nuovo.']),
  sc('La corda dà una nota troppo grave. Che cosa fai?', ['La tendo un po’', 'La allento un po’', 'Premo il tasto 1'],
    'Una corda più tesa dà un suono più acuto.'),
  { t: 'accorda' },
  sc('Le corde nuove calano per giorni. Che cosa fai?', ['Riaccordo prima di suonare', 'Le tendo molto, così poi scendono', 'Le lascio ferme per un mese'],
    'È normale: il nylon ci mette qualche giorno ad assestarsi.')
] }
] },

/* ───────────────────────── 2. I PRIMI ACCORDI ───────────────────────── */
{ id: 'primi-accordi', titolo: 'I primi accordi', desc: 'Do, La minore, Fa e Do7, con cambi lentissimi', livello: 'base', lezioni: [

{ id: 'accordo-do', titolo: 'Do, con un dito', passi: [
  sp('Che cos’è un accordo', [
    'Un <b>accordo</b> sono tre o più note diverse che suonano insieme. Con quattro accordi si accompagnano già moltissime canzoni.',
    'Il primo è <b>Do maggiore</b>, che si chiama anche solo Do. Basta un dito.'], { audio: pen('C*4', 60) }),
  sc('Quale dei due è un accordo?', [{ audio: pen('C*3', 70) }, { audio: son('E4*3', 70) }],
    'Nell’accordo suonano più note insieme; nell’altro ascolto ce n’è una sola.'),
  sp('Leggere il diagramma', [
    'Il <b>diagramma</b> è il manico visto in piedi: corda 4 a sinistra, corda 1 a destra, capotasto in alto.',
    'Il cerchio pieno è il punto da premere. Il numero dentro è il dito della sinistra.',
    'Il cerchio vuoto è una corda a vuoto.'], diag('C')),
  ac('C', ['Dito 3, l’anulare: corda 1, tasto 3.', 'Premi con la punta, vicino alla traversina dalla parte della buca.', 'Le altre tre corde suonano a vuoto.'],
    ['Le quattro corde suonano chiare, una per una.'],
    ['Premere lontano dalla traversina: la corda ronza.', 'Il dito si sdraia e spegne la corda 2: rialzalo sulla punta.']),
  ma('Tocca il punto da premere per l’accordo di Do', [[1, 3]], 'Corda 1, tasto 3, con il dito 3.'),
  pr('Tutte insieme', [
    'Tieni Do. Con il polpastrello del pollice destro accarezza le corde dalla 4 alla 1, in un solo gesto verso il pavimento. Si chiama <b>pennata</b>.',
    'Lascia suonare, poi ripeti. Dieci volte, con calma.'],
    ['Senti un suono solo, non quattro note staccate.'],
    ['Affondare il pollice fra le corde: deve sfiorarle.', 'Coprire la corda 1 con il palmo della sinistra.'], 60, { audio: pen('C*3 C*3', 60) }),
  sc('In un diagramma, che cosa vuol dire il cerchio vuoto?', ['Corda a vuoto', 'Corda da non suonare', 'Lì va il dito 4'],
    'Cerchio vuoto, nessun dito: la corda suona libera.', diag('C')),
  sc('Leggi il diagramma: dove va il dito?', ['Corda 4, tasto 2', 'Corda 1, tasto 2', 'Corda 2, tasto 4'],
    'La corda 4 è la prima a sinistra, e il cerchio è nel secondo spazio dall’alto.', diag('Am')),
  pr('Togli e rimetti', [
    'Metti Do e fai una pennata. Poi stacca la mano, scuotila e rimetti il dito.',
    'Dieci volte. Le ultime senza guardare il diagramma.'],
    ['Il dito 3 trova il posto al primo colpo.'],
    ['Usare l’indice perché è più comodo: l’indice ti servirà altrove nei cambi.'], 60)
] },

{ id: 'la-minore', titolo: 'La minore e il primo cambio', passi: [
  sp('Ancora un dito solo', [
    '<b>La minore</b> si fa con il dito 2 sulla corda 4, al tasto 2. In breve si scrive <b>Lam</b>: la “m” sta per minore.',
    'A molti gli accordi <b>maggiori</b>, come Do, sembrano più luminosi. Quelli <b>minori</b> più scuri.',
    'Senti prima Do, poi La minore.'], { audio: pen('C*3 Am*3', 60) }),
  ac('Am', ['Dito 2, il medio: corda 4, tasto 2.', 'È la corda più vicina al viso: arrivaci con il dito ad arco.'],
    ['La corda 3, a vuoto, suona chiara.'],
    ['Il dito si abbassa e spegne la corda 3.', 'Premere la corda 1: la 4 è dall’altra parte del manico.']),
  ma('Tocca il punto da premere per La minore', [[4, 2]], 'Corda 4, tasto 2: nel disegno la corda 4 è quella in basso.'),
  sc('Come si scrive in breve La minore?', ['Lam', 'La', 'mLa'],
    'Prima il nome della nota, poi la “m” di minore.'),
  sp('Il battito', [
    'Il <b>battito</b> è il passo regolare della musica, quello che segui con il piede.',
    'Il <b>metronomo</b> è il clic che lo segna.',
    'Senti: una pennata sull’“uno”, poi si contano due, tre e quattro.'], { audio: pen('C*4 Am*4', 66, { clic: true }) }),
  pr('Il cambio in silenzio', [
    'Metti Do. Senza suonare, passa a La minore e torna indietro. Dieci volte.',
    'Il dito 3 si alza mentre il 2 scende: due movimenti, un solo momento.'],
    ['Il dito che arriva è già curvo e cade sulla punta.'],
    ['Allontanare molto le dita dalle corde: più strada fanno, più tardi arrivano.'], 60),
  ca(['C', 'Am'], 46, 4, 6, 'Una pennata sull’“uno”. Gli altri tre battiti servono a preparare il cambio.',
    ['Il nuovo accordo arriva sull’“uno”, anche se non è perfetto.'],
    ['Fermare il tempo per sistemare il dito: meglio una pennata sporca che un buco.']),
  sc('Da Do a La minore, che cosa fanno le dita?', ['Si alza il 3 e scende il 2', 'Il 3 scivola sulla corda 4', 'Resta tutto fermo'],
    'Do usa solo il dito 3, La minore solo il dito 2.'),
  sc('Il primo accordo è Do. Com’è il secondo?', ['Minore', 'Maggiore'],
    'Il secondo è La minore, che a molti sembra più scuro.', { audio: pen('C*3 Am*3', 60) })
] },

{ id: 'accordo-fa', titolo: 'Fa, con due dita', passi: [
  sp('Un dito resta, uno arriva', [
    'Parti da La minore e non muovere il dito 2.',
    'Aggiungi il dito 1 sulla corda 2, al tasto 1. È l’accordo di <b>Fa</b>.'], { ...diag('F'), audio: pen('Am*3 F*3', 60) }),
  ac('F', ['Dito 1: corda 2, tasto 1.', 'Dito 2: corda 4, tasto 2.', 'Le corde 3 e 1 suonano a vuoto.'],
    ['Le corde 3 e 1 si sentono chiare.'],
    ['Il dito 1 si sdraia e spegne la corda 1.', 'Il dito 2 tocca la corda 3: più arco.']),
  ma('Tocca Fa: prima il dito 1, poi il dito 2', [[2, 1], [4, 2]], 'Dito 1 sulla corda 2 al tasto 1, dito 2 sulla corda 4 al tasto 2.'),
  ca(['Am', 'F'], 50, 4, 6, 'Il dito 2 non si muove mai. Un dito che resta fermo nel cambio si chiama <b>dito perno</b>.',
    ['Il dito 2 non si stacca dalla corda 4.'],
    ['Alzare tutta la mano quando basta un dito.']),
  sc('Da La minore a Fa, quale dito fa da perno?', ['Il dito 2', 'Il dito 1', 'Il dito 3'],
    'Il dito 2 resta sulla corda 4 al tasto 2; si aggiunge solo l’1.'),
  pr('Da Do a Fa, in silenzio', [
    'Qui cambia tutto: il dito 3 si alza, l’1 e il 2 scendono <b>insieme</b>.',
    'Fallo dieci volte senza suonare. Guarda prima il posto dove devono arrivare.'],
    ['Le dita 1 e 2 toccano le corde nello stesso momento.'],
    ['Posare un dito e poi cercare l’altro.'], 60, diag('F')),
  ca(['C', 'F'], 46, 4, 6, 'Una pennata sull’“uno”. Sul “tre” puoi già alzare il dito e preparare la forma nuova.',
    ['Arrivi puntuale sull’“uno” più spesso di quanto sbagli.'],
    ['Correre: se inciampi, scendi di cinque.']),
  ab('Quali dita usa ogni accordo?', [['Do', 'solo il 3'], ['La minore', 'solo il 2'], ['Fa', 'l’1 e il 2']]),
  sc('Nell’accordo di Fa, quali corde suonano a vuoto?', ['La 3 e la 1', 'La 4 e la 2', 'Nessuna'],
    'Le corde 4 e 2 sono premute; le altre due hanno il cerchio vuoto.', diag('F')),
  ca(['C', 'Am', 'F', 'C'], 50, 4, 3, 'Una pennata per accordo. Fra La minore e Fa il dito 2 resta giù.',
    ['Fai la fila intera senza fermarti.'],
    ['Guardare l’accordo che lasci: guarda quello che arriva, sotto “Poi”.'])
] },

{ id: 'do-settima', titolo: 'Do7 e il primo giro', passi: [
  sp('Un accordo che aspetta', [
    '<b>Do settima</b>, in breve <b>Do7</b>, si fa con il dito 1 sulla corda 1, al tasto 1.',
    'Gli accordi di <b>settima</b> suonano in sospeso, come una domanda. Do7 chiede di andare a Fa. Senti.'], { ...diag('C7'), audio: pen('C7*3 F*3', 60) }),
  ac('C7', ['Dito 1: corda 1, tasto 1. Le altre corde sono a vuoto.',
    'La nota che premi sta fra il La e il Si e ha due nomi: <b>La diesis</b> (La♯), appena sopra il La, o <b>Si bemolle</b> (Si♭), appena sotto il Si. Il suono è lo stesso.',
    'In Do7 si scrive Si♭: gli accordi si costruiscono saltando una lettera, e dopo il Sol viene il Si.'],
    ['Le quattro corde suonano chiare.'],
    ['Premere troppo vicino al capotasto: serve più forza. Avvicinati alla traversina.']),
  sc('Quale dei due suona finito, come una frase con il punto?', [{ audio: pen('F*2 C7*2 F*4', 80) }, { audio: pen('F*2 F*2 C7*4', 80) }],
    'Su Fa la musica riposa; Do7 lascia la frase in sospeso.'),
  ca(['C7', 'F'], 50, 4, 6, 'Il dito 1 passa dalla corda 1 alla corda 2, sempre al tasto 1. Intanto il dito 2 scende sulla corda 4.',
    ['Il dito 1 fa pochissima strada.'],
    ['Cambiare tasto per sbaglio: il dito 1 resta al tasto 1.']),
  sc('Da Do7 a Fa, dove va il dito 1?', ['Dalla corda 1 alla corda 2', 'Dal tasto 1 al tasto 3', 'Resta fermo'],
    'Il tasto è sempre l’1: cambia solo la corda.'),
  sp('Un giro di accordi', [
    'Un <b>giro</b> è una fila di accordi che si ripete.',
    'Questo fa: Do, Do7, Fa, Do. Poi ricomincia.'], { audio: pen('C*4 C7*4 F*4 C*4', 90) }),
  or('Ascolta il giro e metti in ordine gli accordi: comincia e finisce su Do', ['Do', 'Do7', 'Fa', 'Do'],
    { audio: pen('C*3 C7*3 F*3 C*3', 84), perche: 'Do7 chiede Fa, e da Fa si torna a casa su Do.' }),
  ca(['C', 'C7', 'F', 'C'], 50, 4, 3, 'Fra Do e Do7 cambi dito sulla stessa corda: via il 3, giù l’1.',
    ['Fai il giro tre volte senza fermarti.'],
    ['Dimenticare di alzare il dito 3 quando arriva Do7: la corda 1 darebbe ancora un Do.']),
  ab('Dove si preme per ogni accordo?', [['Do', 'corda 1, tasto 3'], ['Do7', 'corda 1, tasto 1'], ['La minore', 'corda 4, tasto 2']])
] }
] },

/* ───────────────────────── 3. LA MANO DESTRA ───────────────────────── */
{ id: 'mano-destra', titolo: 'La mano destra', desc: 'La pennata in giù e in su, il ritmo più usato e il tempo in tre', livello: 'base', lezioni: [

{ id: 'pennata-giu', titolo: 'La pennata in giù', passi: [
  sp('Ora tocca all’indice', [
    'Finora hai usato il pollice. Da qui la pennata si fa con l’<b>indice</b> della mano destra.',
    'Tieni il dito un po’ curvo, rivolto verso di te. Quando scendi, a toccare le corde è l’unghia.',
    'Suona dove il manico incontra la cassa: lì il suono è più rotondo.'], { audio: pen('C*2 C*2 C*2 C*2', 80) }),
  pr('Scrollare l’acqua', [
    'Muovi la mano destra come per scrollare via l’acqua dalle dita: il polso gira, il braccio resta quasi fermo.',
    'Tieni Do e fai lo stesso gesto sulle corde, dalla 4 alla 1. Otto pennate lente.'],
    ['Il polso è morbido.', 'L’avambraccio tiene ancora fermo l’ukulele.'],
    ['Muovere tutto il braccio: lo strumento balla.', 'Agganciare le corde con il dito: l’unghia le sfiora.'], 60),
  sc('Da dove nasce il movimento della pennata?', ['Dal polso', 'Dalla spalla', 'Dal gomito'],
    'Il polso gira e la mano lo segue; spalla e gomito restano tranquilli.'),
  sc('In quale punto si fa di solito la pennata sull’ukulele?', ['Fra il manico e la cassa', 'Sopra il ponticello', 'Vicino al capotasto'],
    'Vicino al ponticello il suono è duro; vicino al capotasto c’è la mano sinistra.'),
  sp('Come si scrive il tempo', [
    'Ogni segno nero con il gambo dura un battito: è una <b>semiminima</b>.',
    'All’inizio c’è scritto <b>4/4</b>, si legge “quattro quarti”. Vuol dire: conta fino a quattro, poi ricomincia.',
    'Ogni gruppo di quattro è una <b>battuta</b>.'], { ...rit(['q', 'q', 'q', 'q']), audio: pen('C C C C', 72, { clic: true }) }),
  ri('Batti quattro colpi, uno per battito', ['q', 'q', 'q', 'q'], 70, 'Colpi uguali, alla stessa distanza.'),
  pr('Una pennata per clic', [
    'Tieni Do. Una pennata in giù su ogni clic, contando a voce: uno, due, tre, quattro.',
    'Dopo quattro battute passa a Fa.'],
    ['La pennata cade insieme al clic, tanto da coprirlo.'],
    ['Rincorrere il clic: ascoltane quattro prima di partire.'], 60, { metro: { bpm: 60, bar: 4 } }),
  sc('Ogni quante pennate cambia l’accordo?', ['Ogni quattro', 'Ogni due', 'Ogni tre'],
    'Quattro pennate su Do, quattro su Fa, quattro su Do: una battuta per accordo.', { audio: pen('C C C C | F F F F | C C C C', 88) }),
  ca(['C', 'Am'], 56, 4, 6, 'Quattro pennate in giù per ogni accordo, una per battito.',
    ['La mano destra non si ferma mai, nemmeno durante il cambio.'],
    ['Perdere l’“uno” dell’accordo nuovo: se devi saltare una pennata, salta la quarta.'])
] },

{ id: 'pennata-su', titolo: 'La pennata in su', passi: [
  sp('Sulla via del ritorno', [
    'Dopo ogni pennata in giù la mano torna su. Se nel ritorno tocca le corde, fai una <b>pennata in su</b>.',
    'In giù suona l’unghia, in su il polpastrello dell’indice.',
    'È più leggera: basta sfiorare le corde 1, 2 e 3.'], { audio: pen('C C^ C C^ C C^ C C^', 100) }),
  pr('Solo in su', [
    'Tieni Do. Parti da sotto la corda 1 e torna su sfiorando le corde. Otto volte, senza fretta.',
    'Poi alterna: una in giù, una in su.'],
    ['In su il suono è più leggero e più chiaro.'],
    ['Tirare le corde verso l’alto: il dito passa, non aggancia.', 'Voler prendere per forza anche la corda 4.'], 60),
  sp('Uno e due e', [
    'Fra un battito e l’altro c’è posto per una pennata in più. Si conta: “uno <b>e</b> due <b>e</b> tre <b>e</b> quattro <b>e</b>”.',
    'In giù sui numeri, in su sulle “e”.',
    'I segni uniti da una barra sono <b>crome</b>: durano mezzo battito l’una.'], { ...rit(['e', 'e', 'e', 'e', 'e', 'e', 'e', 'e']), audio: pen('C*.5 C^*.5 C*.5 C^*.5 C*.5 C^*.5 C*.5 C^*.5', 66, { clic: true }) }),
  sc('Conti “uno e due e”. Quale pennata fai sulle “e”?', ['In su', 'In giù', 'Nessuna'],
    'La mano scende sui numeri e risale in mezzo.'),
  ri('Batti il ritmo: uno, due e, tre, quattro e', ['q', 'e', 'e', 'q', 'e', 'e'], 66, 'Un colpo da un battito, poi due da mezzo battito, e di nuovo.'),
  or('Metti in ordine le pennate per “uno e due e”', ['giù', 'su', 'giù', 'su'],
    { perche: 'I numeri vanno in giù, le “e” in su.' }),
  pr('Giù e su, a tempo', [
    'Tieni La minore. Giù sul clic, su a metà strada fra un clic e l’altro.',
    'Conta a voce: “uno e due e tre e quattro e”.'],
    ['Le otto pennate sono alla stessa distanza.', 'Quelle in giù si sentono un po’ di più.'],
    ['Zoppicare: se la pennata in su arriva tardi, rallenta.'], 60, { metro: { bpm: 54, bar: 4 } }),
  sc('In quale ascolto la mano suona sia in giù sia in su?', [{ audio: pen('Am*.5 Am^*.5 Am*.5 Am^*.5 Am*.5 Am^*.5 Am*.5 Am^*.5', 76) }, { audio: pen('Am Am Am Am', 76) }],
    'Due pennate per ogni battito, una scendendo e una salendo; nell’altro ce n’è una sola.'),
  ca(['Am', 'F'], 56, 4, 6, 'Giù e su su ogni battito. Il dito 2 resta fermo: puoi pensare soprattutto alla mano destra.',
    ['Il ritmo non cambia quando arriva l’accordo nuovo.'],
    ['Irrigidire il polso: se succede, scuoti la mano e riparti più piano.'])
] },

{ id: 'ritmo-isole', titolo: 'Giù, giù-su, su-giù-su', passi: [
  sp('Il ritmo più usato', [
    'Un <b>ritmo</b> è una fila di suoni e silenzi sul battito. Questo lo trovi in moltissime canzoni con l’ukulele.',
    'Si dice così: <b>giù, giù-su, su-giù-su</b>. Ora ascolta. Poi lo impari a pezzi.'], { audio: pen(`${isola('C')} | ${isola('C')} | C*3`, 88) }),
  pr('Primo pezzo: giù, giù-su', [
    'Sull’“uno” una pennata in giù. Sul “due e” una in giù e una in su.',
    'Poi fermati e conta in silenzio tre e quattro: nel disegno, il segno alla fine è il silenzio. Tieni Do.'],
    ['Conti sempre fino a quattro, anche quando non suoni.'],
    ['Fare tre pennate uguali: la prima dura quanto le altre due insieme.'], 60, { ...rit(['q', 'e', 'e', 'rh']), metro: { bpm: 54, bar: 4 }, audio: pen('C C*.5 C^*.5 -*2 | C C*.5 C^*.5 -*2', 66, { clic: true }) }),
  sp('Il tre è vuoto', [
    'Sul “tre” la mano scende lo stesso, ma <b>senza toccare</b> le corde. Così è già in basso, pronta per la pennata in su.',
    'Nel disegno, sul tre c’è una <b>pausa</b>: un silenzio che si conta. Questa dura mezzo battito.',
    'Subito dopo c’è una croma da sola: al posto della barra ha una codina.'], { ...rit(ISOLA), audio: pen(`${isola('C')} | ${isola('C')}`, 60, { clic: true }) }),
  sc('Nel ritmo giù, giù-su, su-giù-su, che cosa fa la mano sul “tre”?', ['Scende senza toccare le corde', 'Resta ferma in alto', 'Fa la pennata più forte'],
    'Il movimento non si interrompe mai: cambia solo se tocchi o no le corde.'),
  pr('Secondo pezzo: su, giù-su', [
    'Conta “tre e quattro e”. Sul “tre” scendi a vuoto, sulla “e” vai in su. Poi “quattro e”: giù e su.',
    'Ripeti solo questo pezzo, contando uno e due in silenzio.'],
    ['La prima cosa che si sente è una pennata in su, dopo il “tre”.'],
    ['Suonare sul “tre” per abitudine.'], 60, { ...rit(['rh', 're', 'e', 'e', 'e']), metro: { bpm: 54, bar: 4 }, audio: pen('-*2 -*.5 C^*.5 C*.5 C^*.5 | -*2 -*.5 C^*.5 C*.5 C^*.5', 60, { clic: true }) }),
  ri('Batti il ritmo intero. Sul tre, silenzio', ISOLA, 60, 'Uno, due e, poi un piccolo vuoto, e quattro e.'),
  or('Conti “uno, due e”, salti il tre, poi “e, quattro e”. Metti in ordine le pennate', ['giù', 'giù', 'su', 'su', 'giù', 'su'],
    { perche: 'Sui numeri si va in giù, sulle “e” in su: per questo in mezzo ci sono due “su” di fila.' }),
  pr('Tutto insieme', [
    'Tieni Do e unisci i due pezzi, lentissimo. Di’ a voce: “giù, giù-su, su-giù-su”.',
    'Quando va da solo, sali di cinque battiti alla volta.'],
    ['La mano va su e giù regolare come un pendolo, anche sul tre.'],
    ['Accelerare dopo il vuoto del tre.', 'Fermare la mano sul tre.'], 90, { metro: { bpm: 50, bar: 4 }, audio: pen(`${isola('C')} | ${isola('C')}`, 66, { clic: true }) }),
  sc('Quale dei due è il ritmo giù, giù-su, su-giù-su?', [{ audio: pen(`${isola('F')} | F*2`, 80) }, { audio: pen('F F F*.5 F^*.5 F | F*2', 80) }],
    'Il ritmo giusto ha un vuoto sul tre; nell’altro si suona su tutti e quattro i battiti.')
] },

{ id: 'in-tre', titolo: 'Cambi a ritmo, e il tre', passi: [
  sp('Il trucco dell’ultimo “su”', [
    'Cambiare accordo mentre la destra gira all’inizio è difficile. C’è un trucco.',
    'Sull’ultima pennata in su, quella dopo il “quattro”, alza già le dita. Per un attimo suonano le corde a vuoto, e quasi non si nota.'], { audio: pen(`${isola('C', '0')} | ${isola('Am', '0')} | C*3`, 80) }),
  ca(['C', 'Am'], 54, 4, 6, 'Usa giù, giù-su, su-giù-su. Sull’ultimo “su” la sinistra parte verso l’accordo nuovo.',
    ['L’“uno” dell’accordo nuovo arriva in tempo.'],
    ['Fermare la destra ad aspettare la sinistra.']),
  sc('Nel cambio a ritmo, quando puoi già alzare le dita della sinistra?', ['Sull’ultima pennata in su', 'Sulla prima pennata in giù', 'Solo dopo esserti fermato'],
    'Le corde a vuoto riempiono quel mezzo battito e la mano ha il tempo di spostarsi.'),
  sp('Contare in tre', [
    'Alcune canzoni si contano fino a tre: <b>uno</b>, due, tre. È il tempo del <b>valzer</b>.',
    'Si scrive <b>3/4</b> e si legge “tre quarti”: qui ogni battuta ha tre battiti.',
    'La prima pennata è piena, le altre due leggere.'], { ...rit(['q', 'q', 'q', 'q', 'q', 'q'], { tempo: '3/4' }), audio: pen(valzer('F F C7 F'), 112, { tempo: '3/4' }) }),
  sc('Fino a quanto si conta in questo accompagnamento?', ['Fino a tre', 'Fino a quattro'],
    'Una pennata piena e due leggere: uno, due, tre.', { audio: pen(valzer('C C C C'), 108) }),
  ri('Batti in tre', ['q', 'q', 'q', 'q', 'e', 'e', 'q'], 76, 'Due battute da tre: nella seconda, sul due, ci sono due crome.', { tempo: '3/4' }),
  pr('Piena, leggera, leggera', [
    'Tieni Fa. Tre pennate in giù per battuta: la prima piena, le altre due appena sfiorate.',
    'I clic sono a gruppi di tre: il primo è più acuto.'],
    ['Potresti dondolarti a tempo: l’“uno” si sente bene.'],
    ['Aggiungere un quarto battito per abitudine.'], 60, { metro: { bpm: 80, bar: 3 } }),
  ca(['F', 'C7'], 76, 3, 8, 'Tre pennate per accordo. Il dito 1 passa dalla corda 2 alla corda 1, sempre al tasto 1.',
    ['Il cambio avviene fra il “tre” e l’“uno”, senza allungare la battuta.'],
    ['Pestare tutte le pennate uguali.']),
  sc('E questo accompagnamento, fino a quanto si conta?', ['Fino a quattro', 'Fino a tre'],
    'Una pennata piena e tre leggere: uno, due, tre, quattro.', { audio: pen('C C@.5 C@.5 C@.5 | C C@.5 C@.5 C@.5 | C C@.5 C@.5 C@.5', 108) }),
  sc('Nel valzer, quale battito è il più pieno?', ['L’uno', 'Il due', 'Il tre'],
    'L’uno appoggia, il due e il tre rispondono leggeri.')
] }
] },

/* ───────────────────────── 4. LE PRIME CANZONI ───────────────────────── */
{ id: 'prime-canzoni', titolo: 'Le prime canzoni', desc: 'Sol7, Sol, un giro di quattro accordi e tre canzoni da accompagnare', livello: 'base', lezioni: [

{ id: 'sol-settima', titolo: 'Sol7 e Fra Martino', passi: [
  sp('Un triangolo', [
    '<b>Sol settima</b>, in breve Sol7, usa tre dita su tre corde. Formano un triangolo: la punta è il dito 1, verso la paletta.',
    'È una settima, quindi chiede qualcosa: vuole tornare a Do.'], { ...diag('G7'), audio: pen('G7*3 C*3', 60) }),
  ac('G7', ['Dito 1: corda 2, tasto 1.', 'Dito 2: corda 3, tasto 2.', 'Dito 3: corda 1, tasto 2.', 'La corda 4 suona a vuoto.'],
    ['Le quattro corde suonano chiare, anche la 2 in mezzo alle altre dita.'],
    ['Dita troppo piatte, che toccano le corde vicine: porta un po’ avanti il polso.', 'Il dito 2 tocca la corda 4 e la spegne.']),
  ma('Tocca Sol7: dito 1, dito 2, dito 3', [[2, 1], [3, 2], [1, 2]], 'Dito 1 al tasto 1 sulla corda 2; dita 2 e 3 al tasto 2, sulle corde 3 e 1.'),
  ca(['C', 'G7'], 46, 4, 6, 'Il dito 3 non si stacca dalla corda 1: scivola dal tasto 3 al tasto 2, e le altre due dita si posano.',
    ['Il dito 3 scivola leggero e fa da guida.'],
    ['Premere forte mentre scivoli: durante il viaggio allenta.']),
  sc('Da Do a Sol7, quale dito scivola sulla stessa corda?', ['Il dito 3', 'Il dito 1', 'Il dito 2'],
    'Il dito 3 resta sulla corda 1 e passa dal tasto 3 al tasto 2.'),
  sp('Fra Martino', [
    'La <b>melodia</b> è la fila di note che canti. Suonare gli accordi sotto il canto si dice <b>accompagnare</b>.',
    '“Fra Martino” è un <b>canone</b> popolare: più voci cantano la stessa melodia, partendo una dopo l’altra.',
    'Quasi tutta sta sull’accordo di Do.'], { audio: son('C4 D4 E4 C4 | C4 D4 E4 C4 | E4 F4 G4*2 | E4 F4 G4*2', 104) }),
  pr('Il finale, da solo', [
    'Le ultime due battute hanno un cambio veloce: Do, Sol7, Do, e sul quattro aspetti. Una pennata per battito.',
    'Ripetilo da solo, finché il dito 3 scivola avanti e indietro senza pensarci.'],
    ['Sul “tre” il Do suona pulito.'],
    ['Staccare tutta la mano: fra Do e Sol7 il dito 3 resta sulla corda.'], 60, { metro: { bpm: 50, bar: 4 }, audio: pen('C G7 C*2 | C G7 C*2', 66) }),
  pr('Tutto l’accompagnamento', [
    'Sono otto battute. Nelle prime sei tieni Do e fai quattro pennate in giù.',
    'Nelle ultime due suona il finale: Do, Sol7, Do.'],
    ['Conti le battute e non ti perdi: Sol7 arriva quando te l’aspetti.'],
    ['Partire troppo veloce: la velocità giusta è quella del finale.'], 90, { metro: { bpm: 60, bar: 4 }, audio: pen('C C C C | C C C C | C C C C | C C C C | C C C C | C C C C | C G7 C*2 | C G7 C*2', 104) }),
  sp('La canzone intera', [
    'Finita la lezione, apri <b>Allenati</b>, poi “Canta e accompagna”, e scegli “Fra Martino”: ci sono testo e accordi.',
    'In “Tonalità e strumento” controlla che sia scelto <b>Ukulele</b>. In basso metti la velocità su “Molto lenta”.',
    'L’app suona con te e ti mostra dove sei, ma in quella pagina non ti ascolta.']),
  sc('Quale accordo chiede di tornare a Do?', ['Sol7', 'La minore', 'Do7'],
    'Sol7 è la domanda, Do è la risposta: senti come si riposa.', { audio: pen('G7*3 C*4', 66) })
] },

{ id: 'twinkle', titolo: 'Twinkle Twinkle', passi: [
  sp('Tre accordi, due battiti', [
    '“Twinkle, Twinkle, Little Star” in Italia si canta come “Brilla brilla la stellina”.',
    'Bastano Do, Fa e Sol7. Quasi ovunque l’accordo cambia ogni <b>due</b> battiti.'], { audio: pen('C C C C | F F C C | F F C C | G7 G7 C C', 96) }),
  ca(['F', 'G7'], 50, 4, 6, 'Il dito 1 resta fermo sulla corda 2: è il perno. Il dito 2 passa dalla corda 4 alla 3, il dito 3 si posa sulla corda 1.',
    ['Il dito 1 non si stacca mai.'],
    ['Cambiare tasto con il dito 2: resta al tasto 2.']),
  sc('Da Fa a Sol7, quale dito resta fermo?', ['Il dito 1', 'Il dito 2', 'Il dito 3'],
    'Il dito 1 è sulla corda 2 al tasto 1 in tutti e due gli accordi.'),
  ca(['C', 'F', 'C', 'G7'], 54, 2, 6, 'Ora solo due battiti per accordo: due pennate in giù e si cambia.',
    ['La seconda pennata è già leggera, e la mano è pronta a partire.'],
    ['Aspettare che il suono finisca prima di muoverti.']),
  pr('L’inizio', [
    'Quattro pennate su Do. Poi due per ogni accordo: Fa, Do, Fa, Do, Sol7, Do.',
    'In tutto sono quattro battute.'],
    ['Arrivi in fondo senza rallentare sul Sol7.'],
    ['Fare due pennate anche sul primo Do: lì sono quattro.'], 90, { metro: { bpm: 56, bar: 4 }, audio: pen('C C C C | F F C C | F F C C | G7 G7 C C', 84) }),
  or('Ascolta e metti in ordine gli accordi. Il primo è Fa', ['Fa', 'Do', 'Sol7', 'Do'],
    { audio: pen('F F C C | G7 G7 C C', 80), perche: 'Fa torna a Do, poi Sol7 torna a Do: è la chiusura della frase.' }),
  pr('La parte di mezzo', [
    'Due pennate per accordo: Do, Fa, Do, Sol7. Tutto due volte.',
    'Finisce in sospeso su Sol7. Poi si ripete l’inizio.'],
    ['Dal Sol7 riparti con l’inizio senza un buco.'],
    ['Confondere le due parti: qui la fila finisce su Sol7, non su Do.'], 60, { metro: { bpm: 56, bar: 4 }, audio: pen('C C F F | C C G7 G7 | C C F F | C C G7 G7', 84) }),
  sc('Quale delle due è la parte di mezzo di Twinkle, quella che resta in sospeso?', [{ audio: pen('C C F F | C C G7*2', 88) }, { audio: pen('F F C C | G7 G7 C*2', 88) }],
    'Si ferma su Sol7 e aspetta; l’altra finisce riposata su Do.'),
  sp('Canta e accompagna', [
    'In <b>Allenati</b>, “Canta e accompagna”, scegli “Twinkle, Twinkle, Little Star”. Parti da “Molto lenta”.',
    'Quando gli accordi vanno da soli, sotto “Accordi” tocca <b>No</b>: li suoni solo tu.',
    'Se cantare e suonare insieme è troppo, prima suona soltanto.']),
  sc('In Twinkle, ogni quanti battiti cambia di solito l’accordo?', ['Ogni due', 'Ogni quattro', 'Ogni tre'],
    'Le prime quattro pennate sono tutte su Do; poi si cambia ogni due.')
] },

{ id: 'sol-giro-facile', titolo: 'Sol e un giro facile', passi: [
  sp('Il triangolo si gira', [
    '<b>Sol</b> somiglia a Sol7, ma la punta del triangolo guarda verso la buca: è il dito 3, al tasto 3.',
    'Suona più fermo di Sol7: senza la settima non chiede niente.'], { ...diag('G'), audio: pen('G*3 G7*3', 60) }),
  ac('G', ['Dito 1: corda 3, tasto 2.', 'Dito 2: corda 1, tasto 2.', 'Dito 3: corda 2, tasto 3.', 'La corda 4 suona a vuoto.'],
    ['La corda 1 suona chiara, sotto il dito 2.'],
    ['Il dito 1 tocca la corda 4 e la spegne.', 'Posare le dita una alla volta: cerca la forma intera.']),
  ma('Tocca Sol: dito 1, dito 2, dito 3', [[3, 2], [1, 2], [2, 3]], 'Dita 1 e 2 al tasto 2, sulle corde 3 e 1; dito 3 al tasto 3, sulla corda 2.'),
  sc('Quale accordo vedi sul manico?', ['Sol7', 'Sol', 'Fa'],
    'La punta del triangolo è al tasto 1: è Sol7. In Sol la punta è al tasto 3.', punti([[2, 1, 1], [3, 2, 2], [1, 2, 3]])),
  ca(['C', 'G'], 46, 4, 6, 'Qui nessun dito resta fermo. Prepara il triangolo in aria, poi posa le tre dita insieme.',
    ['Le tre dita arrivano nello stesso momento.'],
    ['Fissare la mano sinistra tutto il tempo: ogni tanto prova a occhi chiusi.']),
  sp('Quattro accordi in fila', [
    'Uno dei giri più usati si chiama <b>giro di Do</b>: Do, La minore, Re minore, Sol7.',
    'Re minore lo imparerai più avanti. Per ora c’è la <b>versione facile</b>, con Fa al suo posto: Do, La minore, Fa, Sol7.',
    'I due accordi si somigliano: hanno due note in comune.'], { audio: pen('C C C C | Am Am Am Am | F F F F | G7 G7 G7 G7', 104) }),
  or('La versione facile del giro: ascolta e metti in ordine', ['Do', 'La minore', 'Fa', 'Sol7'],
    { audio: pen('C*3 Am*3 F*3 G7*3', 90), perche: 'Sol7 sta alla fine perché chiede di ricominciare da Do.' }),
  ca(['C', 'Am', 'F', 'G7'], 50, 4, 4, 'Una pennata sull’“uno”. Fra La minore e Fa resta fermo il dito 2, fra Fa e Sol7 il dito 1.',
    ['Completi i quattro giri senza fermarti.'],
    ['Dimenticare i due perni e rifare la forma da capo ogni volta.'], { titolo: 'La versione facile del giro' }),
  sc('Do, La minore, Fa, Sol7: fra quali accordi resta fermo il dito 2?', ['Fra La minore e Fa', 'Fra Do e La minore', 'Fra Fa e Sol7'],
    'In La minore e in Fa il dito 2 è sulla corda 4 al tasto 2; in Sol7 passa alla corda 3.'),
  pr('Il giro con il ritmo', [
    'Suona Do, La minore, Fa e Sol7 con giù, giù-su, su-giù-su: una volta il ritmo per ogni accordo.',
    'Se il cambio si inceppa, torna a quattro pennate in giù.'],
    ['Chi ascolta sente un giro continuo, anche se qualche accordo è sporco.'],
    ['Accelerare sugli accordi facili e rallentare sul Sol7.'], 90, { metro: { bpm: 54, bar: 4 }, audio: pen(['C', 'Am', 'F', 'G7'].map(k => isola(k, '0')).join(' | ') + ' | C*3', 84) })
] },

{ id: 'clementine', titolo: 'Clementine, in tre', passi: [
  sp('Una canzone in tre', [
    '“Oh My Darling, Clementine” è una canzone popolare americana, pubblicata nel 1884.',
    'Si conta in tre e bastano due accordi che conosci: Fa e Do7.'], { audio: pen(valzer('F F F C7 C7 F C7 F'), 120) }),
  ca(['F', 'C7'], 84, 3, 8, 'Una pennata piena e due leggere per ogni accordo.',
    ['Il dito 1 passa da una corda all’altra senza cambiare tasto.'],
    ['Muovere prima il dito 2 e poi l’1: partono insieme.']),
  sp('La rincorsa', [
    'La melodia comincia con due note veloci <b>prima</b> del primo “uno”. È una rincorsa: si chiama <b>levare</b>.',
    'Tu, che accompagni, aspetti: la prima pennata cade sull’“uno”.'], { audio: son('F4*.5 F4*.5 | F4 C4 A4*.5 A4*.5 | A4 F4 F4*.5 A4*.5 | C5 C5 A#4*.5 A4*.5 | G4*2', 96) }),
  sc('Una canzone comincia in levare. Dove metti la prima pennata?', ['Sul primo “uno”', 'Sulla prima nota cantata', 'Alla fine della prima frase'],
    'Le note del levare sono una rincorsa: l’accordo arriva dove la melodia si appoggia.'),
  pr('La strofa', [
    'Un accordo per battuta, tre pennate ciascuno: Fa, Fa, Fa, Do7. Poi Do7, Fa, Do7, Fa.',
    'Il ritornello ha gli stessi accordi.'],
    ['Sai sempre in quale delle otto battute ti trovi.'],
    ['Cambiare dopo due battute di Fa: all’inizio sono tre.'], 90, { metro: { bpm: 80, bar: 3 }, audio: pen(valzer('F F F C7 C7 F C7 F'), 108) }),
  sc('Quante battute di Fa senti prima che arrivi Do7?', ['Tre', 'Due', 'Quattro'],
    'Tre battute da tre pennate su Fa, poi l’accordo cambia.', { audio: pen(valzer('F F F C7'), 108) }),
  or('Clementine, seconda metà della strofa: ascolta e metti in ordine. Il primo è Do7', ['Do7', 'Fa', 'Do7', 'Fa'],
    { audio: pen(valzer('C7 F C7 F'), 104), perche: 'Do7 chiede, Fa risponde, due volte.' }),
  sp('Spostare una canzone', [
    'In <b>Allenati</b>, “Canta e accompagna”, Clementine è scritta con Sol e Re7. Apri “Tonalità e strumento” e tocca “Accordi più facili”: diventano Fa e Do7.',
    'Spostare tutta una canzone, più acuta o più grave, si dice <b>trasportare</b>. La melodia si riconosce lo stesso.']),
  sc('Trasporti una canzone. Che cosa cambia?', ['L’altezza delle note', 'Le parole', 'La velocità'],
    'Tutte le note si spostano della stessa distanza, e con loro gli accordi.')
] }
] },

/* ───────────────────────── 5. MELODIE ───────────────────────── */
{ id: 'melodie', titolo: 'Le melodie', desc: 'La tablatura, la scala di Do e due brani, nota per nota', livello: 'avanzato', lezioni: [

{ id: 'tablatura', titolo: 'Leggere la tablatura', passi: [
  sp('Quattro righe, quattro corde', [
    'La <b>tablatura</b> è un disegno delle corde: in alto c’è la corda 1, in basso la 4.',
    'Il numero sulla riga dice <b>quale tasto premere</b>. Lo 0 è la corda a vuoto.',
    'Si legge da sinistra a destra, come un testo.'], { ...tab('4.0 3.0 2.0 1.0'), audio: son('G4 C4 E4 A4', 66) }),
  sc('Che cosa chiede questa tablatura?', ['Corda 1, tasto 3', 'Corda 3, tasto 1', 'Corda 4, tasto 3'],
    'La riga dice la corda, il numero dice il tasto.', tabMuta('1.3*4')),
  ma('In tablatura leggi un 2 sulla riga della corda 3. Dove premi?', [[3, 2]], 'La riga è la corda 3, il numero è il tasto 2.'),
  sp('Pollice e indice', [
    'Per le melodie si pizzica una corda alla volta. Il <b>pollice</b> suona le corde 4 e 3, l’<b>indice</b> le corde 2 e 1.',
    'Il pollice spinge verso il pavimento. L’indice si chiude verso il palmo.',
    'Fra poco, sotto la tablatura, troverai <b>p</b> per il pollice e <b>i</b> per l’indice.']),
  sc('Per una melodia, quale dito della destra pizzica la corda 1?', ['L’indice', 'Il pollice', 'Il mignolo'],
    'L’indice si occupa delle corde 2 e 1, il pollice delle corde 4 e 3.'),
  su('Le corde a vuoto', conDita('4.0 3.0 2.0 1.0 | 1.0 2.0 3.0 4.0 | 3.0 1.0 3.0 2.0 | 4.0 2.0 3.0*2'), 54,
    'L’app va avanti quando sente la nota giusta, e ti aspetta. Se le note si mescolano, posa un attimo la mano destra sulle corde.'),
  sc('Quali note leggi?', ['Sol, Do, Mi', 'La, Mi, Do', 'Do, Mi, La'],
    'Sono le corde 4, 3 e 2 a vuoto: Sol, Do, Mi.', tabMuta('4.0 3.0 2.0*2')),
  su('Ora la sinistra preme', mel('C4 D4 C4 D4 | E4 F4 E4*2 | A4 B4 C5 B4 | A4*4'), 56,
    'Un dito per tasto: dito 1 al tasto 1, dito 2 al tasto 2, dito 3 al tasto 3. Sotto i numeri ora ci sono i nomi delle note.')
] },

{ id: 'scala-di-do', titolo: 'La scala di Do', passi: [
  sp('Otto note in fila', [
    'Una <b>scala</b> è una fila di note che sale o scende un passo alla volta. Questa è la <b>scala di Do</b>: Do, Re, Mi, Fa, Sol, La, Si, Do.',
    'L’ultimo Do ha lo stesso nome del primo ma è più acuto: fra i due c’è un’<b>ottava</b>.',
    'Nel disegno, i numeri sono le dita.'], { ...punti([[3, 0, 0], [3, 2, 2], [2, 0, 0], [2, 1, 1], [2, 3, 3], [1, 0, 0], [1, 2, 2], [1, 3, 3]]), audio: son('C4 D4 E4 F4 G4 A4 B4 C5*2', 96) }),
  ma('Tocca Do e Re sulla corda 3, poi Mi sulla corda 2', [[3, 0], [3, 2], [2, 0]], 'Do è la corda 3 a vuoto, Re è al tasto 2, Mi è la corda 2 a vuoto.'),
  su('Da Do a Sol', mel('C4 D4 E4 F4 | G4 F4 E4 D4 | C4 E4 D4 F4 | E4 D4 C4*2'), 60, 'Pollice sulla corda 3, indice sulla corda 2.', 'Esercizio originale'),
  ma('Tocca Fa e Sol sulla corda 2, poi La sulla corda 1', [[2, 1], [2, 3], [1, 0]], 'Fa è al tasto 1, Sol al tasto 3, La è la corda 1 a vuoto.'),
  su('Da Sol al Do acuto', mel('G4 A4 B4 C5 | C5 B4 A4 G4 | A4 C5 B4 A4 | G4 B4 C5*2'), 60, 'Qui suona solo l’indice. Tieni il dito 2 pronto sopra il tasto 2.', 'Esercizio originale'),
  or('La scala di Do in salita, dopo il primo Do', ['Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'],
    { perche: 'Dopo il Si si torna a Do, un’ottava più in alto.' }),
  sc('Il Sol della corda 2 al tasto 3 si trova uguale in un altro posto. Dove?', ['Sulla corda 4 a vuoto', 'Sulla corda 1 a vuoto', 'Sulla corda 3 a vuoto'],
    'La corda 4 a vuoto è proprio quel Sol: stesso nome e stessa altezza.'),
  sc('Come va questa scala?', ['Scende', 'Sale', 'Sale e poi scende'],
    'Parte dal Do acuto e arriva al Do grave.', { audio: son('C5 B4 A4 G4 F4 E4 D4 C4*2', 100) }),
  su('Su e giù', mel('C4 D4 E4 F4 | G4 A4 B4 C5 | C5 B4 A4 G4 | F4 E4 D4 C4'), 66, 'Le dita che non premono restano vicine alla corda.', 'Esercizio originale')
] },

{ id: 'inno-gioia', titolo: 'Inno alla gioia', passi: [
  sp('Un tema famoso', [
    'È il tema del finale della Nona sinfonia di Beethoven, del 1824.',
    'Usa cinque note che conosci già: Do, Re, Mi, Fa, Sol.'], { audio: son(GIOIA1, 100) }),
  ab('Dove si trova ogni nota?', [['Do', 'corda 3 a vuoto'], ['Re', 'corda 3, tasto 2'], ['Mi', 'corda 2 a vuoto'], ['Fa', 'corda 2, tasto 1'], ['Sol', 'corda 2, tasto 3']]),
  sc('Con quale nota comincia questa melodia?', ['Mi', 'Do', 'La'],
    'Lo 0 sulla seconda riga dall’alto è la corda 2 a vuoto: Mi.', tabMuta(mel('E4 E4 F4 G4 | G4 F4 E4 D4'))),
  su('La prima frase', mel(GIOIA1), 64, 'Vai piano. Se sbagli, riprendi da lì, non dall’inizio.', BEET),
  sp('Una lunga e una corta', [
    'Alla fine della frase una nota ha un <b>punto</b> accanto: la allunga della metà. Qui dura un battito e mezzo.',
    'La seconda dura mezzo battito. L’ultima, con la testa vuota, si chiama <b>minima</b> e dura due battiti.'], { ...rit(['q.', 'e', 'h']), audio: son('E4*1.5 D4*.5 D4*2 | E4*1.5 D4*.5 D4*2', 70) }),
  ri('Batti due volte: lunga, corta, più lunga', ['q.', 'e', 'h', 'q.', 'e', 'h'], 66, 'Un battito e mezzo, mezzo battito, due battiti.'),
  su('La seconda frase', mel(GIOIA2), 64, 'È quasi uguale alla prima: cambiano solo le ultime tre note.', BEET),
  sc('Senti la seconda frase dell’Inno alla gioia. Su quale nota finisce?', ['Do', 'Re', 'Sol'],
    'La prima frase si ferma sul Re, la seconda si riposa sul Do.', { audio: son(GIOIA2, 112) }),
  su('Le due frasi insieme', mel(GIOIA1 + '|' + GIOIA2), 70, 'Alla fine della prima frase respira, poi riparti.', BEET)
] },

{ id: 'maman', titolo: 'Ah! vous dirai-je, maman', passi: [
  sp('La melodia della stellina', [
    'È la melodia di “Twinkle, Twinkle”, che hai già accompagnato. Nacque in Francia nel Settecento, e Mozart ci scrisse sopra dodici variazioni.',
    'Questa volta la suoni tu, nota per nota.'], { audio: son(MAMAN1, 108) }),
  sc('Quali note leggi in questa tablatura?', ['Do, Do, Sol, Sol', 'Do, Do, La, La', 'Mi, Mi, Sol, Sol'],
    'Due volte la corda 3 a vuoto, poi due volte la corda 2 al tasto 3.', tabMuta('3.0 3.0 2.3 2.3')),
  su('Ah! vous dirai-je, maman: prima parte', mel(MAMAN1), 68, 'Il salto da Do a Sol è il punto delicato: prepara il dito 3 mentre suoni il secondo Do.', MAMA),
  pr('Solo il salto', [
    'Suona Do, Do, Sol, Sol: pollice due volte, indice due volte. Una nota per clic.',
    'Quando va, prosegui con La, La e un Sol da due battiti.'],
    ['Il dito 3 è già sopra il tasto 3 quando finisce il secondo Do.'],
    ['Guardare sempre la mano destra: le corde stanno sempre allo stesso posto.'], 60, { metro: { bpm: 60, bar: 4 }, audio: son('C4 C4 G4 G4 | A4 A4 G4*2', 66) }),
  su('Ah! vous dirai-je, maman: seconda parte', mel(MAMAN2), 68, 'Due battute che si ripetono: scendono da Sol a Re.', MAMA),
  sc('È la melodia di Twinkle. Quale parte senti?', ['Quella di mezzo', 'L’inizio'],
    'Parte da Sol e scende; l’inizio invece salta da Do a Sol.', { audio: son('G4 G4 F4 F4 | E4 E4 D4*2', 92) }),
  or('Com’è costruita la melodia di Twinkle, tutta intera?', ['Inizio', 'Parte di mezzo', 'Inizio'], { extra: ['Finale nuovo'],
    perche: 'Si suona l’inizio, poi la parte di mezzo, poi di nuovo l’inizio.' }),
  su('Ah! vous dirai-je, maman: tutto intero', mel(`${MAMAN1} | ${MAMAN2} | ${MAMAN1}`), 74, 'Dopo la parte di mezzo torna l’inizio, uguale. Se vuoi, chiedi a qualcuno di suonare gli accordi di Twinkle.', MAMA)
] }
] },

/* ───────────────────────── 6. OLTRE ───────────────────────── */
{ id: 'oltre', titolo: 'Un passo oltre', desc: 'Il giro di Do completo, l’arpeggio, un blues e la melodia con gli accordi', livello: 'avanzato', lezioni: [

{ id: 're-minore', titolo: 'Re minore e il giro di Do', passi: [
  sp('Un dito in più', [
    'Metti Fa e aggiungi il dito 3 sulla corda 3, al tasto 2. È <b>Re minore</b>, in breve Rem.',
    'Le dita 1 e 2 non si muovono.'], { ...diag('Dm'), audio: pen('F*3 Dm*3', 60) }),
  ac('Dm', ['Dito 1: corda 2, tasto 1.', 'Dito 2: corda 4, tasto 2.', 'Dito 3: corda 3, tasto 2.', 'Le dita 2 e 3 stanno strette, una accanto all’altra.'],
    ['La corda 1, a vuoto, suona chiara.'],
    ['Il dito 1 si sdraia e spegne la corda 1.']),
  sp('Il giro di Do, quello vero', [
    'Finora hai suonato la versione facile, con Fa. Ora metti Re minore al suo posto: Do, La minore, <b>Re minore</b>, Sol7.',
    'È il <b>giro di Do</b>. Moltissime canzoni italiane degli anni Sessanta girano così.'], { audio: pen('C C C C | Am Am Am Am | Dm Dm Dm Dm | G7 G7 G7 G7', 104) }),
  ca(['C', 'Am', 'Dm', 'G7'], 50, 4, 4, 'Fra La minore e Re minore resta fermo il dito 2. Fra Re minore e Sol7 resta fermo il dito 1.',
    ['I due perni non si staccano dalla corda.'],
    ['Togliere tutta la mano per abitudine.'], { titolo: 'Il giro di Do' }),
  sc('Quale accordo c’è nel giro di Do al posto del Fa della versione facile?', ['Re minore', 'Do7', 'Sol'],
    'Il giro di Do è Do, La minore, Re minore, Sol7.'),
  ac('A7', ['<b>La settima</b>, in breve La7: di nuovo un dito solo.', 'Dito 1: corda 3, tasto 1. Dà un Do♯, un Do appena più acuto.', 'Chiede di andare a Re minore.'],
    ['Le corde 4 e 2, accanto al dito, suonano libere.'],
    ['Il dito si inclina e tocca la corda 2.']),
  ca(['A7', 'Dm'], 50, 4, 6, 'Il dito 1 passa dalla corda 3 alla 2, sempre al tasto 1. Il 2 e il 3 scendono insieme.',
    ['Senti la domanda di La7 e la risposta di Re minore.'],
    ['Far scendere il dito 3 in ritardo.']),
  sp('L’arpeggio', [
    'Se suoni le corde una dopo l’altra e le lasci risuonare insieme, fai un <b>arpeggio</b>.',
    'Il pollice suona la corda 4 e poi la 3, l’indice la 2. Sulla corda 1 ora va il <b>medio</b>.', 'Nel disegno, l’arpeggio dell’accordo di Do.'], { ...tab('4.0 3.0 2.0 1.3'), audio: arp('C C C', 96) }),
  pr('Il giro arpeggiato', [
    'Una nota per clic: pollice, pollice, indice, medio. Prima quattro volte su Do, poi un arpeggio per ogni accordo del giro.',
    'Qui l’app non ti ascolta: più corde che risuonano insieme la confondono. Fidati dell’orecchio.'],
    ['Le note si mescolano e hanno un volume simile.'],
    ['Alzare le dita della sinistra prima di aver finito l’arpeggio.'], 90, { metro: { bpm: 60, bar: 4 }, audio: arp('C Am Dm G7', 80) }),
  sc('Quale accordo stai arpeggiando?', ['La7', 'Do', 'Re minore'],
    'Solo la corda 3 è premuta, al tasto 1: è La7.', tabMuta('4.0 3.1 2.0 1.0'))
] },

{ id: 'barre', titolo: 'Mi minore, Re7 e il barré', passi: [
  sp('Una scaletta', [
    '<b>Mi minore</b>, in breve Mim, è una scaletta di tre gradini: tasto 2, tasto 3, tasto 4.',
    'Il tasto 4 è un po’ lontano: porta avanti il polso e apri le dita senza sforzo.'], { ...diag('Em'), audio: pen('G*3 Em*3', 60) }),
  ac('Em', ['Dito 1: corda 1, tasto 2.', 'Dito 2: corda 2, tasto 3.', 'Dito 3: corda 3, tasto 4.', 'La corda 4 suona a vuoto.'],
    ['Le quattro corde suonano, anche la 4 vicino al dito 3.'],
    ['Il dito 3 tocca la corda 4 e la spegne.']),
  ma('Tocca Mi minore: dito 1, dito 2, dito 3', [[1, 2], [2, 3], [3, 4]], 'Dalla corda 1 alla 3, a ogni corda si sale di un tasto.'),
  sp('Un dito, più corde', [
    'Nel <b>barré</b> l’indice si sdraia e preme più corde insieme. All’inizio serve pazienza: di solito migliora in qualche settimana.',
    'Serve per <b>Re7</b>, che chiede di andare a Sol. Senti.'], { ...diag('D7'), audio: pen('D7*3 G*3', 60) }),
  pr('Solo l’indice', [
    'Sdraia l’indice al tasto 2, su tutte e quattro le corde, vicino alla traversina. Il pollice sta dietro, in mezzo al manico.',
    'Pizzica una corda alla volta. Poi rilassa la mano e rifallo, cinque volte.'],
    ['Almeno tre corde su quattro suonano chiare.'],
    ['Stringere sempre più forte: spesso basta girare un po’ l’indice sul fianco.', 'Insistere con la mano stanca: aprila e riposa.'], 60),
  ac('D7', ['Dito 1 sdraiato al tasto 2, su tutte le corde.', 'Dito 2: corda 1, tasto 3.', 'Sulla corda 1 suona il dito 2: lì l’indice può premere meno.'],
    ['Le corde 4, 3 e 2 suonano chiare sotto l’indice.'],
    ['L’indice è storto: tienilo dritto, accanto alla traversina.']),
  ca(['D7', 'G'], 46, 4, 6, 'Il dito 2 resta sulla corda 1 e scivola dal tasto 3 al tasto 2. L’indice si rialza e va sulla corda 3.',
    ['Il dito 2 ti guida da un accordo all’altro.'],
    ['Lasciare l’indice sdraiato anche su Sol.']),
  sc('Il primo accordo è Re7. Su quale accordo si riposa?', ['Sol', 'La minore', 'Mi minore'],
    'Re7 chiede e Sol risponde, come Sol7 con Do.', { audio: pen('D7*3 G*4', 66) }),
  or('Il giro di Do, trasportato, diventa il giro di Sol. Ascolta e metti in ordine: comincia da Sol', ['Sol', 'Mi minore', 'La minore', 'Re7'],
    { audio: pen('G*3 Em*3 Am*3 D7*3', 88), perche: 'Prima il maggiore, poi due minori, e la settima alla fine: come nel giro di Do.' }),
  ca(['G', 'Em', 'Am', 'D7'], 46, 4, 4, 'Da Sol a Mi minore cambia solo la nota sulla corda 3, ma le dita si scambiano i posti. Da La minore a Re7 il dito 2 va sulla corda 1 e l’indice si sdraia.',
    ['Il giro va avanti anche se il barré è un po’ sporco.'],
    ['Fermarti prima di Re7: preparalo già sul “tre”.'], { titolo: 'Il giro di Sol' })
] },

{ id: 'blues', titolo: 'Un blues in Do', passi: [
  sp('Dodici battute', [
    'Il <b>blues</b> è nato fra gli afroamericani del Sud degli Stati Uniti, verso la fine dell’Ottocento.',
    'Di solito gira su dodici battute e tre accordi. Qui sono Do7, Fa e Sol7.',
    'Senti il giro: per brevità, una sola pennata per battuta.'], { audio: pen(BLUES.map(k => k + '*2').join(' '), 88) }),
  sp('La mappa', [
    'Prime quattro battute: Do7. Poi due di Fa e due di Do7.',
    'Le ultime quattro: Sol7, Fa, Do7, Do7. E si ricomincia.',
    'Spesso al posto di Fa si suona Fa7. È più scomodo, e Fa qui va benissimo.']),
  or('Blues in Do: le ultime quattro battute, un accordo per battuta', ['Sol7', 'Fa', 'Do7', 'Do7'],
    { perche: 'Sol7 dà la spinta, Fa scende, Do7 riporta a casa.' }),
  sc('Blues in Do: quale accordo arriva alla quinta battuta?', ['Fa', 'Do7', 'Sol7'],
    'Dopo quattro battute di Do7 ne vengono due di Fa.'),
  ca(BLUES, 66, 4, 1, 'Quattro pennate in giù per battuta. Fra Fa e Sol7 il dito 1 resta fermo sulla corda 2.',
    ['Arrivi alla dodicesima battuta senza perderti.'],
    ['Leggere solo lo schermo: prova a dire a voce il numero della battuta.'], { titolo: 'Il giro di dodici battute' }),
  sp('Il dondolio', [
    'Nel blues le due metà del battito spesso non sono uguali: la prima è lunga, la seconda corta. Si chiama <b>shuffle</b>, si legge “sciaffol”.',
    'Giù lungo, su corto. Senti prima le pennate uguali, poi lo shuffle.'],
    { audio: pen(`${'C7*.5 C7^*.5 '.repeat(4)}| -*1 | ${'C7*.667 C7^*.333 '.repeat(4)}`, 84) }),
  sc('Quale dei due ha lo shuffle?', [{ audio: pen('C7*.667 C7^*.333 '.repeat(4) + 'C7*2', 88) }, { audio: pen('C7*.5 C7^*.5 '.repeat(4) + 'C7*2', 88) }],
    'Nello shuffle le pennate vanno a coppie: lunga e corta.'),
  pr('Giù lungo, su corto', [
    'Tieni Do7. Giù sul clic, su poco prima del clic dopo.',
    'Aiutati con la voce: “tuum-ta, tuum-ta”.'],
    ['Il ritmo dondola, ma il giù cade sempre sul clic.'],
    ['Anticipare la pennata corta: così le due metà tornano uguali.'], 60, { metro: { bpm: 72, bar: 4 }, audio: pen('C7*.667 C7^*.333 '.repeat(8), 80) }),
  ca(BLUES, 76, 4, 1, 'Ora il giro intero con lo shuffle: giù lungo e su corto su ogni battito.',
    ['Il dondolio resta anche sui cambi.'],
    ['Tornare alle pennate uguali quando arriva Sol7.'], { titolo: 'Il blues con lo shuffle' })
] },

{ id: 'melodia-accordi', titolo: 'Melodia e accordi insieme', passi: [
  sp('L’ultima nota che senti', [
    'Una pennata in giù finisce sulla corda 1, e di solito l’orecchio segue proprio quella nota.',
    'Se lì c’è la nota della melodia, senti <b>melodia e accordo insieme</b>, con un ukulele solo.',
    'Ascolta: due pennate su Fa, una su Do. In cima senti La, La, Do.'], { audio: { ...pen('F*2 F*2 C*3', 66), pennata: .05 } }),
  ab('Quale nota dà la corda 1 in ogni accordo?', [['Accordo di Do', 'Do, al tasto 3'], ['Do7', 'Si♭, al tasto 1'], ['Sol7', 'Si, al tasto 2'], ['Fa', 'La, a vuoto']]),
  ma('Tocca La, Si♭ e Do sulla corda 1', [[1, 0], [1, 1], [1, 3]], 'La è a vuoto, Si♭ al tasto 1, Do al tasto 3.'),
  su('Inno alla gioia in Fa', mel(GIOIAF1 + '|' + GIOIAF2), 62, 'Prima la melodia da sola. È trasportata in alto, così passa quasi sempre dalla corda 1. Il Si♭ è al tasto 1.', 'Ludwig van Beethoven, tema dalla Nona sinfonia (1824), trasportato in Fa', { bem: true }),
  sp('Dove vanno gli accordi', [
    'Una pennata sull’“uno” di ogni battuta: <b>Fa, Do, Fa, Fa</b>. Le altre note si pizzicano da sole.',
    'Nella terza battuta la melodia è un Fa, sulla corda 2. Lì la pennata si ferma alla corda 2, senza toccare la 1.'], { audio: INNO_ACC }),
  pr('Le prime due battute', [
    'Prima battuta: pennata su Fa, poi La a vuoto, Si♭ con il dito 1, Do con il dito 3.',
    'Seconda battuta: il dito 3 è già al suo posto. Pennata su Do, poi Si♭, La e Sol.',
    'Nella tablatura c’è solo la melodia.'],
    ['La nota in cima alla pennata si sente quanto le note singole.'],
    ['Pestare la pennata: copre la melodia.', 'Tenere fermo il dito 1 su Fa: dopo la pennata serve per il Si♭.'], 90, { fig: { ...tab('1.0 1.0 1.1 1.3 | 1.3 1.1 1.0 2.3').fig, bem: true }, audio: { ...INNO_ACC, seq: INNO_ACC.seq.slice(0, 8), bpm: 66 } }),
  sc('Melodia e accordi insieme: perché a volte la pennata si ferma alla corda 2?', ['La nota della melodia è lì', 'La corda 1 è scordata', 'Per suonare più piano'],
    'L’orecchio segue l’ultima corda toccata: deve essere la nota della melodia.'),
  pr('La frase intera', [
    'Aggiungi la terza battuta: pennata su Fa fino alla corda 2, poi Fa, Sol, La.',
    'E la quarta: pennata su Fa intera, lunga, poi Sol corto e Sol lungo.'],
    ['Chi ascolta riconosce la melodia.'],
    ['Aspettare troppo prima di ogni pennata: le quattro battute scorrono.'], 120, { audio: { ...INNO_ACC, bpm: 66 } }),
  sc('In quale ascolto ci sono melodia e accordi insieme?', [{ audio: { ...INNO_ACC, seq: INNO_ACC.seq.slice(0, 8), bpm: 88 } }, { audio: son('A4 A4 A#4 C5 | C5 A#4 A4 G4', 88) }],
    'All’inizio di ogni battuta si sentono più note insieme; nell’altro c’è solo la melodia.'),
  sp('Da qui in avanti', [
    'Conosci dieci accordi. In <b>Allenati</b>, “Canta e accompagna”, prova le altre canzoni: con “Accordi più facili” quasi sempre ti bastano questi.',
    'Scegline una e tienila per una settimana. Quando si inceppa, ripeti solo quel cambio, non tutta la canzone.',
    'Quindici minuti quasi ogni giorno valgono più di due ore la domenica.'])
] }
] }
] });
}
