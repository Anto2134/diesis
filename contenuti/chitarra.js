/* Chitarra classica, livello base: dal sedersi al giro di Do */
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

/* Le melodie si scrivono con le note reali: 'E4 F4*2 | ...' (* = battiti, | = battuta).
   Prima posizione: nota -> [corda, tasto]; il numero del dito è uguale al tasto. */
const POS = { E4: [1, 0], F4: [1, 1], G4: [1, 3], B3: [2, 0], C4: [2, 1], D4: [2, 3], G3: [3, 0], A3: [3, 2], D3: [4, 0], A2: [5, 0], E2: [6, 0] };
const voci = s => s.split(/[\s|]+/).filter(Boolean).map(x => { const [n, b] = x.split('*'); return [n, +(b || 1)]; });
/* destra: 'im' = indice e medio alternati (pollice sulle corde grosse); senza = nessuna indicazione */
const mel = (s, destra) => { let k = 0; return voci(s).map(([n, b]) => { const [c, t] = POS[n]; return destra === 'im' ? [c, t, b, t, c > 3 ? 'p' : 'im'[k++ % 2]] : [c, t, b, t]; }); };
const dita = (s, d) => mel(s).map((v, i) => [...v, d[i % d.length]]);
const son = (s, bpm = 80, x) => ({ seq: voci(s), bpm, strum: 'chitarra', ...x });
const note = k => Musica.noteAccordo(k).map(n => Musica.daMidi(n.m));
const sonAcc = (bpm, ...x) => ({ seq: x.map(([k, b]) => [note(k), b]), bpm, strum: 'chitarra' });
const arp = (k, basso) => [basso, 3, 2, 1].map(s => [Musica.daMidi(Musica.noteAccordo(k).find(n => n.s === s).m), 1]);
const sonArp = (bpm, ...x) => ({ seq: risuona(x.flatMap(([k, b]) => arp(k, b)), 4), bpm, strum: 'chitarra' });
/* arpeggi: ogni nota risuona fino alla fine del suo gruppo, o finché la stessa corda suona di nuovo.
   Quarto valore di ogni voce = per quanti battiti la nota resta a suonare (dopo nota, durata, volume) */
const risuona = (seq, gruppo) => seq.map(([n, b], i) => { const g = Math.floor(i / gruppo), r = seq.slice(i + 1, (g + 1) * gruppo), k = r.findIndex(v => v[0] === n); return [n, b, 1, (k < 0 ? r : r.slice(0, k)).reduce((a, v) => a + v[1], b)]; });
const sonArpVuoto = (s, bpm, gruppo) => ({ seq: risuona(voci(s), gruppo), bpm, strum: 'chitarra' });
const img = n => ({ fig: { k: 'img', n } });
const diag = n => ({ fig: { k: 'accordo', n } });
const punti = p => ({ fig: { k: 'manico', punti: p, tasti: 4 } });
const tab = s => ({ fig: { k: 'tab', seq: s } });
/* tablatura per le domande: senza i nomi delle note scritti sotto */
const tabMuta = s => ({ fig: { k: 'tab', destra: true, seq: s.map(v => [v[0], v[1], v[2], v[1], ' ']) } });

const GIOIA1 = 'E4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | E4*1.5 D4*.5 D4*2';
const GIOIA2 = 'E4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | D4*1.5 C4*.5 C4*2';
const LUNA = 'C4 C4 C4 D4 | E4*2 D4*2 | C4 E4 D4 D4 | C4*4';
const MARTINO1 = 'G3 A3 B3 G3 | G3 A3 B3 G3 | B3 C4 D4*2 | B3 C4 D4*2';
const MARTINO2 = 'D4*.5 E4*.5 D4*.5 C4*.5 B3 G3 | D4*.5 E4*.5 D4*.5 C4*.5 B3 G3 | G3 D3 G3*2 | G3 D3 G3*2';
const MAMAN1 = 'G3 G3 D4 D4 | E4 E4 D4*2 | C4 C4 B3 B3 | A3 A3 G3*2';
const MAMAN2 = 'D4 D4 C4 C4 | B3 B3 A3*2 | D4 D4 C4 C4 | B3 B3 A3*2';
const LARGO = 'E4*1.5 G4*.5 G4*2 | E4*1.5 D4*.5 C4*2 | D4 E4 G4*1.5 E4*.5 | D4*4 | E4*1.5 G4*.5 G4*2 | E4*1.5 D4*.5 C4*2 | D4 E4 D4*1.5 C4*.5 | C4*4';
const AURA = 'G3 C4 B3 C4 | D4 A3 D4*2 | C4 B3 A3 B3 | C4*4';
const BEET = 'Ludwig van Beethoven, tema dalla Nona sinfonia (1824)';
const MART = 'Canone popolare francese (“Frère Jacques”)';
const MAMA = 'Melodia popolare francese del Settecento';

Corsi.aggiungi({ id: 'chitarra', unita: [

/* ───────────────────────── 1. CONOSCERE LA CHITARRA ───────────────────────── */
{ id: 'conoscere', titolo: 'Conoscere la chitarra', desc: 'Le parti, la posizione seduta e il primo suono', livello: 'base', lezioni: [

{ id: 'parti', titolo: 'Le parti della chitarra', passi: [
  sp('La tua chitarra', [
    'Prendi la chitarra e confrontala con il disegno. In cima c’è la <b>paletta</b>, con le <b>chiavette</b> che tendono le corde.',
    'La parte lunga è il <b>manico</b>. La barretta chiara dove comincia è il <b>capotasto</b>.',
    'La <b>cassa</b> è il corpo di legno: rende forte il suono. Il foro rotondo è la <b>buca</b>. Le corde finiscono sul <b>ponticello</b>.'], img('chitarra')),
  ab('Che cosa fa ogni parte?', [['Chiavette', 'tendono le corde'], ['Cassa', 'rende forte il suono'], ['Ponticello', 'tiene le corde sulla cassa'], ['Capotasto', 'segna dove comincia il manico']]),
  pr('Toccale una per una', [
    'Di’ il nome a voce e tocca la parte: paletta, chiavette, capotasto, manico, buca, cassa, ponticello.',
    'Poi rifallo al contrario, dal ponticello in su, senza guardare il disegno.',
    'Le lezioni sono scritte per chi pizzica con la destra. Con una chitarra per mancini, scambia destra e sinistra.'],
    ['Trovi ogni parte senza pensarci troppo.'],
    ['Saltare il capotasto: è piccolo, ma è da lì che si contano i tasti.'], 60, img('chitarra')),
  sp('I tasti sono spazi', [
    'Lungo il manico ci sono barrette di metallo: si chiamano <b>traversine</b>.',
    'Il <b>tasto</b> è lo spazio fra una traversina e l’altra. Il tasto 1 è il primo dopo il capotasto. Poi si conta andando verso la buca.',
    'Nel disegno, i numeri sono i primi quattro tasti.'], punti([[3, 1, 1], [3, 2, 2], [3, 3, 3], [3, 4, 4]])),
  sc('Che cos’è un tasto della chitarra?', ['Lo spazio fra due traversine', 'La barretta di metallo', 'La chiavetta sulla paletta'],
    'Le barrette di metallo sono le traversine; il tasto è lo spazio in mezzo.'),
  sc('Dove si trova il tasto 1?', ['Subito dopo il capotasto', 'Accanto alla buca', 'Vicino al ponticello'],
    'Si conta dal capotasto verso la buca: il primo spazio è il tasto 1.'),
  or('Parti dalla testa della chitarra e scendi', ['Paletta', 'Capotasto', 'Tasto 1', 'Buca', 'Ponticello'],
    { perche: 'Dalla paletta al ponticello: è la strada che fanno le corde.' }),
  sc('Giri una chiavetta. Che cosa cambia?', ['Quanto è tesa una corda', 'Quanto è lungo il manico', 'Quanto è grande la buca'],
    'Ogni chiavetta tende o allenta una sola corda.')
] },

{ id: 'sedersi', titolo: 'Sedersi con la chitarra', passi: [
  sp('La posizione', [
    'Usa una sedia rigida, senza braccioli. Siediti sulla metà davanti.',
    'Il piede sinistro va su un <b>poggiapiedi</b>, un rialzo di circa 15 cm. Va bene anche una pila stabile di libri.',
    'L’incavo della cassa si appoggia sulla coscia sinistra. Il manico sale in diagonale.'], img('seduto')),
  pr('Mettiti in posizione', [
    'Appoggia la chitarra sulla coscia sinistra. La paletta arriva circa all’altezza degli occhi.',
    'Posa l’avambraccio destro sul bordo della cassa: è il suo peso a tenerla ferma.'],
    ['Togli la mano sinistra dal manico: la chitarra non si muove.', 'Le spalle sono basse e respiri normalmente.'],
    ['Tenere il manico orizzontale: il polso sinistro si piega troppo.', 'Curvarti in avanti per guardare le corde.'], 60, img('seduto')),
  sc('Dove metti il poggiapiedi?', ['Sotto il piede sinistro', 'Sotto il piede destro', 'Sotto la sedia'],
    'Il rialzo alza la coscia sinistra, dove si appoggia la chitarra.'),
  sc('Che cosa tiene ferma la chitarra?', ['Il peso dell’avambraccio destro', 'La mano sinistra che la stringe', 'Il petto che la schiaccia'],
    'La mano sinistra deve potersi muovere, quindi non può fare da sostegno.'),
  sp('Quando fermarsi', [
    'Nelle prime settimane i polpastrelli un po’ indolenziti sono normali.',
    'Il <b>dolore</b> a polso, braccio, spalla o schiena no. Fermati, riposa e controlla la posizione.',
    'Se torna ogni volta che suoni, parlane con un medico.']),
  sc('Ti fa male il polso mentre suoni. Che cosa fai?', ['Mi fermo e controllo la posizione', 'Continuo, tanto passa', 'Stringo di più il manico'],
    'Il dolore al polso non fa parte dello studio: è un segnale per fermarsi.'),
  pr('Alzati e rifallo', [
    'Metti giù la chitarra e alzati. Poi rimettiti in posizione da capo, tre volte.',
    'Controlla ogni volta: piede, coscia, avambraccio, spalle.'],
    ['Alla terza volta trovi la posizione in meno di 15 secondi.'],
    ['Alzare la spalla sinistra per arrivare al manico.'], 90, img('seduto')),
  sc('In posizione, a che altezza sta più o meno la paletta?', ['All’altezza degli occhi', 'All’altezza della pancia', 'Sopra la testa'],
    'Con il manico in diagonale il polso sinistro resta quasi dritto.')
] },

{ id: 'primo-suono', titolo: 'Il primo suono', passi: [
  sp('Le corde a vuoto', [
    'Una corda che suona senza che la mano sinistra prema niente si chiama <b>corda a vuoto</b>.',
    'Ne hai sei. Ascoltale, dalla più grossa alla più sottile.'], { audio: son('E2 A2 D3 G3 B3 E4*2', 60) }),
  pr('Il pollice scende', [
    'Appoggia il pollice destro sulla corda più grossa, vicino alla buca.',
    'Spingi verso il pavimento finché scivola via. Lasciala suonare, poi fai lo stesso con le altre cinque.',
    'Se le note non somigliano a quelle dell’esempio è normale: accorderai fra poco.'],
    ['Ogni corda suona piena per qualche secondo, senza ronzii.'],
    ['Tirare la corda in fuori: sbatte e fa “tac”. Spingi di lato.'], 60, img('pennata')),
  sc('Il pollice suona una corda. Come si muove?', ['Spinge verso il pavimento', 'Tira la corda in fuori', 'Schiaccia la corda verso la buca'],
    'Se tiri in fuori, la corda sbatte contro il manico.'),
  sp('Grave e acuto', [
    'Una corda grossa vibra lentamente e dà un suono <b>grave</b>, cioè basso.',
    'Una corda sottile vibra velocemente e dà un suono <b>acuto</b>, cioè alto.'], { audio: son('E2*2 E4*2', 60) }),
  sc('Quale corda della chitarra senti?', ['La più grossa', 'La più sottile'],
    'Il suono è molto grave, quindi viene dalla corda più grossa.', { audio: son('E2*3', 60) }),
  sc('Quale suono viene dalla corda più sottile?', [{ audio: son('E4*2', 60) }, { audio: son('A2*2', 60) }, { audio: son('D3*2', 60) }],
    'La corda più sottile dà il suono più acuto dei tre.'),
  sc('Come vanno queste note?', ['Dal grave all’acuto', 'Dall’acuto al grave', 'Restano sempre uguali'],
    'Sono le sei corde, dalla più grossa alla più sottile: il suono sale.', { audio: son('E2 A2 D3 G3 B3 E4') }),
  pr('Piano e forte', [
    'Suona la corda più grossa pianissimo, poi normale, poi forte. Ripeti con la più sottile.',
    'Il movimento è sempre lo stesso: cambia solo il peso del pollice.'],
    ['Senti tre volumi diversi, tutti con un suono pulito.'],
    ['Suonare così forte da far sbattere la corda.'], 60),
  sc('Che cos’è una corda a vuoto?', ['Una corda suonata senza premere tasti', 'Una corda troppo allentata', 'Una corda che non si deve suonare'],
    'A vuoto vuol dire che la mano sinistra non preme niente.')
] },

{ id: 'cura', titolo: 'Unghie, pause e custodia', passi: [
  sp('Le unghie', [
    'A <b>sinistra</b> le unghie vanno corte: devi premere le corde con la punta delle dita.',
    'A <b>destra</b> puoi tenerle corte, oppure poco più lunghe del polpastrello e ben limate. All’inizio va benissimo suonare con la sola pelle.']),
  pr('Controllo veloce', [
    'Metti le punte delle dita della mano sinistra sul tavolo, quasi in verticale.',
    'Se sul tavolo arriva prima l’unghia e poi la pelle, accorciala.'],
    ['Tocchi il tavolo con la pelle, non con l’unghia.'],
    ['Controllare solo l’indice: vanno corte tutte, tranne quella del pollice.'], 30),
  sc('Quali unghie devono essere corte per forza?', ['Quelle della mano sinistra', 'Quelle della mano destra', 'Nessuna'],
    'Con l’unghia lunga la punta del dito sinistro non riesce a premere bene.'),
  sp('Poco, ma spesso', [
    'Quindici minuti quasi ogni giorno valgono più di due ore la domenica.',
    'Fai una pausa ogni 15 o 20 minuti: posa la chitarra, apri le mani, sciogli le spalle.']),
  sc('Che cosa ti fa imparare meglio la chitarra?', ['15 minuti quasi ogni giorno', '2 ore solo la domenica', 'Una giornata intera al mese'],
    'Le mani imparano ripetendo spesso, un po’ alla volta.'),
  sp('Legno e corde', [
    'Il legno soffre il gran caldo, il gelo e l’aria molto secca. Quando non suoni, tieni la chitarra nella custodia.',
    'La chitarra classica vuole corde di <b>nylon</b>. Quelle di metallo tirano troppo e possono rovinarla.']),
  sc('Quali corde si montano su una chitarra classica?', ['Corde di nylon', 'Corde di metallo', 'Vanno bene tutte'],
    'Le tre più grosse sembrano di metallo, ma è solo un filo avvolto: dentro c’è il nylon.'),
  sc('Dove tieni la chitarra quando non suoni?', ['Nella custodia, lontano dal caldo', 'Accanto al termosifone', 'In auto, anche d’estate'],
    'Il gran caldo può scollare e deformare il legno.'),
  pr('Tutto insieme', [
    'Prendi la posizione da capo, con calma.',
    'Suona le sei corde a vuoto con il pollice, dalla più grossa alla più sottile. Poi torna indietro.',
    'Alla fine posa la chitarra e sciogli le spalle.'],
    ['La chitarra resta ferma mentre suoni.', 'Le sei note hanno più o meno lo stesso volume.'],
    ['Trattenere il respiro: succede spesso all’inizio.'], 60)
] }
] },

/* ───────────────────────── 2. LE SEI CORDE E ACCORDARE ───────────────────────── */
{ id: 'corde', titolo: 'Le sei corde e accordare', desc: 'I nomi delle corde, l’accordatura, la tablatura e il battito', livello: 'base', lezioni: [

{ id: 'nomi-corde', titolo: 'Nomi e numeri delle corde', passi: [
  sp('Si contano dalla più sottile', [
    'Le corde hanno un numero. La <b>1</b> è la più sottile, la <b>6</b> è la più grossa.',
    'Dalla 6 alla 1 si chiamano: <b>Mi, La, Re, Sol, Si, Mi</b>.',
    'I due Mi hanno lo stesso nome, ma uno è grave e l’altro è acuto.'], { audio: son('E2 A2 D3 G3 B3 E4*2', 60) }),
  or('I nomi delle corde, dalla 6 alla 1', ['Mi', 'La', 'Re', 'Sol', 'Si', 'Mi'],
    { perche: 'Mi, La, Re, Sol, Si, Mi: dillo a voce qualche volta al giorno e resta.' }),
  sp('Il disegno del manico', [
    'Questo è il manico come lo vedi abbassando lo sguardo mentre suoni.',
    'La corda 1, la più sottile, sta <b>in alto</b>. La corda 6 sta in basso.',
    'Lo <b>0</b>, prima del tasto 1, vuol dire corda a vuoto.'], punti([6, 5, 4, 3, 2, 1].map(s => [s, 0, 0]))),
  ma('Tocca la corda 6 a vuoto', [[6, 0]], 'Nel disegno la corda 6, la più grossa, sta in basso.'),
  ma('Tocca la corda 1 a vuoto', [[1, 0]], 'Nel disegno la corda 1, la più sottile, sta in alto.'),
  ab('Che nota dà ogni corda a vuoto?', [['Corda 5', 'La'], ['Corda 4', 'Re'], ['Corda 3', 'Sol'], ['Corda 2', 'Si']]),
  pr('Di’ i nomi a voce', [
    'Suona le corde con il pollice, dalla 6 alla 1. Di’ ogni nome mentre la corda suona.',
    'Poi torna indietro, dalla 1 alla 6: Mi, Si, Sol, Re, La, Mi.'],
    ['Dici tutti i nomi senza leggere.'],
    ['Contare al contrario: la corda 1 è quella più vicina al pavimento.'], 60),
  ma('Tocca a vuoto il La, il Re e il Sol, in quest’ordine', [[5, 0], [4, 0], [3, 0]], 'La è la corda 5, Re la 4, Sol la 3.'),
  sc('Mentre suoni, quale corda è più vicina al pavimento?', ['La corda 1', 'La corda 6', 'La corda 3'],
    'La corda 1, sottile, è verso il pavimento; la 6, grossa, è verso il tuo viso.')
] },

{ id: 'accordare', titolo: 'Accordare', passi: [
  sp('Che cosa vuol dire', [
    '<b>Accordare</b> vuol dire portare ogni corda alla sua nota giusta, girando la chiavetta.',
    'Più la corda è tesa, più il suono è acuto. Più è lenta, più il suono è grave.'], img('chitarra')),
  sc('Accordi una corda e la nota è troppo grave. Che cosa fai?', ['Tendo un po’ la corda', 'Allento un po’ la corda', 'Premo il tasto 1'],
    'Una corda più tesa dà un suono più acuto.'),
  sc('Senti due note. Com’è la seconda?', ['Più acuta della prima', 'Più grave della prima', 'Uguale alla prima'],
    'La seconda nota è un po’ più alta della prima.', { audio: son('G2*2 A2*2', 60) }),
  sp('Come si fa', [
    'Pizzica la corda e leggi l’indicazione. Gira la chiavetta <b>poco alla volta</b> e pizzica di nuovo.',
    'Se la nota va dalla parte sbagliata, gira nell’altro verso.',
    'Se è lontanissima, controlla di girare la chiavetta giusta: segui la corda con il dito.']),
  or('Accordare: metti in ordine i gesti', ['Pizzico la corda', 'Leggo l’indicazione', 'Giro poco la chiavetta', 'Pizzico di nuovo'],
    { perche: 'Se giri senza pizzicare, non sai dove stai andando.' }),
  { t: 'accorda' },
  sc('Hai accordato le sei corde. Perché fai un secondo giro?', ['Tendendo le ultime, le prime calano un po’', 'Il primo giro serve solo a scaldarsi', 'Le corde si accordano a due a due'],
    'Quando tendi una corda la chitarra cede un pochino, e le altre si allentano.'),
  pr('Il secondo giro', [
    'Suona le sei corde con il pollice e confrontale con l’esempio.',
    'Se una non ti convince, torna all’accordatore solo per quella.'],
    ['Le tue corde e l’esempio suonano uguali.'],
    ['Tendere molto oltre la nota giusta: la corda può rompersi.'], 60, { audio: son('E2 A2 D3 G3 B3 E4*2', 50) }),
  sc('Le corde nuove di nylon calano per giorni. Che cosa fai?', ['Riaccordo ogni volta prima di suonare', 'Le tendo molto, così poi scendono', 'Le lascio ferme per un mese'],
    'È normale: il nylon ci mette qualche giorno ad assestarsi.')
] },

{ id: 'tablatura', titolo: 'Leggere la tablatura', passi: [
  sp('Sei righe, sei corde', [
    'La <b>tablatura</b> è un disegno delle corde: sei righe, una per corda. In alto c’è la corda 1, in basso la 6.',
    'Il numero sulla riga dice <b>quale tasto premere</b>. Lo 0 è la corda a vuoto.',
    'Si legge da sinistra a destra, come un testo.'], tab([[1, 0, 1], [2, 0, 1], [3, 0, 1], [1, 0, 1]])),
  sc('Che cosa devi suonare?', ['La corda 6 a vuoto', 'La corda 1 a vuoto', 'La corda 6 al tasto 1'],
    'La riga più in basso è la corda 6, e lo 0 vuol dire a vuoto.', tabMuta([[6, 0, 4]])),
  sc('Che cosa chiede questa tablatura?', ['Corda 1, tasto 3', 'Corda 3, tasto 1', 'Corda 6, tasto 3'],
    'La riga dice la corda, il numero dice il tasto.', tabMuta([[1, 3, 4]])),
  ma('In tablatura leggi un 2 sulla riga della corda 3. Dove premi?', [[3, 2]], 'La riga è la corda 3, il numero è il tasto 2.'),
  sp('Ora l’app ti ascolta', [
    'L’app sente <b>una nota alla volta</b>. Va avanti quando sente quella giusta, e ti aspetta quanto vuoi.',
    'Prima di cambiare corda, posa la mano sulle corde per spegnere il suono. Se ne suonano due insieme, l’app si confonde.']),
  su('Scendi da una corda all’altra', mel('E2 A2 D3 G3 | B3 E4 E4 B3'), 50, 'Pizzica con il pollice, dalla corda 6 alla corda 1.'),
  sc('Come si legge una tablatura?', ['Da sinistra a destra', 'Dall’alto in basso', 'Da destra a sinistra'],
    'Da sinistra a destra, un numero dopo l’altro.'),
  su('A salti', mel('E2 D3 B3 A2 | G3 E4 D3 E2'), 50, 'Leggi la riga, trova la corda, suona. Senza fretta.'),
  sc('Quali note leggi?', ['La, Re, Sol', 'Mi, Si, Sol', 'Sol, Re, La'],
    'Sono le corde 5, 4 e 3 a vuoto: La, Re, Sol.', tabMuta([[5, 0, 1], [4, 0, 1], [3, 0, 2]]))
] },

{ id: 'battito', titolo: 'Il battito', passi: [
  sp('Il passo della musica', [
    'Il <b>battito</b> è il passo regolare della musica, quello che segui con il piede.',
    'Ogni nota dura un certo numero di battiti: uno, due, quattro.',
    'Il <b>metronomo</b> è il clic che ti dà il battito.'], { audio: son('E2 E2 E2*2 E2 E2 E2*2', 60, { clic: true }) }),
  sc('Senti gruppi di tre note. Qual è la più lunga?', ['La terza', 'La prima', 'La seconda'],
    'Due note da un battito, poi una da due.', { audio: son('A2 A2 A2*2 A2 A2 A2*2', 70) }),
  pr('Una nota per clic', [
    'Suona la corda 6 con il pollice, una nota per ogni clic. Conta a voce: uno, due, tre, quattro.',
    'Al nuovo “uno” passa alla corda 5, poi alla 4. Poi ricomincia dalla 6.'],
    ['La nota cade insieme al clic, tanto da coprirlo.'],
    ['Rincorrere il clic: ascoltane quattro prima di partire.'], 60, { metro: { bpm: 60, bar: 4 } }),
  or('I nomi delle corde, dalla 1 alla 6', ['Mi', 'Si', 'Sol', 'Re', 'La', 'Mi'],
    { perche: 'È l’elenco che conosci, letto al contrario.' }),
  sc('A che cosa serve il metronomo?', ['A dare un battito regolare', 'Ad accordare le corde', 'A suonare più forte'],
    'Il clic è sempre uguale: sei tu a seguirlo.'),
  ab('Ascolta e abbina la corda', [['Corda 6', { audio: son('E2*2', 60) }], ['Corda 4', { audio: son('D3*2', 60) }], ['Corda 1', { audio: son('E4*2', 60) }]]),
  su('Un battito, due battiti', mel('E2 E2 A2*2 | D3 D3 G3*2 | B3 B3 E4*2 | E4 B3 G3*2'), 60, 'Senti prima l’esempio: alcune note durano due battiti.'),
  ma('Tocca a vuoto il Si, il Sol e il Mi grave, in quest’ordine', [[2, 0], [3, 0], [6, 0]], 'Si è la corda 2, Sol la 3, il Mi grave la 6.'),
  sc('Una nota da due battiti, rispetto a una da uno, dura…', ['il doppio', 'la metà', 'uguale'],
    'Due battiti sono il doppio di uno.')
] }
] },

/* ───────────────────────── 3. LA MANO DESTRA ───────────────────────── */
{ id: 'mano-destra', titolo: 'La mano destra', desc: 'Le dita p, i, m, a, il tocco libero e i primi arpeggi', livello: 'base', lezioni: [

{ id: 'pima', titolo: 'Le dita p, i, m, a', passi: [
  sp('Quattro dita, quattro lettere', [
    'Le dita della mano destra hanno una lettera: <b>p</b> pollice, <b>i</b> indice, <b>m</b> medio, <b>a</b> anulare.',
    'Il mignolo non suona. Sta vicino all’anulare, rilassato.'], img('mano-destra')),
  ab('Mano destra: quale dito è?', [['p', 'pollice'], ['i', 'indice'], ['m', 'medio'], ['a', 'anulare']]),
  sp('Ogni dito ha le sue corde', [
    'Il pollice si occupa delle tre corde grosse: 6, 5 e 4.',
    'Le altre dita hanno una corda a testa: <b>i</b> la 3, <b>m</b> la 2, <b>a</b> la 1.'], img('arpeggio')),
  sc('Mano destra: quale dito suona di solito la corda 2?', ['m, il medio', 'i, l’indice', 'a, l’anulare', 'p, il pollice'],
    'Indice sulla 3, medio sulla 2, anulare sulla 1.'),
  pr('Appoggia le dita', [
    'Appoggia <b>p</b> sulla corda 6, <b>i</b> sulla 3, <b>m</b> sulla 2, <b>a</b> sulla 1. Non suonare ancora.',
    'Conta fino a cinque, poi rilassa la mano. Ripeti cinque volte.'],
    ['Il polso è quasi dritto e la mano è curva, come se tenesse una pallina.', 'Il pollice sta un po’ più avanti delle altre dita, verso la paletta: non si scontrano.'],
    ['Appoggiare il mignolo sulla cassa: blocca le altre dita.'], 60, img('mano-destra')),
  sc('Quale dito suona le corde 6, 5 e 4?', ['p, il pollice', 'i, l’indice', 'a, l’anulare'],
    'Le tre corde grosse sono il territorio del pollice.'),
  ma('Tocca a vuoto le corde di i, m e a, in quest’ordine', [[3, 0], [2, 0], [1, 0]], 'i suona la corda 3, m la 2, a la 1.'),
  sc('Mano destra: dove sta il pollice rispetto alle altre dita?', ['Più verso la paletta', 'Più verso il ponticello', 'Chiuso nel palmo'],
    'Così può muoversi senza scontrarsi con l’indice.'),
  sc('L’indice suona la corda 3 a vuoto. Che nota è?', ['Sol', 'Re', 'Si'],
    'La corda 3 a vuoto è un Sol.')
] },

{ id: 'tocco-libero', titolo: 'Il tocco libero', passi: [
  sp('Il dito finisce in aria', [
    'Nel <b>tocco libero</b> il dito pizzica la corda e finisce in aria, verso il palmo.',
    'Non tocca la corda accanto, che può continuare a suonare.'], img('tocco-libero')),
  pr('L’indice sulla corda 3', [
    'Appoggia l’indice sulla corda 3. Chiudi il dito verso il palmo e lascia suonare.',
    'Otto volte, lentamente. Dopo ogni nota rilassa il dito.'],
    ['La corda 4 resta ferma e muta.', 'Il dito si muove dalla nocca, non solo dalla punta.'],
    ['Agganciare la corda e tirarla in fuori: il suono è secco e metallico.'], 60, img('tocco-libero')),
  sc('Dopo un tocco libero, dove finisce il dito?', ['In aria, verso il palmo', 'Fermo sulla corda accanto', 'Fermo sulla cassa'],
    'Libero vuol dire proprio questo: il dito non si appoggia a niente.'),
  pr('Medio e anulare', [
    'Suona la corda 2 con <b>m</b>, otto volte. Poi la corda 1 con <b>a</b>, otto volte.',
    'L’anulare all’inizio è il più debole: non forzarlo.'],
    ['Le note hanno un volume simile, anche con l’anulare.'],
    ['Far saltare tutta la mano a ogni nota.'], 60),
  ab('Mano destra: quale dito, quale corda?', [['p', 'corde 6, 5 e 4'], ['i', 'corda 3'], ['m', 'corda 2'], ['a', 'corda 1']]),
  pr('Il pollice gira largo', [
    'Con <b>p</b> suona due volte la corda 6, due la 5, due la 4 e due di nuovo la 5. Una nota per clic.',
    'Il pollice spinge verso il pavimento, poi torna su con un piccolo cerchio.'],
    ['Il pollice si muove da solo: le altre dita restano ferme.'],
    ['Piegare la punta del pollice: resta quasi dritto.'], 60, { metro: { bpm: 60, bar: 4 } }),
  sc('Pizzichi e il suono è secco e metallico. Perché?', ['Tiri la corda in fuori', 'Chiudi il dito verso il palmo', 'Lasci risuonare la corda'],
    'Chiudi il dito verso il palmo invece di strappare la corda.'),
  su('Un dito per corda', dita('G3 G3 B3 B3 | E4 E4 B3*2 | E2 A2 D3 A2 | G3 B3 E4*2', ['i', 'i', 'm', 'm', 'a', 'a', 'm', 'p', 'p', 'p', 'p', 'i', 'm', 'a']), 55,
    'Le lettere sotto i numeri sono le dita. L’app sente la nota, ma non sa quale dito usi: quello controllalo tu.')
] },

{ id: 'primo-arpeggio', titolo: 'Il primo arpeggio', passi: [
  sp('Una nota dopo l’altra', [
    'Se suoni più corde una dopo l’altra e le lasci risuonare insieme, fai un <b>arpeggio</b>.',
    'Il primo si fa così: <b>p</b> corda 6, <b>i</b> corda 3, <b>m</b> corda 2, <b>a</b> corda 1.'], { ...img('arpeggio'), audio: sonArpVuoto('E2 G3 B3 E4 | E2 G3 B3 E4', 70, 4) }),
  or('L’arpeggio più semplice: parti dal pollice e sali', ['p', 'i', 'm', 'a'],
    { perche: 'Dal pollice all’anulare: dalla corda grossa verso la più sottile.' }),
  pr('Prima appoggia, poi suona', [
    'Appoggia tutte e quattro le dita sulle loro corde.',
    'Suona <b>p</b>, poi <b>i</b>, poi <b>m</b>, poi <b>a</b>, senza fretta. Riappoggia le dita e ricomincia.'],
    ['Quando suona un dito, gli altri restano fermi al loro posto.'],
    ['Guardare sempre la mano: dai un’occhiata, poi torna dritto.'], 60, img('arpeggio')),
  sc('In questo arpeggio, dopo la prima nota grave, come vanno le altre?', ['Salgono verso l’acuto', 'Scendono verso il grave', 'Restano sulla stessa nota'],
    'Sol, Si, Mi: dalla corda 3 alla corda 1 il suono sale.', { audio: sonArpVuoto('E2 G3 B3 E4 | E2 G3 B3 E4', 60, 4) }),
  sc('Quali dita della destra usi per questa tablatura?', ['p i m a', 'a m i p', 'p m i a'],
    'Corda 6 con p, corda 3 con i, corda 2 con m, corda 1 con a.', tabMuta([[6, 0, 1], [3, 0, 1], [2, 0, 1], [1, 0, 1]])),
  pr('A tempo', [
    'Una nota per ogni clic: <b>p i m a</b>, e da capo.',
    'Qui l’app non ti ascolta: più corde che risuonano insieme la confondono. Fidati dell’orecchio.'],
    ['Le quattro note cadono sui clic e hanno un volume simile.'],
    ['Accelerare fra un clic e l’altro.', 'Spegnere le corde già suonate: lasciale vibrare.'], 90, { metro: { bpm: 50, bar: 4 } }),
  sc('In un arpeggio, che cosa fai con le corde già suonate?', ['Le lascio risuonare', 'Le spengo subito', 'Le suono di nuovo'],
    'Il bello dell’arpeggio è che le note si mescolano.'),
  pr('Un po’ più veloce', [
    'Lo stesso arpeggio, con un battito più svelto.',
    'Se ti inceppi due volte di fila, fermati e rifai due giri lenti senza clic.'],
    ['Fai quattro giri di fila senza fermarti.'],
    ['Irrigidire la mano per andare veloce: scuotila e riparti.'], 60, { metro: { bpm: 60, bar: 4 } })
] },

{ id: 'arpeggi-diversi', titolo: 'Cambiare l’arpeggio', passi: [
  sp('Il basso che cammina', [
    'Le note gravi suonate dal pollice si chiamano <b>bassi</b>.',
    'Il pollice può cambiare corda mentre <b>i m a</b> fanno sempre lo stesso.'], { audio: sonArpVuoto('E2 G3 B3 E4 | A2 G3 B3 E4 | D3 G3 B3 E4 | A2 G3 B3 E4', 80, 4) }),
  pr('Bassi sulle corde 6, 5 e 4', [
    'Suona <b>p i m a</b> con il basso sulla corda 6. Poi sulla 5, sulla 4, di nuovo sulla 5.',
    'Indice, medio e anulare non cambiano mai corda.'],
    ['Il pollice trova la corda giusta senza che tu guardi.'],
    ['Spostare tutta la mano insieme al pollice.'], 90, { metro: { bpm: 50, bar: 4 } }),
  sc('Sulla chitarra, quale dito suona i bassi?', ['p, il pollice', 'a, l’anulare', 'm, il medio'],
    'I bassi stanno sulle corde grosse, che sono del pollice.'),
  sp('Andata e ritorno', [
    'Ora, dopo <b>a</b>, torna indietro: <b>p i m a m i</b>.',
    'Sono sei note, poi si ricomincia dal basso.'], { audio: sonArpVuoto('E2 G3 B3 E4 B3 G3 | E2 G3 B3 E4 B3 G3', 90, 6) }),
  or('L’arpeggio che va dal pollice all’anulare e torna indietro', ['p', 'i', 'm', 'a', 'm', 'i'],
    { perche: 'Sali fino all’anulare, poi torni passando dal medio e dall’indice.' }),
  pr('Sei note', [
    'Suona <b>p i m a m i</b>, una nota per clic. Il pollice resta sulla corda 6.',
    'I clic sono a gruppi di tre: il pollice cade su un “uno” sì e uno no.'],
    ['Non c’è un buco quando ricominci dal pollice.'],
    ['Suonare due volte l’anulare in cima.'], 90, { metro: { bpm: 60, bar: 3 } }),
  sc('Quale ordine delle dita senti?', ['p a m i', 'p i m a', 'p i m a m i'],
    'Dopo il basso arriva subito la nota più acuta, poi si scende.', { audio: sonArpVuoto('E2 E4 B3 G3 | E2 E4 B3 G3', 60, 4) }),
  ma('Basso sulla corda 5, poi i, m, a: tocca le corde a vuoto', [[5, 0], [3, 0], [2, 0], [1, 0]], 'Il basso è la corda 5; i, m, a restano sulle corde 3, 2, 1.'),
  pr('Il tuo arpeggio', [
    'Scegli l’ordine che ti piace: <b>p i m a</b>, <b>p a m i</b> oppure <b>p i m a m i</b>.',
    'Ripetilo cambiando corda al basso quando vuoi: 6, 5 o 4.'],
    ['Chi ascolta sente un giro regolare, senza inciampi.'],
    ['Cambiare ordine senza accorgertene: di’ le lettere a voce mentre suoni.'], 60)
] }
] },

/* ───────────────────────── 4. IL TOCCO APPOGGIATO ───────────────────────── */
{ id: 'appoggiato', titolo: 'Il tocco appoggiato', desc: 'Un suono pieno per le melodie, alternando indice e medio', livello: 'base', lezioni: [

{ id: 'tocco-appoggiato', titolo: 'Il dito si appoggia', passi: [
  sp('Il tocco appoggiato', [
    'Nel <b>tocco appoggiato</b> il dito attraversa la corda e <b>si ferma su quella accanto</b>, più grossa.',
    'Dà un suono pieno. È adatto alla <b>melodia</b>, cioè alle note che ti verrebbe da cantare.'], img('tocco-appoggiato')),
  pr('Indice e medio sulla corda 1', [
    'Appoggia il pollice sulla corda 6 e lascialo lì: tiene ferma la mano.',
    'Suona la corda 1 con <b>i</b>: il dito finisce sulla corda 2 e si riposa. Otto volte, poi otto con <b>m</b>.'],
    ['Dopo ogni nota il dito è fermo sulla corda 2, rilassato.', 'Il suono è più rotondo del tocco libero.'],
    ['Spingere fino a piegare la punta del dito all’indietro: può cedere appena, senza forzare.'], 90, img('tocco-appoggiato')),
  sc('Suoni la corda 1 con tocco appoggiato. Dove si ferma il dito?', ['Sulla corda 2', 'In aria', 'Sulla corda 3'],
    'Si ferma sulla corda subito accanto, quella più grossa.'),
  ma('Suoni la corda 2 con tocco appoggiato. Tocca, a vuoto, la corda dove si ferma il dito', [[3, 0]], 'Dalla corda 2 il dito arriva sulla corda 3.'),
  pr('Corde 2 e 3', [
    'Suona la corda 2 con <b>i</b>, quattro volte, poi con <b>m</b>. Il dito si ferma sulla corda 3.',
    'Fai lo stesso con la corda 3. Il dito si ferma sulla corda 4.'],
    ['Il suono resta pieno anche cambiando corda.'],
    ['Tenere la mano ferma e allungare le dita: sposta un po’ tutto il braccio.'], 60),
  sc('Per che cosa è più adatto il tocco appoggiato?', ['Per suonare una melodia', 'Per far risuonare un arpeggio', 'Per accordare la chitarra'],
    'Il suono è pieno, ma la corda accanto si spegne: in un arpeggio non va bene.'),
  ab('Abbina i tre modi di suonare', [['Tocco libero', 'il dito finisce in aria'], ['Tocco appoggiato', 'il dito si ferma sulla corda accanto'], ['Arpeggio', 'le corde risuonano insieme']]),
  pr('Senti la differenza', [
    'Suona la corda 1 quattro volte con tocco libero, poi quattro con tocco appoggiato.',
    'Ripeti a occhi chiusi e ascolta.'],
    ['Riconosci i due suoni senza guardare.'],
    ['Suonare più forte l’appoggiato: il volume può essere uguale, cambia il colore.'], 60)
] },

{ id: 'alternanza', titolo: 'Alternare i e m', passi: [
  sp('Due gambe che camminano', [
    'In una melodia alterni sempre <b>i</b> e <b>m</b>, come due gambe che camminano.',
    'Mai due volte di fila lo stesso dito: così vai lontano senza stancarti.']),
  or('Suoni una melodia: fai camminare le dita, partendo da i', ['i', 'm', 'i', 'm'],
    { perche: 'Indice, medio, indice, medio: mai due uguali di fila.' }),
  pr('Sulla corda 1', [
    'Una nota per clic sulla corda 1, con tocco appoggiato: <b>i m i m</b>.',
    'Quando un dito suona, l’altro torna in aria, pronto.'],
    ['A occhi chiusi non distingui quale dito sta suonando.'],
    ['Lasciare ferme sulla corda 2 tutte e due le dita: quando un dito arriva, l’altro si stacca.'], 60, { metro: { bpm: 60, bar: 4 } }),
  sc('In una melodia hai appena suonato con m. Chi suona la nota dopo?', ['i, l’indice', 'm, il medio', 'p, il pollice'],
    'Indice e medio si danno il cambio a ogni nota.'),
  su('Quattro per corda', mel('E4 E4 E4 E4 | B3 B3 B3 B3 | G3 G3 G3 G3 | B3 B3 E4*2', 'im'), 60, 'Alterna i e m senza mai ripetere un dito. L’app aspetta te.'),
  sc('Alterni i e m, partendo da i. Quale dito suona l’ultima nota?', ['m, il medio', 'i, l’indice', 'a, l’anulare'],
    'Contale: i, m, i, m.', tabMuta([[1, 0, 1], [1, 0, 1], [2, 0, 1], [2, 0, 1]])),
  pr('Due note per clic', [
    'Resta sulla corda 1. Ora suona due note per ogni clic: <b>i</b> sul clic, <b>m</b> nel mezzo.',
    'Conta così: “uno-e, due-e, tre-e, quattro-e”.'],
    ['La seconda nota cade a metà strada fra due clic.'],
    ['Correre verso il clic dopo: rallenta e senti lo spazio in mezzo.'], 60, { metro: { bpm: 50, bar: 4 } }),
  sc('In una melodia, perché alterni i e m?', ['Un dito riposa mentre l’altro suona', 'Così suonano due corde insieme', 'Così la mano sinistra riposa'],
    'È come camminare: con una gamba sola ti stancheresti subito.')
] },

{ id: 'alternanza-corde', titolo: 'Alternare cambiando corda', passi: [
  sp('Il punto difficile', [
    'Quando passi a un’altra corda viene voglia di ripetere lo stesso dito. Capita a tutti.',
    'Continua ad alternare e sposta un po’ <b>tutto il braccio</b>: le dita restano nella stessa forma.']),
  su('Due e due', mel('E4 E4 B3 B3 | G3 G3 B3 B3 | E4 E4 B3 B3 | G3 G3 G3*2', 'im'), 60, 'Di’ a voce “i, m, i, m” mentre suoni.'),
  sc('Cambi corda e l’ultima nota era con i. Con quale dito continui?', ['Con m', 'Ancora con i', 'Con quello più vicino'],
    'La regola non cambia quando cambi corda.'),
  su('Tre e una', mel('E4 E4 E4 B3 | E4 E4 E4 B3 | B3 B3 B3 G3 | B3 B3 E4*2', 'im'), 60, 'La nota da sola è quella dove ci si confonde: vai lentamente.'),
  sp('Quando la nota è lunga', [
    'Se una nota dura due battiti, contala: “uno, due”.',
    'Il dito resta appoggiato e aspetta. Poi tocca all’altro.'], { audio: son('E4 E4 B3*2 | E4 E4 B3*2', 70) }),
  sc('Senti tre note. Quanto dura l’ultima rispetto alle altre due?', ['Il doppio', 'La metà', 'Uguale'],
    'Due note da un battito e una da due.', { audio: son('G3 G3 B3*2', 70) }),
  su('Corte e lunghe', mel('E4 E4 B3*2 | E4 E4 G3*2 | B3 E4 B3 G3 | B3*2 E4*2', 'im'), 60, 'Senti l’esempio, poi suona contando a voce le note lunghe.'),
  ma('Tocca a vuoto, in ordine: Mi acuto, Si, Sol, Si', [[1, 0], [2, 0], [3, 0], [2, 0]], 'Mi acuto è la corda 1, Si la 2, Sol la 3.'),
  pr('A occhi chiusi', [
    'Una nota per clic: quattro sulla corda 1, quattro sulla 2, quattro sulla 3, quattro sulla 2.',
    'Chiudi gli occhi quando ti senti al sicuro.'],
    ['Trovi le corde senza guardare e alterni sempre.'],
    ['Guardare la mano destra a ogni cambio.'], 60, { metro: { bpm: 60, bar: 4 } })
] }
] },

/* ───────────────────────── 5. PRIME NOTE E MELODIE ───────────────────────── */
{ id: 'prime-note', titolo: 'Prime note e melodie', desc: 'La mano sinistra preme i tasti e arrivano i primi brani', livello: 'base', lezioni: [

{ id: 'mano-sinistra', titolo: 'La mano sinistra', passi: [
  sp('Le dita hanno un numero', [
    'A sinistra le dita si contano: <b>1</b> indice, <b>2</b> medio, <b>3</b> anulare, <b>4</b> mignolo.',
    'Il pollice sta dietro il manico, circa di fronte al dito 2. Si appoggia, non stringe.'], img('mano-sinistra')),
  ab('Chitarra, mano sinistra: che numero ha ogni dito?', [['Indice', '1'], ['Medio', '2'], ['Anulare', '3'], ['Mignolo', '4']]),
  sp('Dove premere', [
    'Premi con la punta del dito, <b>vicino alla traversina</b> dal lato della cassa.',
    'Lì basta poca forza. Più ti allontani, più la corda ronza.'], punti([[1, 1, 1]])),
  pr('Il primo tasto', [
    'Dito 1 sulla corda 1, tasto 1. Premi, suona con la destra, ascolta.',
    'Rilascia la pressione senza staccare il dito. Ripeti otto volte, ogni volta premendo un po’ meno.'],
    ['La nota è pulita e la pressione è poca.'],
    ['Premere lontano dalla traversina: la corda ronza.', 'Stringere forte con il pollice.'], 60, img('mano-sinistra')),
  sc('Dentro il tasto, dove appoggi il dito sinistro?', ['Vicino alla traversina, lato cassa', 'Vicino alla traversina, lato paletta', 'Proprio sopra la traversina'],
    'Vicino alla traversina dal lato della cassa serve meno forza.'),
  sc('Premi una corda e la nota ronza. Che cosa provi per prima cosa?', ['Avvicino il dito alla traversina', 'Stringo il manico con forza', 'Pizzico più forte'],
    'Quasi sempre il dito è troppo indietro, non troppo debole.'),
  pr('Un dito per tasto', [
    'Sulla corda 1: dito 1 al tasto 1, dito 2 al tasto 2, dito 3 al tasto 3, dito 4 al tasto 4.',
    'Suona una nota per dito, poi torna indietro. Mentre sali, le dita già posate restano giù.'],
    ['Ogni dito cade nel suo tasto e la nota è pulita.'],
    ['Raddrizzare il mignolo: resta curvo come gli altri.'], 90, punti([[1, 1, 1], [1, 2, 2], [1, 3, 3], [1, 4, 4]])),
  ma('Un dito per tasto: tocca il punto del dito 3 sulla corda 1', [[1, 3]], 'Il dito 3 sta al tasto 3.'),
  sc('Che cosa fa il pollice della mano sinistra?', ['Si appoggia dietro il manico', 'Preme la corda 6', 'Tiene su la paletta'],
    'Sta dietro, di fronte al dito 2, e aiuta senza stringere.')
] },

{ id: 'mi-fa-sol', titolo: 'Mi, Fa, Sol sulla corda 1', passi: [
  sp('Tre note su una corda', [
    'Corda 1 a vuoto: <b>Mi</b>. Tasto 1, con il dito 1: <b>Fa</b>. Tasto 3, con il dito 3: <b>Sol</b>.',
    'Nel disegno, il numero nel cerchio è il dito.'], { ...punti([[1, 0, 0], [1, 1, 1], [1, 3, 3]]), audio: son('E4 F4 G4*2', 70) }),
  ma('Tocca il Fa sulla corda 1', [[1, 1]], 'Il Fa è al tasto 1 della corda 1.'),
  ma('Tocca il Sol sulla corda 1', [[1, 3]], 'Il Sol è al tasto 3 della corda 1.'),
  su('Sali e scendi', mel('E4 F4 G4 F4 | E4 F4 G4*2 | G4 F4 E4 F4 | E4*4', 'im'), 60, 'Tocco appoggiato, alternando i e m.'),
  ab('Dove si trova ogni nota?', [['Mi', 'corda 1 a vuoto'], ['Fa', 'corda 1, tasto 1'], ['Sol', 'corda 1, tasto 3']]),
  sc('Quali note leggi?', ['Sol, Fa, Mi', 'Mi, Fa, Sol', 'Fa, Sol, Mi'],
    'Tasto 3 è Sol, tasto 1 è Fa, corda a vuoto è Mi.', tabMuta([[1, 3, 1], [1, 1, 1], [1, 0, 2]])),
  pr('Dita vicine', [
    'Suona Mi, Fa, Sol, Fa, Mi e guarda la mano sinistra.',
    'Quando alzi un dito, fermalo a un centimetro dalla corda.'],
    ['Le dita restano curve, sopra la corda 1.'],
    ['Far volare via il dito 3 dopo ogni Sol.'], 60),
  sc('Con quale dito premi il Sol sulla corda 1?', ['Dito 3', 'Dito 1', 'Dito 2'],
    'Un dito per tasto: il tasto 3 è del dito 3.'),
  su('Tre note in fila', mel('E4 E4 F4 F4 | G4 G4 F4*2 | G4 F4 E4 F4 | G4 F4 E4*2', 'im'), 66, 'Senti l’esempio, poi suona riga per riga.', 'Esercizio originale')
] },

{ id: 'si-do-re', titolo: 'Si, Do, Re sulla corda 2', passi: [
  sp('Stessi tasti, altra corda', [
    'Corda 2 a vuoto: <b>Si</b>. Tasto 1, dito 1: <b>Do</b>. Tasto 3, dito 3: <b>Re</b>.',
    'I tasti sono gli stessi della corda 1: a vuoto, 1 e 3.'], { ...punti([[2, 0, 0], [2, 1, 1], [2, 3, 3]]), audio: son('B3 C4 D4*2', 70) }),
  ma('Tocca Si, Do, Re sulla corda 2, in ordine', [[2, 0], [2, 1], [2, 3]], 'A vuoto, tasto 1, tasto 3.'),
  su('Sulla corda 2', mel('B3 C4 D4 C4 | B3 C4 D4*2 | D4 C4 B3 C4 | B3*4', 'im'), 60, 'Tieni le dita ad arco: non devono toccare la corda 1.'),
  sc('Quale nota è al tasto 1 della corda 2?', ['Do', 'Fa', 'Re'],
    'Il tasto 1 è Fa sulla corda 1 e Do sulla corda 2.'),
  or('Sulla chitarra, dalla più grave alla più acuta', ['Si', 'Do', 'Re', 'Mi', 'Fa', 'Sol'],
    { perche: 'Prima le tre note della corda 2, poi le tre della corda 1.', audio: son('B3 C4 D4 E4 F4 G4', 90) }),
  su('Sei note di fila', mel('B3 C4 D4 E4 | F4 G4 F4 E4 | D4 C4 B3 C4 | D4*2 C4*2', 'im'), 60, 'Dal Re al Mi si cambia corda: continua ad alternare i e m.'),
  sc('Quali note leggi in questa tablatura?', ['Do, Re, Mi', 'Fa, Sol, Mi', 'Do, Re, Si'],
    'Le prime due sono sulla corda 2; la terza è la corda 1 a vuoto, il Mi.', tabMuta([[2, 1, 1], [2, 3, 1], [1, 0, 2]])),
  su('Au clair de la lune', mel(LUNA, 'im'), 72, 'Tre note soltanto: Do, Re, Mi. È la tua prima melodia.', 'Melodia popolare francese'),
  ma('Tocca Do, Mi, Re: Do e Re sulla corda 2, Mi sulla corda 1', [[2, 1], [1, 0], [2, 3]], 'Do è al tasto 1, Re al tasto 3, il Mi è la corda 1 a vuoto.')
] },

{ id: 'inno-gioia', titolo: 'Inno alla gioia', passi: [
  sp('Un tema famoso', [
    'È il tema del finale della Nona sinfonia di Beethoven, del 1824.',
    'Usa cinque note che conosci già: Do, Re, Mi, Fa, Sol.'], { audio: son(GIOIA1, 96) }),
  sc('Con quale nota comincia questa melodia?', ['Mi', 'Do', 'Sol'],
    'Lo 0 sulla riga più in alto è la corda 1 a vuoto: Mi.', tabMuta(mel('E4 E4 F4 G4 | G4 F4 E4 D4'))),
  su('La prima frase', mel(GIOIA1, 'im'), 66, 'Vai piano. Se sbagli, riprendi da lì, non dall’inizio.', BEET),
  sp('Una lunga e una corta', [
    'Alla fine della frase c’è un ritmo particolare. Una nota dura <b>un battito e mezzo</b>, quella dopo solo <b>mezzo</b>.',
    'Senti: lunga, corta, poi una più lunga per riposare.'], { audio: son('E4*1.5 D4*.5 D4*2 | E4*1.5 D4*.5 D4*2', 70) }),
  sc('Quale ritmo senti?', ['Lunga, corta, lunga', 'Tre note uguali', 'Corta, corta, lunga'],
    'Un battito e mezzo, mezzo battito, due battiti.', { audio: son('D4*1.5 C4*.5 C4*2', 70) }),
  su('La seconda frase', mel(GIOIA2, 'im'), 66, 'È quasi uguale alla prima: cambiano solo le ultime tre note.', BEET),
  sc('Questa è la seconda frase dell’Inno alla gioia. Su quale nota finisce?', ['Do', 'Re', 'Sol'],
    'La prima frase si ferma sul Re, la seconda si riposa sul Do.', { audio: son(GIOIA2, 110) }),
  pr('Il punto difficile', [
    'Suona solo la fine della prima frase: Mi lungo, Re corto, Re lungo. Cinque volte.',
    'Poi solo la fine della seconda: Re lungo, Do corto, Do lungo.'],
    ['La nota corta arriva appena prima di quella lunga.'],
    ['Ricominciare tutto da capo a ogni errore.'], 60, { audio: son('E4*1.5 D4*.5 D4*2 | D4*1.5 C4*.5 C4*2', 66) }),
  su('Le due frasi insieme', mel(GIOIA1 + '|' + GIOIA2, 'im'), 72, 'Alla fine della prima frase respira, poi riparti.', BEET)
] },

{ id: 'sol-la', titolo: 'Sol e La, due melodie', passi: [
  sp('La corda 3', [
    'Corda 3 a vuoto: <b>Sol</b>. Tasto 2, con il dito 2: <b>La</b>.',
    'Questo Sol si chiama come quello sulla corda 1, ma è più grave.',
    'La distanza fra una nota e la successiva con lo stesso nome si chiama <b>ottava</b>.'], { ...punti([[3, 0, 0], [3, 2, 2]]), audio: son('G3 A3 G3*2 G4*2', 70) }),
  ma('Tocca il La sulla corda 3', [[3, 2]], 'Il La è al tasto 2 della corda 3.'),
  ma('Tocca il Sol sulla corda 3, poi quello sulla corda 1', [[3, 0], [1, 3]], 'Corda 3 a vuoto e corda 1 al tasto 3: sono a un’ottava di distanza.'),
  su('Dal Sol al Re', mel('G3 A3 B3 C4 | D4 C4 B3 A3 | G3 B3 A3 C4 | B3 A3 G3*2', 'im'), 60, 'Il dito 2 serve solo per il La.', 'Esercizio originale'),
  su('Fra Martino, prima parte', mel(MARTINO1, 'im'), 72, 'Ogni pezzetto si ripete due volte.', MART),
  sc('Leggi la tablatura: quali note sono?', ['Sol, La, Si', 'Sol, Si, La', 'La, Si, Do'],
    'Corda 3 a vuoto, corda 3 al tasto 2, corda 2 a vuoto.', tabMuta([[3, 0, 1], [3, 2, 1], [2, 0, 2]])),
  su('Fra Martino, seconda parte', mel(MARTINO2, 'im'), 60, 'Le prime quattro note durano mezzo battito. Nel finale il pollice suona la corda 4 a vuoto.', MART),
  sc('Quale di queste posizioni è un La?', ['Corda 3, tasto 2', 'Corda 3 a vuoto', 'Corda 2, tasto 1'],
    'La corda 3 a vuoto è Sol e la corda 2 al tasto 1 è Do.'),
  su('Ah! vous dirai-je, maman', mel(MAMAN1, 'im'), 72, 'In Italia la conosci come “Brilla brilla la stellina”.', MAMA)
] }
] },

/* ───────────────────────── 6. I PRIMI ACCORDI ───────────────────────── */
{ id: 'primi-accordi', titolo: 'I primi accordi', desc: 'Cinque accordi, la pennata e i primi cambi', livello: 'base', lezioni: [

{ id: 'mi-minore', titolo: 'Mi minore', passi: [
  sp('Che cos’è un accordo', [
    'Un <b>accordo</b> sono tre o più note suonate insieme. Con pochi accordi si accompagnano moltissime canzoni.',
    'Il primo è <b>Mi minore</b>: due dita, e suonano tutte e sei le corde.'], { audio: sonAcc(60, ['Em', 4]) }),
  sp('Leggere il diagramma', [
    'Il <b>diagramma</b> è il manico visto in piedi: corda 6 a sinistra, corda 1 a destra, capotasto in alto.',
    'Il numero nel cerchio pieno è il dito della sinistra.',
    'Il cerchio vuoto è una corda a vuoto. La <b>X</b>, quando c’è, è una corda da non suonare.'], diag('Em')),
  ac('Em', ['Dito 2: corda 5, tasto 2.', 'Dito 3: corda 4, tasto 2.', 'Le dita stanno ad arco: non toccano le corde vicine.'],
    ['Le sei corde suonano tutte, una per una, senza ronzii.'],
    ['Il dito 3 si sdraia e spegne la corda 3: rialzalo sulla punta.', 'Premere lontano dalla traversina: avvicina le dita.']),
  ma('Tocca Mi minore: dito 2 sulla corda 5, dito 3 sulla corda 4', [[5, 2], [4, 2]], 'Tutti e due stanno al tasto 2.'),
  sp('La pennata', [
    'Passa il pollice destro sulle corde, dalla 6 alla 1, in un solo gesto. È una <b>pennata</b> in giù.',
    'Il polso è morbido e il pollice sfiora: non affonda fra le corde.'], { ...img('pennata'), audio: sonAcc(60, ['Em', 2], ['Em', 2]) }),
  pr('Una pennata ogni quattro clic', [
    'Tieni Mi minore. Fai una pennata sull’“uno” e lasciala suonare fino al quattro.',
    'Quando è sicura, fanne una ogni due clic.'],
    ['Senti un suono solo, largo, non sei note staccate.'],
    ['Muovere solo la punta del pollice: è l’avambraccio che scende.'], 60, { metro: { bpm: 60, bar: 4 }, ...img('pennata') }),
  sc('Quante corde suoni in Mi minore?', ['Tutte e sei', 'Cinque', 'Quattro'],
    'Nel diagramma non c’è nessuna X, quindi suonano tutte.', diag('Em')),
  sc('In un diagramma d’accordo, che cosa vuol dire X?', ['Quella corda non si suona', 'Quella corda è a vuoto', 'Lì va il dito 4'],
    'La X è una corda da saltare; il cerchio vuoto è una corda a vuoto.'),
  pr('Togli e rimetti', [
    'Metti Mi minore e fai una pennata. Poi stacca la mano, scuotila e rimetti l’accordo.',
    'Dieci volte. Le due dita devono arrivare <b>insieme</b>.'],
    ['Trovi la forma senza guardare il diagramma.'],
    ['Posare un dito, poi cercare l’altro: guarda la forma intera prima di scendere.'], 60, diag('Em'))
] },

{ id: 'la-minore', titolo: 'La minore e il primo cambio', passi: [
  sp('Cinque corde', [
    '<b>La minore</b> usa tre dita e cinque corde: la 6 non si suona.',
    'La pennata parte dalla corda 5. È un La a vuoto, la nota che dà il nome all’accordo.'], { ...diag('Am'), audio: sonAcc(60, ['Am', 4]) }),
  ac('Am', ['Dito 1: corda 2, tasto 1.', 'Dito 2: corda 4, tasto 2.', 'Dito 3: corda 3, tasto 2.'],
    ['Dalla corda 5 alla 1 suona tutto, senza ronzii.'],
    ['Il dito 1 tocca la corda 1 e la spegne: tienilo ad arco.', 'Far partire la pennata dalla corda 6.']),
  sc('Da quale corda parte la pennata di La minore?', ['Dalla 5', 'Dalla 6', 'Dalla 4'],
    'La corda 6 ha la X; la prima che suona è la 5.'),
  ma('Tocca La minore: dito 1, dito 2, dito 3', [[2, 1], [4, 2], [3, 2]], 'Dito 1 sulla corda 2 al tasto 1; dita 2 e 3 al tasto 2, sulle corde 4 e 3.'),
  sp('Da Mi minore a La minore', [
    'Qui nessun dito resta fermo, ma il movimento è semplice.',
    'Le dita 2 e 3 si spostano <b>insieme</b> di una corda, verso le più sottili. Poi arriva il dito 1.',
    'In breve si scrivono <b>Mim</b> e <b>Lam</b>: la “m” sta per minore.']),
  pr('Il cambio in silenzio', [
    'Metti Mi minore. Senza suonare, passa a La minore e torna indietro. Dieci volte.',
    'Muoviti lentamente e fermati un attimo su ogni forma.'],
    ['Le dita 2 e 3 viaggiano insieme, come se fossero incollate.'],
    ['Allontanare molto le dita dalle corde: più voli, più arrivi tardi.'], 60),
  ca(['Em', 'Am'], 50, 4, 6, 'Una pennata sull’“uno”, poi usa gli altri battiti per preparare il cambio.',
    ['Il nuovo accordo arriva sull’“uno”, anche se non è perfetto.'],
    ['Fermare il tempo per sistemare le dita: meglio una pennata sporca che un buco.']),
  sc('Da Mi minore a La minore, quali dita si spostano insieme?', ['La 2 e la 3', 'La 1 e la 4', 'La 1 e la 2'],
    'Restano al tasto 2 e vanno tutte e due di una corda verso le sottili.'),
  sc('Senti due accordi. Sono uguali?', ['No, sono diversi', 'Sì, è lo stesso due volte'],
    'Il primo è Mi minore, il secondo è La minore.', { audio: sonAcc(60, ['Em', 2], ['Am', 2]) })
] },

{ id: 'mi-maggiore', titolo: 'Mi maggiore', passi: [
  sp('Un dito in più', [
    'Prendi Mi minore e aggiungi il dito 1 sulla corda 3, al tasto 1. È <b>Mi maggiore</b>.',
    'Cambia una nota sola. A molti l’accordo <b>maggiore</b> sembra più luminoso, quello <b>minore</b> più scuro.'], { ...diag('E'), audio: sonAcc(60, ['Em', 3], ['E', 3]) }),
  ac('E', ['Dito 1: corda 3, tasto 1.', 'Dito 2: corda 5, tasto 2.', 'Dito 3: corda 4, tasto 2.'],
    ['Suonano tutte e sei le corde.'],
    ['Il dito 1 tocca la corda 2 e la spegne.']),
  ma('Tocca la nota che trasforma Mi minore in Mi maggiore', [[3, 1]], 'È il dito 1, sulla corda 3 al tasto 1.'),
  sc('Senti due accordi di Mi. Com’è il secondo?', ['Maggiore', 'Minore'],
    'Il primo è Mi minore; nel secondo una nota sale appena, ed è maggiore.', { audio: sonAcc(60, ['Em', 3], ['E', 3]) }),
  ca(['Em', 'E'], 50, 4, 5, 'Le dita 2 e 3 restano giù. Si muove solo il dito 1.',
    ['Le dita 2 e 3 non si staccano mai.'],
    ['Alzare tutta la mano quando basta un dito.']),
  sp('La stessa forma, spostata', [
    'La minore e Mi maggiore hanno la <b>stessa forma</b>.',
    'Da La minore, sposta tutte e tre le dita di una corda verso le più grosse. Sei su Mi maggiore.'], { audio: sonAcc(60, ['Am', 3], ['E', 3]) }),
  ca(['Am', 'E'], 50, 4, 6, 'Sposta la mano come un blocco solo, senza cambiare la forma.',
    ['Le tre dita arrivano nello stesso momento.'],
    ['Dimenticare la destra: La minore parte dalla corda 5, Mi maggiore dalla 6.']),
  sc('Da La minore a Mi maggiore, che cosa fanno le dita?', ['Si spostano insieme di una corda', 'Restano ferme', 'Si spostano di un tasto'],
    'Forma e tasti sono gli stessi: cambiano solo le corde.'),
  sc('Senti due accordi di Mi. Com’è l’ultimo?', ['Minore', 'Maggiore'],
    'Questa volta il primo è maggiore e il secondo è minore.', { audio: sonAcc(60, ['E', 3], ['Em', 3]) })
] },

{ id: 'la-maggiore', titolo: 'La maggiore', passi: [
  sp('Tre dita nello stesso tasto', [
    'In <b>La maggiore</b> le dita 1, 2 e 3 stanno in fila al tasto 2, sulle corde 4, 3 e 2.',
    'Lo spazio è poco. Il dito 1 resterà un po’ lontano dalla traversina: è normale.'], { ...diag('A'), audio: sonAcc(60, ['A', 4]) }),
  ac('A', ['Dito 1: corda 4, tasto 2.', 'Dito 2: corda 3, tasto 2.', 'Dito 3: corda 2, tasto 2.', 'Stringi le dita una accanto all’altra. Il polso resta comodo.'],
    ['La corda 1 a vuoto suona chiara: è la prima che si spegne per sbaglio.'],
    ['Il dito 3 si sdraia sulla corda 1.', 'Suonare anche la corda 6: qui non serve.']),
  ma('Tocca La maggiore: dito 1, dito 2, dito 3', [[4, 2], [3, 2], [2, 2]], 'Tutte al tasto 2, sulle corde 4, 3 e 2.'),
  sc('Senti due accordi di La. Com’è il secondo?', ['Maggiore', 'Minore'],
    'Il primo è La minore, il secondo è La maggiore.', { audio: sonAcc(60, ['Am', 3], ['A', 3]) }),
  pr('La minore, La maggiore', [
    'Una pennata su La minore, una su La maggiore. Cambiano posto tutte e tre le dita.',
    'Fallo lentamente, guardando la forma prima di posarla.'],
    ['Tutte e due le volte la pennata parte dalla corda 5.'],
    ['Correre: qui conta la precisione.'], 60, diag('A')),
  ca(['A', 'E'], 50, 4, 6, 'Nessun dito resta fermo: solleva le tre dita insieme e posale insieme.',
    ['Pensi alla forma intera, non a un dito alla volta.'],
    ['Guardare solo la sinistra e sbagliare la corda da cui parte la pennata.']),
  sc('Quale corda non suoni in La maggiore?', ['La 6', 'La 1', 'La 5'],
    'Come in La minore, si parte dalla corda 5.', diag('A')),
  sc('In quale accordo le dita stanno tutte allo stesso tasto?', ['La maggiore', 'La minore', 'Mi maggiore'],
    'In La maggiore sono tutte al tasto 2; negli altri due il dito 1 è al tasto 1.')
] },

{ id: 're-minore', titolo: 'Re minore e il primo giro', passi: [
  sp('Solo quattro corde', [
    '<b>Re minore</b> usa le quattro corde più sottili. La 6 e la 5 non si suonano.',
    'La pennata è corta e parte dalla corda 4, che a vuoto è un Re.'], { ...diag('Dm'), audio: sonAcc(60, ['Dm', 4]) }),
  ac('Dm', ['Dito 1: corda 1, tasto 1.', 'Dito 2: corda 3, tasto 2.', 'Dito 3: corda 2, tasto 3.'],
    ['Dalla corda 4 alla 1 suona tutto pulito.'],
    ['Il dito 3 si abbassa e spegne la corda 1.', 'Far partire la pennata dalla corda 5 o dalla 6.']),
  sc('Da quale corda parte la pennata di Re minore?', ['Dalla 4', 'Dalla 5', 'Dalla 6'],
    'Le corde 6 e 5 hanno la X.', diag('Dm')),
  ma('Tocca Re minore: dito 1, dito 2, dito 3', [[1, 1], [3, 2], [2, 3]], 'Dito 1 sulla corda 1, dito 2 sulla corda 3, dito 3 sulla corda 2.'),
  ca(['Am', 'Dm'], 50, 4, 6, 'Le dita 1 e 2 restano nel loro tasto e vanno di una corda verso le sottili. Il dito 3 va al tasto 3.',
    ['Il dito 1 passa dalla corda 2 alla corda 1 senza andare lontano.'],
    ['Muovere un dito per volta: prova prima il cambio in silenzio.']),
  sp('Un giro di accordi', [
    'Un <b>giro</b> è una fila di accordi che si ripete.',
    'Questo fa: La minore, Re minore, La minore, Mi maggiore. Poi ricomincia.'], { audio: sonAcc(80, ['Am', 4], ['Dm', 4], ['Am', 4], ['E', 4]) }),
  or('Senti il giro: comincia e torna su La minore, chiude su Mi', ['La minore', 'Re minore', 'La minore', 'Mi maggiore'],
    { audio: sonAcc(90, ['Am', 3], ['Dm', 3], ['Am', 3], ['E', 3]), perche: 'Dal Mi maggiore si ricomincia con La minore.' }),
  ca(['Am', 'Dm', 'Am', 'E'], 50, 4, 4, 'Una pennata sull’“uno” di ogni accordo.',
    ['Fai il giro intero due volte senza fermarti.'],
    ['Guardare l’accordo che stai lasciando: guarda quello che arriva.']),
  sc('Quante corde suoni in Re minore?', ['Quattro', 'Cinque', 'Sei'],
    'Sono le corde 4, 3, 2 e 1.')
] }
] },

/* ───────────────────────── 7. ACCORDI APERTI E GIRI ───────────────────────── */
{ id: 'accordi-aperti', titolo: 'Accordi aperti e giri', desc: 'Sette accordi nuovi, cambi più svelti e l’arpeggio sugli accordi', livello: 'base', lezioni: [

{ id: 're-maggiore', titolo: 'Re maggiore e La settima', passi: [
  sp('Accordi aperti', [
    'Gli <b>accordi aperti</b> usano anche corde a vuoto. Tutti quelli che conosci sono aperti.',
    'Il nuovo è <b>Re maggiore</b>. Le dita formano un triangolo sulle tre corde sottili.'], { ...diag('D'), audio: sonAcc(60, ['D', 4]) }),
  ac('D', ['Dito 1: corda 3, tasto 2.', 'Dito 2: corda 1, tasto 2.', 'Dito 3: corda 2, tasto 3.'],
    ['Suonano le corde 4, 3, 2 e 1.'],
    ['Il dito 3 si abbassa e spegne la corda 1.']),
  sp('Il dito perno', [
    'Un dito che resta fermo durante un cambio si chiama <b>dito perno</b>. Non alzarlo: gli altri si muovono intorno a lui.',
    'Fra Re minore e Re maggiore il perno è il dito 3, sulla corda 2 al tasto 3.']),
  ca(['Dm', 'D'], 50, 4, 5, 'Il dito 3 resta giù. Si muovono solo l’1 e il 2.',
    ['Il dito 3 non si stacca mai dalla corda.'],
    ['Togliere tutta la mano per abitudine.']),
  ma('Fra Re minore e Re maggiore un dito resta fermo. Tocca dove', [[2, 3]], 'È il dito 3, sulla corda 2 al tasto 3.'),
  sp('La settima', [
    '<b>La settima</b> è La maggiore con la corda 3 lasciata a vuoto: bastano due dita.',
    'Gli accordi di <b>settima</b> suonano come una domanda. La settima chiede di andare a Re.'], { ...diag('A7'), audio: sonAcc(60, ['A7', 3], ['D', 3]) }),
  ac('A7', ['Dito 2: corda 4, tasto 2.', 'Dito 3: corda 2, tasto 2.', 'La corda 3 suona a vuoto, fra le due dita.', 'In breve si scrive <b>La7</b>.'],
    ['La corda 3 si sente chiara: è lei che fa la settima.'],
    ['Il dito 2 si abbassa e spegne la corda 3.']),
  ca(['A7', 'D'], 50, 4, 6, 'Il dito 3 scivola sulla corda 2, dal tasto 2 al tasto 3, senza staccarsi. Si chiama <b>dito guida</b>.',
    ['Il dito 3 scivola leggero e gli altri lo seguono.'],
    ['Premere forte mentre scivoli: durante il viaggio allenta.']),
  sc('Da La settima a Re, quale dito scivola sulla stessa corda?', ['Il dito 3', 'Il dito 1', 'Il dito 2'],
    'Il dito 3 resta sulla corda 2 e passa dal tasto 2 al tasto 3.'),
  sc('Che cos’è un dito perno?', ['Un dito che resta fermo nel cambio', 'Il dito più forte della mano', 'Il pollice dietro il manico'],
    'Resta giù mentre gli altri si spostano, e la mano non perde il posto.')
] },

{ id: 'sol-maggiore', titolo: 'Sol maggiore e Re settima', passi: [
  sp('Un accordo largo', [
    '<b>Sol maggiore</b> suona su tutte e sei le corde. Le dita stanno ai due lati, con le corde a vuoto in mezzo.',
    'Porta il polso un po’ in avanti: le dita 1 e 2 arrivano più comode alle corde grosse.'], { ...diag('G'), audio: sonAcc(60, ['G', 4]) }),
  ac('G', ['Dito 1: corda 5, tasto 2.', 'Dito 2: corda 6, tasto 3.', 'Dito 3: corda 1, tasto 3.'],
    ['Le corde 4, 3 e 2, a vuoto, suonano libere.'],
    ['Il dito 1 tocca la corda 4 e la spegne.', 'Attaccare il palmo al manico: lascia un po’ d’aria.']),
  ma('Tocca Sol maggiore: dito 1, dito 2, dito 3', [[5, 2], [6, 3], [1, 3]], 'Dito 1 sulla corda 5, dito 2 sulla corda 6, dito 3 sulla corda 1.'),
  sp('Re settima', [
    '<b>Re settima</b> è un piccolo triangolo sulle tre corde sottili. Chiede di andare a Sol.',
    'Nel cambio il dito guida è il 3: resta sulla corda 1 e scivola dal tasto 2 al tasto 3.'], { ...diag('D7'), audio: sonAcc(60, ['D7', 3], ['G', 3]) }),
  ac('D7', ['Dito 1: corda 2, tasto 1.', 'Dito 2: corda 3, tasto 2.', 'Dito 3: corda 1, tasto 2.'],
    ['Suonano le corde 4, 3, 2 e 1.'],
    ['Confonderlo con Re maggiore: qui il triangolo punta verso la paletta.']),
  ca(['D7', 'G'], 50, 4, 6, 'Il dito 3 scivola di un tasto sulla corda 1. Le dita 1 e 2 vanno alle corde grosse.',
    ['Il dito 3 arriva per primo, gli altri lo seguono.'],
    ['Staccare il dito 3 dalla corda: perdi il punto di riferimento.']),
  sc('Da Re settima a Sol maggiore, che cosa fa il dito 3?', ['Scivola di un tasto sulla corda 1', 'Resta fermo sulla corda 2', 'Si sposta sulla corda 6'],
    'Va dal tasto 2 al tasto 3 della corda 1.'),
  ca(['G', 'Em'], 55, 4, 6, 'Qui nessun dito resta fermo. Prepara la forma di Mi minore in aria, poi scendi.',
    ['Le corde a vuoto riempiono il cambio: non si sente un buco.'],
    ['Aspettare che il suono finisca prima di muoverti.']),
  sc('Quante corde suoni in Sol maggiore?', ['Sei', 'Cinque', 'Quattro'],
    'Nel diagramma non c’è nessuna X.', diag('G')),
  su('Largo “Dal Nuovo Mondo”', mel(LARGO, 'im'), 66, 'Una melodia lenta per riposare la sinistra. Conta bene le note lunghe.', 'Antonín Dvořák, Sinfonia n. 9 (1893), tema semplificato')
] },

{ id: 'do-maggiore', titolo: 'Do maggiore e Sol settima', passi: [
  sp('Una scaletta', [
    '<b>Do maggiore</b> è una scaletta: dito 3 al tasto 3, dito 2 al tasto 2, dito 1 al tasto 1.',
    'La pennata parte dalla corda 5, dove il dito 3 suona un Do.'], { ...diag('C'), audio: sonAcc(60, ['C', 4]) }),
  ac('C', ['Dito 1: corda 2, tasto 1.', 'Dito 2: corda 4, tasto 2.', 'Dito 3: corda 5, tasto 3.'],
    ['Le corde 3 e 1, a vuoto, suonano chiare.'],
    ['Il dito 1 spegne la corda 1, o il 2 spegne la 3: più arco.']),
  ca(['Am', 'C'], 50, 4, 6, 'Le dita 1 e 2 restano ferme: sono due perni. Si muove solo il dito 3.',
    ['Le dita 1 e 2 non si staccano mai.'],
    ['Alzare tutto per abitudine.']),
  sc('Da La minore a Do maggiore, quale dito si muove?', ['Solo il 3', 'Solo l’1', 'Tutti e tre'],
    'Il dito 3 va dalla corda 3 al tasto 3 della corda 5; gli altri restano.'),
  sp('Sol settima', [
    '<b>Sol settima</b> chiede di tornare a Do.',
    'Ogni dito resta nel suo tasto. Il 3 e il 2 vanno di una corda verso le grosse, l’1 va sulla corda 1.'], { ...diag('G7'), audio: sonAcc(60, ['G7', 3], ['C', 3]) }),
  ac('G7', ['Dito 1: corda 1, tasto 1.', 'Dito 2: corda 5, tasto 2.', 'Dito 3: corda 6, tasto 3.'],
    ['Le corde 4, 3 e 2, a vuoto, suonano libere.'],
    ['Il dito 2 si sdraia e spegne la corda 4.']),
  ca(['C', 'G7'], 50, 4, 6, 'La scaletta si allarga e si richiude: ogni dito resta nel suo tasto.',
    ['Le tre dita partono e arrivano insieme.'],
    ['Far partire la pennata di Do dalla corda 6.']),
  ma('Tocca Sol settima: dito 3, dito 2, dito 1', [[6, 3], [5, 2], [1, 1]], 'Tasto 3 sulla corda 6, tasto 2 sulla 5, tasto 1 sulla 1.'),
  sc('Quale accordo chiede di tornare a Do maggiore?', ['Sol settima', 'La maggiore', 'Mi minore'],
    'Sol settima è la domanda, Do è la risposta: ascolta come si riposa.', { audio: sonAcc(60, ['G7', 3], ['C', 3]) }),
  su('Aura Lee', mel(AURA + '|' + AURA, 'im'), 72, 'La stessa frase due volte. Usa le corde 3 e 2.', 'George R. Poulton, 1861')
] },

{ id: 'mi-settima', titolo: 'Mi settima e cambi più veloci', passi: [
  sp('Togliere un dito', [
    'Da Mi maggiore alza il dito 3 e lascia la corda 4 a vuoto. È <b>Mi settima</b>.',
    'Come tutte le settime suona in sospeso: chiede di andare a La.'], { ...diag('E7'), audio: sonAcc(60, ['E7', 3], ['Am', 3]) }),
  ac('E7', ['Dito 1: corda 3, tasto 1.', 'Dito 2: corda 5, tasto 2.', 'Tutte le altre corde sono a vuoto.'],
    ['Suonano sei corde, e la 4 a vuoto si sente bene.'],
    ['Il dito 2 si abbassa e spegne la corda 4.']),
  sc('Da Mi maggiore a Mi settima, che cosa fai?', ['Alzo il dito 3', 'Aggiungo il dito 4', 'Alzo il dito 1'],
    'Senza il dito 3, la corda 4 suona a vuoto.'),
  ca(['Am', 'Dm', 'E7', 'Am'], 60, 4, 4, 'Fra Mi settima e La minore le dita 1 e 2 si spostano insieme di una corda.',
    ['Il giro va avanti anche se una pennata viene male.'],
    ['Rallentare solo nei punti difficili: rallenta tutto il giro.']),
  sp('Come si diventa veloci', [
    'Non si muovono le dita più in fretta: si fa <b>meno strada</b>. Le dita restano basse, vicino alle corde.',
    'Guarda in anticipo il posto dove deve arrivare il primo dito.']),
  pr('Quanti cambi in un minuto?', [
    'Alterna La minore e Do maggiore, una pennata per accordo. Conta ogni cambio.',
    'Segna il numero su un foglio e riprova fra qualche giorno.'],
    ['Ogni pennata è riconoscibile, anche se vai più veloce.'],
    ['Contare anche i cambi venuti male: valgono solo quelli puliti.'], 60),
  ca(['Am', 'C'], 70, 2, 14, 'Ora hai solo due battiti per accordo. Le dita 1 e 2 restano ferme.',
    ['Il dito 3 arriva in tempo quasi sempre.'],
    ['Irrigidirti: se succede, scendi di velocità.']),
  ab('Dove chiede di andare ogni settima?', [['La settima', 'Re'], ['Re settima', 'Sol'], ['Sol settima', 'Do'], ['Mi settima', 'La']]),
  sc('Per cambiare accordo più in fretta conviene…', ['tenere le dita vicino alle corde', 'premere più forte', 'guardare la mano destra'],
    'Meno strada fanno le dita, prima arrivano.'),
  su('Ah! vous dirai-je, maman: la parte centrale', mel(MAMAN2, 'im'), 72, 'Dopo questa parte si ripete l’inizio, che conosci già.', MAMA)
] },

{ id: 'giro-di-do', titolo: 'Arpeggio sugli accordi', passi: [
  sp('Accordo più arpeggio', [
    'La sinistra tiene fermo l’accordo, la destra suona <b>p i m a</b>.',
    'Il pollice prende la corda più grossa che l’accordo può suonare: 6 per Mi minore, 5 per La minore, 4 per Re minore.'], { ...img('arpeggio'), audio: sonArp(72, ['Am', 5], ['Am', 5]) }),
  ab('Arpeggio p i m a: su quale corda suona il pollice?', [['Mi minore', 'corda 6'], ['La minore', 'corda 5'], ['Re minore', 'corda 4']]),
  pr('Un accordo solo', [
    'Tieni La minore e suona <b>p i m a</b>, una nota per clic. Il pollice è sulla corda 5.',
    'Dopo otto giri prova con Mi minore: il pollice va sulla corda 6.'],
    ['Le quattro note si sentono tutte e restano a suonare insieme.'],
    ['Alzare le dita della sinistra prima di aver finito l’arpeggio.'], 60, { metro: { bpm: 56, bar: 4 } }),
  pr('Due accordi arpeggiati', [
    'Un arpeggio su Mi minore, uno su La minore, e così via.',
    'Muovi la sinistra appena l’anulare ha suonato la corda 1.'],
    ['Il basso del nuovo accordo arriva puntuale sul clic.'],
    ['Dimenticare di spostare il pollice: corda 6, poi corda 5.'], 90, { metro: { bpm: 50, bar: 4 }, audio: sonArp(66, ['Em', 6], ['Am', 5]) }),
  sp('Il giro di Do', [
    'Il <b>giro di Do</b> è una fila di quattro accordi: Do, La minore, Re minore, Sol settima.',
    'Moltissime canzoni italiane degli anni Sessanta girano così.'], { audio: sonAcc(80, ['C', 4], ['Am', 4], ['Dm', 4], ['G7', 4]) }),
  or('Metti in ordine il giro di Do', ['Do', 'La minore', 'Re minore', 'Sol settima'],
    { perche: 'Sol settima chiude il giro perché chiede di tornare a Do.', audio: sonAcc(90, ['C', 3], ['Am', 3], ['Dm', 3], ['G7', 3]) }),
  ca(['C', 'Am', 'Dm', 'G7'], 56, 4, 4, 'Una pennata sull’“uno”. Fra Do e La minore si muove solo il dito 3. Fra Re minore e Sol settima resta fermo il dito 1.',
    ['Completi i quattro giri senza fermarti.'],
    ['Suonare sempre sei corde: Do e La minore partono dalla 5, Re minore dalla 4.']),
  sc('Da Do maggiore a La minore, quali dita restano ferme?', ['La 1 e la 2', 'La 2 e la 3', 'Nessuna'],
    'Si muove solo il dito 3.'),
  pr('Il giro arpeggiato', [
    'Fai il giro con <b>p i m a</b>: un arpeggio per ogni accordo.',
    'Bassi: corda 5 per Do e La minore, corda 4 per Re minore, corda 6 per Sol settima.'],
    ['Senti cambiare il basso all’inizio di ogni arpeggio.'],
    ['Accelerare negli accordi facili e rallentare negli altri.'], 90, { metro: { bpm: 52, bar: 4 }, audio: sonArp(80, ['C', 5], ['Am', 5], ['Dm', 4], ['G7', 6]) }),
  sc('Arpeggi Sol settima: su quale corda suona il pollice?', ['Sulla 6', 'Sulla 5', 'Sulla 4'],
    'Il dito 3 preme un Sol sulla corda 6: è il basso dell’accordo.'),
  ca(['C', 'Am', 'Dm', 'G7'], 72, 4, 5, 'Lo stesso giro, un po’ più svelto. Due pennate per accordo: sull’“uno” e sul “tre”.',
    ['Il ritmo resta regolare anche quando un accordo è sporco.'],
    ['Saltare la pennata del “tre” per prepararti prima.'])
] }
] }
] });
}
