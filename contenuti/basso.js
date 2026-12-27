/* Basso elettrico a quattro corde (Mi, La, Re, Sol): dal cavo attaccato a volume zero a una linea intera su un giro */
{
const sp = (titolo, testo, x) => ({ t: 'spiega', titolo, testo, ...x });
const sc = (d, opz, perche, x) => ({ t: 'scelta', d, opz, perche, ...x });
const ab = (d, coppie, x) => ({ t: 'abbina', d, coppie, ...x });
const or = (d, giusto, x) => ({ t: 'ordina', d, giusto, ...x });
const ma = (d, pos, perche, tasti = 4) => ({ t: 'manico', d, pos, tasti, perche });
const le = (d, nota, x) => ({ t: 'leggi', d, nota, chiave: 'fa', ...x });
const pr = (titolo, testo, ok, errori, sec, x) => ({ t: 'pratica', titolo, testo, ok, errori, sec, ...x });
const ri = (d, figure, bpm, perche, x) => ({ t: 'ritmo', d, figure, bpm, ascolta: true, perche, ...x });
const su = (titolo, seq, bpm, testo, brano, x) => ({ t: 'suona', strum: 'basso', titolo, seq, bpm, testo, ...(brano ? { brano } : {}), ...x });

/* Le linee si scrivono così: 'E1 F1*2 | 3.5.4*1/2 -' ossia note reali oppure corda.tasto.dito, *battiti, - silenzio, | battuta.
   Corde a vuoto: E1 A1 D2 G2. Nei primi tasti le dita sono 1-2-4 (il 4 al tasto 3); sulla corda 1 la mano avanza di un tasto. */
const VUOTE = { 4: 28, 3: 33, 2: 38, 1: 43 };
const POS = { E1: [4, 0, 0], F1: [4, 1, 1], 'F#1': [4, 2, 2], G1: [4, 3, 4], A1: [3, 0, 0], B1: [3, 2, 2], C2: [3, 3, 4], D2: [2, 0, 0], E2: [2, 2, 2], F2: [2, 3, 4], G2: [1, 0, 0], A2: [1, 2, 1], B2: [1, 4, 4] };
const dur = b => { const [a, c] = (b || '1').split('/').map(Number); return a / (c || 1); };
const voci = s => s.split(/[\s|]+/).filter(Boolean).map(x => { const [n, b] = x.split('*'); return [n === '-' ? null : /^\d/.test(n) ? n.split('.').map(Number) : POS[n] || n, dur(b)]; });
const mel = s => voci(s).map(([[c, t, d], b]) => [c, t, b, d ?? 0]);
/* con le dita della destra: indice, medio, indice, medio… */
const im = s => mel(s).map((v, i) => [...v, i % 2 ? 'm' : 'i']);
const alt = n => Array.isArray(n) ? Musica.daMidi(VUOTE[n[0]] + n[1]) : n;
const son = (s, bpm = 80, x) => ({ seq: voci(s).map(([n, b]) => [n && alt(n), b]), bpm, strum: 'basso', ...x });
/* tenuta: quanti battiti suona ogni nota, più corta o più lunga del suo posto */
const tenuta = (s, bpm, t) => ({ seq: voci(s).map(([n, b]) => [alt(n), b, 1, t]), bpm, strum: 'basso' });

/* La band: b linea di basso, a accordi ('C*4 Am*4'), p batteria a griglia (si ripete). Un solo ascolto, tutto a tempo */
const AC = { C: ['G3', 'C4', 'E4'], Am: ['A3', 'C4', 'E4'], Dm: ['A3', 'D4', 'F4'], F: ['A3', 'C4', 'F4'], G: ['B3', 'D4', 'G4'], G7: ['B3', 'D4', 'F4'], D: ['A3', 'D4', 'F#4'], Em: ['B3', 'E4', 'G4'], A: ['A3', 'C#4', 'E4'], A7: ['G3', 'C#4', 'E4'], D7: ['A3', 'C4', 'F#4'], E7: ['G#3', 'D4', 'E4'] };
const TAMB = { c: 'piatto', r: 'rullante', g: 'cassa' };
const banda = ({ b, a, p, per = 2, bpm, battiti = 0, ...x }) => {
  const ev = new Map(), U = 600, K = t => Math.round(t * U); let T = battiti;
  const metti = (t, n, d, v) => { const k = K(t); if (!ev.has(k)) ev.set(k, []); ev.get(k).push([n, d, v]); };
  const bs = b ? voci(b) : [], ac = a ? a.split(/[\s|]+/).filter(Boolean).map(z => { const [n, d] = z.split('*'); return [AC[n], dur(d)]; }) : [];
  T = Math.max(T, bs.reduce((s, v) => s + v[1], 0), ac.reduce((s, v) => s + v[1], 0));
  if (p) for (const k of Object.keys(p)) for (let i = 0; i < T * per - 1e-6; i++) if (p[k][i % p[k].length] === 'x') metti(i / per, TAMB[k], .5);
  let t = 0; for (const [n, d] of bs) { if (n) metti(t, alt(n), d, .95); t += d; }
  t = 0; for (const [n, d] of ac) { n.forEach(z => metti(t, z, d, .28)); t += d; }
  /* a ogni istante una voce per strato, tutte con durata 0 tranne l'ultima: così basso, accordi e tamburi hanno volumi diversi */
  const VOL = { piatto: .4, rullante: .6, cassa: .85 }, ks = [...ev.keys()].sort((m, n) => m - n), seq = ks[0] > 0 ? [[null, ks[0] / U]] : [];
  ks.forEach((k, i) => {
    const l = ev.get(k), fine = i + 1 < ks.length ? ks[i + 1] : K(T), str = l.filter(z => VOL[z[0]]).map(z => [z[0], 0, VOL[z[0]]]);
    for (const [n, d, v] of l.filter(z => !VOL[z[0]])) str.push([n, 0, v, d]);
    str.at(-1)[1] = (fine - k) / U; seq.push(...str);
  });
  return { seq, bpm, strum: b ? 'basso' : 'chitarra', ...x };
};
/* ritmi di batteria: c charleston, r rullante, g cassa */
const PIANO = { c: 'x.x.x.x.', r: '..x...x.', g: 'x...x...' }, POP = { c: 'xxxxxxxx', r: '..x...x.', g: 'x..xx...' }, DISCO = { c: '.x.x.x.x', r: '..x...x.', g: 'x.x.x.x.' }, SHUF = { c: 'x.xx.xx.xx.x', r: '...x.....x..', g: 'x.....x.....' }, FUNK = { c: 'xxxxxxxx', r: '..x...x.', g: 'x..x....' };

const img = n => ({ fig: { k: 'img', n } });
const punti = (p, tasti = 4) => ({ fig: { k: 'manico', punti: p, tasti } });
const tab = s => ({ fig: { k: 'tab', seq: mel(s) } });
/* tablatura per le domande: senza i nomi delle note scritti sotto */
const tabMuta = s => ({ fig: { k: 'tab', nomi: false, seq: mel(s) } });
const rit = (figure, x) => ({ fig: { k: 'ritmo', tempo: '4/4', figure, conta: true, ...x } });
const gri = (pista, per = 2) => ({ fig: { k: 'griglia', pista, per, bar: 4 } });
const pent = (note, x) => ({ fig: { k: 'pentagramma', chiave: 'fa', note, ...x } });

const ORIG = 'Esercizio originale';
const MART = 'Canone popolare francese (“Frère Jacques”)', BEET = 'Ludwig van Beethoven, tema dalla Nona sinfonia (1824)', PACH = 'Johann Pachelbel (1653-1706), Canone in Re';
const MART1 = 'C2 D2 E2 C2 | C2 D2 E2 C2 | E2 F2 G2*2 | E2 F2 G2*2';
const MART2 = 'G2*.5 A2*.5 G2*.5 F2*.5 E2 C2 | G2*.5 A2*.5 G2*.5 F2*.5 E2 C2 | C2 G1 C2*2 | C2 G1 C2*2';
const GIOIA1 = 'E2 E2 F2 G2 | G2 F2 E2 D2 | C2 C2 D2 E2 | E2*1.5 D2*.5 D2*2';
const GIOIA2 = 'E2 E2 F2 G2 | G2 F2 E2 D2 | C2 C2 D2 E2 | D2*1.5 C2*.5 C2*2';
/* il Canone: Re La Si Fa♯ Sol Re Sol La, tutto nei primi tre tasti */
const CANONE = '2.0.0 3.0.0 3.2.2 4.2.1 | 4.3.2 2.0.0 4.3.2 3.0.0';
/* scala maggiore con un dito per tasto: la stessa forma, da Do e da Sol */
const SCALA_DO = '3.3.2 3.5.4 2.2.1 2.3.2 | 2.5.4 1.2.1 1.4.3 1.5.4', SCALA_SOL = '4.3.2 4.5.4 3.2.1 3.3.2 | 3.5.4 2.2.1 2.4.3 2.5.4';
const indietro = s => s.split(/[\s|]+/).reverse().join(' ');
const forma = s => mel(s).map(([c, t, , d]) => [c, t, d]);
/* blues in La, una coppia fondamentale-quinta per battuta */
const BL = { A7: 'A1*2 E2*2', D7: 'D2*2 1.2.2*2', E7: 'E1*2 B1*2' }, GIRO_BL = ['A7', 'A7', 'A7', 'A7', 'D7', 'D7', 'A7', 'A7', 'E7', 'D7', 'A7', 'E7'];
const WALK = ['3.3.4 2.2.2 1.0.0 1.1.1', '1.2.2 1.0.0 2.3.4 2.2.2', '2.0.0 2.2.1 2.3.2 2.4.4', '1.0.0 2.3.4 2.0.0 3.2.2'];
const LINEA = 'G1*1.5 G1*.5 B1 D2 | D2*1.5 D2*.5 A1 F#1 | E1*1.5 E1*.5 G1 B1 | C2*1.5 C2*.5 B1 A1 | G1*1.5 G1*.5 B1 D2 | D2*1.5 D2*.5 A1 B1 | C2*1.5 C2*.5 B1 A1 | G1*4';
const LINEA_AC = 'G*4 D*4 Em*4 C*4 G*4 D*4 C*4 G*4';

Corsi.aggiungi({ id: 'basso', unita: [

/* ───────────────────────── 1. CONOSCERE IL BASSO ───────────────────────── */
{ id: 'conoscere', titolo: 'Conoscere il basso', desc: 'A che cosa serve, le parti, come si tiene e come si accorda', livello: 'base', lezioni: [

{ id: 'a-cosa-serve', titolo: 'A che cosa serve il basso', passi: [
  sp('Quattro corde gravi', [
    'Il <b>basso elettrico</b> ha quattro corde grosse. Suona note <b>gravi</b>, cioè basse, come un tuono. Il contrario di grave è <b>acuto</b>, come un fischio.',
    'Per gli ascolti di questo corso metti le <b>cuffie</b>, a volume moderato. L’altoparlante del telefono le note così gravi le rende male.'], { audio: son('E1*2 G1*2 A1*2 E1*3', 80) }),
  sc('Quale dei due suoni è più grave?', [{ audio: son('E1*3', 70) }, { audio: son('G2*3', 70) }],
    'Grave vuol dire basso: qui è la corda più grossa, a confronto con la più sottile.'),
  sp('Fra la batteria e gli accordi', [
    'La batteria porta il <b>ritmo</b>: la fila di colpi e silenzi che ti fa muovere il piede.',
    'Chitarra e pianoforte suonano spesso <b>accordi</b>, cioè tre o più note diverse insieme. Gli accordi, uno dopo l’altro, sono l’<b>armonia</b> del brano.',
    'Il basso tiene insieme le due cose: va a tempo con la batteria e sceglie le note dentro gli accordi.'], { audio: banda({ b: 'C2*1.5 C2*.5 C2*2 | A1*1.5 A1*.5 A1*2 | F1*1.5 F1*.5 F1*2 | G1*1.5 G1*.5 G1*2', a: 'C*4 Am*4 F*4 G*4', p: POP, bpm: 88 }) }),
  ab('Chi fa che cosa?', [['Batteria', 'porta il ritmo'], ['Chitarra e pianoforte', 'suonano gli accordi'], ['Basso', 'unisce ritmo e accordi']]),
  sc('In quale ascolto c’è anche il basso?', [{ audio: banda({ b: 'C2*1.5 C2*.5 C2*2 | A1*1.5 A1*.5 A1*2', a: 'C*4 Am*4', p: POP, bpm: 92 }) }, { audio: banda({ a: 'C*4 Am*4', p: POP, bpm: 92, strum: 'basso' }) }],
    'Senza basso restano solo batteria e accordi, e sotto si sente un vuoto.'),
  sp('Non è la cassa', [
    'La <b>cassa</b> è il tamburo più grave della batteria. Anche lei fa un suono basso, e all’inizio si confonde con il basso.',
    'La differenza: la cassa ripete sempre lo stesso colpo, il basso <b>cambia nota</b>. Senti prima l’una, poi l’altro.'], { audio: { seq: [...Array(4).fill(['cassa', 1]), [null, 1], ...son('E1 G1 A1 G1 E1*2').seq], bpm: 84, strum: 'basso' } }),
  sc('Quale dei due è il basso?', [{ audio: son('A1 A1 C2 D2 | A1*3', 92) }, { audio: { seq: [['cassa', 1], ['cassa', 1], ['cassa', .5], ['cassa', .5], ['cassa', 1], ['cassa', 1]], bpm: 92, strum: 'basso' } }],
    'Il basso cambia nota, la cassa fa sempre lo stesso colpo.'),
  pr('Caccia al basso', [
    'Metti le cuffie e fai partire una canzone che ami. Cerca la fila di note più gravi, sotto la voce.',
    'Quando la trovi, seguila con un dito sul tavolo: un colpo per ogni nota.'],
    ['La segui per mezzo minuto senza perderla.'],
    ['Seguire la voce per abitudine: ascolta sotto.', 'Arrenderti subito: in certe canzoni il basso è nascosto. Cambia canzone.'], 90),
  sc('Togli il basso da una canzone. Che cosa cambia di solito?', ['Suona più vuota', 'Va più veloce', 'Cambiano le parole'],
    'Il basso riempie la parte grave: senza, il resto sembra appeso per aria.')
] },

{ id: 'parti', titolo: 'Le parti del basso', passi: [
  sp('Dalla testa al corpo', [
    'Prendi il basso. In cima c’è la <b>paletta</b>, con quattro <b>chiavette</b>: servono a tendere le corde.',
    'La parte lunga è il <b>manico</b>. La barretta dove comincia è il <b>capotasto</b>.',
    'Il pezzo di legno grande è il <b>corpo</b>. Lì le corde finiscono sul <b>ponte</b>.']),
  ab('Che cosa fa ogni parte del basso?', [['Chiavette', 'tendono le corde'], ['Ponte', 'tiene le corde sul corpo'], ['Capotasto', 'segna dove comincia il manico']]),
  sp('Perché si chiama elettrico', [
    'Sul corpo, sotto le corde, ci sono uno o due <b>pickup</b>, si legge “picàp”. Sentono vibrare le corde e ne fanno un segnale elettrico.',
    'Le <b>manopole</b> regolano questo segnale: di solito una il volume, un’altra se il suono è più scuro o più brillante.',
    'Il segnale esce dalla <b>presa</b>, il foro dove si infila il cavo.']),
  sc('Che cosa fa il pickup?', ['Trasforma la vibrazione in segnale', 'Tiene ferme le corde sul corpo', 'Regola quanto sono tese le corde'],
    'Sente vibrare le corde; senza di lui al cavo non arriverebbe niente.'),
  sp('I tasti sono spazi', [
    'Lungo il manico ci sono barrette di metallo: si chiamano <b>traversine</b>. Il <b>tasto</b> è lo spazio fra una traversina e l’altra.',
    'Il tasto 1 è il primo dopo il capotasto. Poi si conta andando verso il corpo.',
    'Il disegno è il manico come lo vedi abbassando lo sguardo: la corda <b>1</b>, la più sottile, sta in alto. La <b>4</b>, la più grossa, in basso.'], punti([[4, 1, 1], [4, 2, 2], [4, 3, 3], [4, 4, 4]])),
  sc('Che cos’è un tasto del basso?', ['Lo spazio fra due traversine', 'La barretta di metallo', 'Una manopola'],
    'Le barrette sono le traversine; il tasto è lo spazio in mezzo.'),
  ma('Tocca la corda 4, tasto 3', [[4, 3]], 'La corda 4 è la più grossa, in basso nel disegno; il tasto 3 è il terzo spazio dal capotasto.'),
  or('Parti dalla testa del basso e scendi', ['Paletta', 'Capotasto', 'Tasto 1', 'Pickup', 'Ponte'],
    { perche: 'Dalla paletta al ponte: è la strada che fanno le corde.' }),
  pr('Toccale una per una', [
    'Di’ il nome a voce e tocca la parte: paletta, chiavette, capotasto, manico, corpo, pickup, manopole, presa, ponte.',
    'Le lezioni sono scritte per chi pizzica con la mano destra. Con un basso per mancini, scambia destra e sinistra.'],
    ['Trovi ogni parte senza pensarci troppo.'],
    ['Saltare il capotasto: è piccolo, ma è da lì che si contano i tasti.'], 60)
] },

{ id: 'tenerlo', titolo: 'Tenerlo, seduti e in piedi', passi: [
  sp('Prima di tutto, la tracolla', [
    'Un basso pesa spesso intorno ai quattro chili. La <b>tracolla</b> è la cinghia che lo appende alla spalla. Se è larga, stanca meno.',
    'Usala anche da seduto: il basso resta sempre nello stesso punto e le mani sono libere.']),
  pr('Da seduto', [
    'Siediti su una sedia senza braccioli, con i piedi a terra. La curva del corpo del basso va sulla coscia destra.',
    'Il manico va verso sinistra e sale un po’. Accorcia la tracolla finché regge lei il peso.'],
    ['Togli la mano sinistra: il manico non cade.', 'La schiena è dritta e le spalle sono basse.'],
    ['Reggere il manico con la mano sinistra: a lei serve muoversi.', 'Piegarti in avanti per guardare le corde.'], 60),
  sc('Che cosa regge il peso del basso?', ['La tracolla', 'La mano sinistra', 'Il polso destro'],
    'Le mani devono essere libere di suonare, quindi il peso va sulla spalla.'),
  sp('Le due mani', [
    'L’avambraccio destro si appoggia leggero sul bordo del corpo, e la mano arriva da sola sopra le corde.',
    'Il pollice sinistro sta dietro il manico, circa a metà, senza stringere. Le altre dita stanno ad arco sopra le corde.',
    'Le dita della sinistra hanno un numero: <b>1</b> indice, <b>2</b> medio, <b>3</b> anulare, <b>4</b> mignolo.'], img('mano-sinistra')),
  ab('Mano sinistra: quale dito è?', [['1', 'indice'], ['2', 'medio'], ['3', 'anulare'], ['4', 'mignolo']]),
  sp('Quando fermarsi', [
    'Le corde del basso sono dure. Nelle prime settimane i polpastrelli indolenziti sono normali: suona poco e spesso.',
    'Il <b>dolore</b> a polso, spalla o schiena no. Fermati, riposa e controlla la posizione.',
    'Se torna ogni volta che suoni, parlane con un medico.']),
  sc('Ti fa male il polso mentre suoni. Che cosa fai?', ['Mi fermo e controllo la posizione', 'Continuo, tanto passa', 'Stringo di più il manico'],
    'Il dolore al polso non fa parte dello studio: è un segnale per fermarsi.'),
  pr('In piedi', [
    'Alzati con la tracolla già regolata. Il basso dovrebbe restare più o meno all’altezza di prima.',
    'Muovi la mano sinistra lungo il manico, avanti e indietro, senza premere.'],
    ['Lasci il manico e lui resta su.', 'I polsi sono quasi dritti.'],
    ['Tracolla lunghissima, con il basso alle ginocchia: i polsi si piegano troppo.'], 60),
  sc('In piedi, a quale altezza conviene tenere il basso?', ['Più o meno come da seduto', 'Il più in basso possibile', 'Appena sotto il mento'],
    'Se l’altezza non cambia, le mani ritrovano tutto dove l’hanno lasciato.')
] },

{ id: 'accordare', titolo: 'Amplificatore e accordatura', passi: [
  sp('Si comincia da zero', [
    'L’<b>amplificatore</b> è l’apparecchio che rende forte il suono. Prima di attaccare il cavo, metti il suo <b>volume a zero</b>: così eviti il botto.',
    'Poi attacca il cavo, accendi, e solo alla fine alza piano mentre suoni.',
    'Per smettere fai il contrario: volume a zero, spegni, stacca il cavo. Se il tuo basso funziona con una pila, staccare il cavo evita di scaricarla.']),
  or('Devi accendere l’amplificatore. In che ordine?', ['Volume a zero', 'Attacca il cavo', 'Accendi', 'Alza piano il volume'],
    { perche: 'Il volume è la prima cosa che controlli e l’ultima che alzi.' }),
  sp('Orecchie e microfono', [
    'Se devi gridare per parlare con chi ti sta accanto, il volume è troppo alto. Con le cuffie parti sempre dal minimo.',
    'Puoi studiare anche <b>senza amplificatore</b>. Però il suono è piccolo: perché l’app ti senta, metti il telefono vicino alle corde, a un palmo.']),
  sc('Suoni senza amplificatore e l’app non ti sente. Che cosa fai?', ['Avvicino il telefono alle corde', 'Pizzico più forte che posso', 'Cambio le corde'],
    'Il microfono del telefono sente poco un basso elettrico non amplificato: serve stargli vicino.'),
  sp('Mi, La, Re, Sol', [
    'La corda <b>4</b> è la più grossa e la più vicina al viso. La <b>1</b> è la più sottile e la più vicina al pavimento.',
    'Dalla 4 alla 1 si chiamano <b>Mi, La, Re, Sol</b>. Se il tuo basso ha cinque corde, di solito quella in più è la più grossa: ignorala.',
    'Una corda che suona senza che la sinistra prema niente è una <b>corda a vuoto</b>. Nel disegno è lo <b>0</b>.'], { ...punti([[4, 0, 0], [3, 0, 0], [2, 0, 0], [1, 0, 0]]), audio: son('E1*2 A1*2 D2*2 G2*2', 84) }),
  or('I nomi delle corde, dalla 4 alla 1', ['Mi', 'La', 'Re', 'Sol'],
    { perche: 'Mi, La, Re, Sol: dillo a voce qualche volta e resta.' }),
  ma('Tocca a vuoto Mi, La, Re, Sol, in quest’ordine', [[4, 0], [3, 0], [2, 0], [1, 0]], 'Mi è la corda 4, La la 3, Re la 2, Sol la 1.'),
  sp('Accordare', [
    '<b>Accordare</b> vuol dire portare ogni corda alla sua nota, girando la chiavetta. Più la corda è tesa, più il suono è acuto.',
    'L’app sente <b>una nota alla volta</b>. Pizzica una corda sola con l’indice destro e tieni ferme le altre con la mano sinistra.',
    'Leggi l’indicazione, gira poco, poi pizzica di nuovo.']),
  { t: 'accorda' },
  sc('La corda dà una nota troppo grave. Che cosa fai?', ['La tendo un po’', 'La allento un po’', 'Alzo il volume'],
    'Una corda più tesa dà un suono più acuto.')
] }
] },

/* ───────────────────────── 2. LA MANO DESTRA ───────────────────────── */
{ id: 'mano-destra', titolo: 'La mano destra', desc: 'Indice e medio, una corda alla volta, a tempo con il metronomo', livello: 'base', lezioni: [

{ id: 'indice-medio', titolo: 'Indice e medio', passi: [
  sp('Il tocco che si ferma', [
    'Appoggia il pollice destro sul bordo del pickup. Indice e medio pendono sopra le corde, morbidi.',
    'Con il polpastrello spingi la corda verso quella accanto, più grossa. Il dito la fa suonare e <b>si ferma lì</b>: è il <b>tocco appoggiato</b>.',
    'Il disegno vale per più strumenti: guarda solo la corda rossa, quella suonata, e quella accanto.'], img('tocco-appoggiato')),
  pr('Il primo suono', [
    'Usa solo l’indice, sulla corda 1. Suona e controlla che il dito finisca appoggiato alla corda 2. Lascia durare la nota, poi ripeti.',
    'Dopo mezzo minuto cambia: usa solo il medio.'],
    ['La nota è piena e dura qualche secondo.', 'Il dito si ferma ogni volta sulla corda 2.'],
    ['Tirare la corda in fuori, lontano dal corpo: sbatte contro i tasti.', 'Agganciarla con l’unghia: serve il polpastrello.'], 60),
  sc('Hai suonato la corda 1 con il tocco appoggiato. Dov’è il dito?', ['Sulla corda 2', 'In aria', 'Ancora sulla corda 1'],
    'Il dito attraversa la corda 1 e si ferma sulla corda accanto, più grossa.'),
  sp('Due dita che camminano', [
    'Indice, medio, indice, medio: le due dita si danno il cambio, come le gambe quando cammini. È l’<b>alternanza</b>.',
    'In breve si scrive <b>i</b> per l’indice e <b>m</b> per il medio. Le altre due lettere del disegno qui non servono.'], img('mano-destra')),
  sc('Hai appena suonato con il medio. Con quale dito suoni la nota dopo?', ['Con l’indice', 'Con il medio', 'Con il pollice'],
    'Le due dita si alternano sempre: così nessuna si stanca.'),
  pr('Camminare sul posto', [
    'Corda 1: indice, medio, indice, medio. Lentissimo, una nota al secondo.',
    'Poi fallo a occhi chiusi, ascoltando solo il volume.'],
    ['Non riesci a distinguere l’indice dal medio.'],
    ['Usare due volte lo stesso dito quando ti distrai.', 'Piegare molto il polso: tienilo quasi dritto.'], 60),
  sp('Come si legge', [
    'La <b>tablatura</b> è un disegno delle corde: quattro righe, la corda 1 in alto, la 4 in basso. Si legge da sinistra a destra.',
    'Lo 0 vuol dire corda a vuoto. Qui sotto ci sono anche <b>i</b> e <b>m</b>, le dita della destra.'], { fig: { k: 'tab', destra: true, seq: im('G2 G2 D2 D2') }, audio: son('G2 G2 D2 D2', 60) }),
  su('Otto passi', im('G2 G2 G2 G2 | D2 D2 D2 D2'), 56,
    'L’app va avanti quando sente la nota giusta, e ti aspetta. Quali dita usi non lo sa: a quello pensi tu.')
] },

{ id: 'cambiare-corda', titolo: 'Cambiare corda', passi: [
  sp('Ogni corda ha il suo appoggio', [
    'Suoni la corda 1 e il dito si ferma sulla 2. Suoni la 2 e si ferma sulla 3. Suoni la 3 e si ferma sulla 4.',
    'Dopo la 4 non ci sono altre corde: lì il dito si ferma contro il pollice, che è appoggiato al pickup.']),
  sc('Suoni la corda 2. Dove si ferma il dito?', ['Sulla corda 3', 'Sulla corda 1', 'Contro il pollice'],
    'Il dito va sempre verso la corda più grossa: dopo la 2 trova la 3.'),
  su('Dal Sol al Mi', im('G2 G2 D2 D2 | A1 A1 E1 E1'), 54, 'Due note per corda: prima l’indice, poi il medio.'),
  sp('Corde che suonano da sole', [
    'Quando suoni una corda, anche le altre si mettono a vibrare un po’. Sul basso diventa un ronzio di fondo.',
    'Per la corda 4: quando suoni le altre, sposta il <b>pollice sulla corda 4</b>. La tiene zitta, e tu hai lo stesso un appoggio.',
    'Per le altre: posa le dita della sinistra sulle corde, leggere, senza premere.']),
  sc('Suoni solo le corde 2 e 1. Dove conviene mettere il pollice destro?', ['Sulla corda 4', 'Sulla corda 1', 'Dietro il manico'],
    'Lì fa due lavori: ti dà un appoggio e spegne la corda che ronza di più.'),
  pr('Fare silenzio', [
    'Suona la corda 2 e lasciala durare. Poi fermala: posa sulla corda il dito che suonerebbe la nota dopo.',
    'Ripeti con ognuna delle quattro corde.'],
    ['Fermi la corda e non resta nessun ronzio.'],
    ['Premere con la sinistra per fermare: esce un’altra nota. Basta sfiorare.'], 60),
  sc('In quale ascolto le note restano pulite, senza mescolarsi?', [{ audio: tenuta('E1 A1 D2 G2 | D2 A1 E1', 92, .9) }, { audio: tenuta('E1 A1 D2 G2 | D2 A1 E1', 92, 5) }],
    'Nell’altro ogni corda continua a suonare sotto quelle dopo.'),
  su('Avanti e indietro', im('E1 A1 D2 G2 | G2 D2 A1 E1 | E1 E1 D2 D2 | A1 A1 E1*2'), 56, 'Quando torni sulla corda 4, il pollice torna sul pickup.', ORIG),
  ma('Tocca a vuoto Re, Mi, Sol, La', [[2, 0], [4, 0], [1, 0], [3, 0]], 'Re è la corda 2, Mi la 4, Sol la 1, La la 3.')
] },

{ id: 'a-tempo', titolo: 'Una nota per clic', passi: [
  sp('Il battito', [
    'Il <b>battito</b> è il passo regolare della musica, quello che segui con il piede. Il <b>metronomo</b> è il clic che lo segna.',
    'Quattro battiti fanno una <b>battuta</b>. All’inizio c’è scritto <b>4/4</b>, “quattro quarti”: conta fino a quattro e ricomincia.',
    'I segni neri con il gambo sono <b>semiminime</b>: durano un battito.'], { ...rit(['q', 'q', 'q', 'q']), audio: son('A1 A1 A1 A1 | A1 A1 A1 A1', 72, { clic: true }) }),
  ri('Batti quattro colpi, uno per battito', ['q', 'q', 'q', 'q'], 66, 'Colpi uguali, alla stessa distanza.'),
  pr('Il La sul clic', [
    'Corda 3 a vuoto. Ascolta quattro clic, poi suona una nota su ogni clic, indice e medio alternati.',
    'Conta a voce: uno, due, tre, quattro.'],
    ['La nota cade insieme al clic e quasi lo copre.'],
    ['Rincorrere il clic: se arrivi sempre dopo, rallenta.', 'Contare solo i primi secondi: conta fino alla fine.'], 60, { metro: { bpm: 60, bar: 4 } }),
  sp('Lunga o corta', [
    'Sul basso conta anche <b>quando la nota finisce</b>. Una nota lunga dura fino a quella dopo. Una nota corta si ferma prima e lascia un piccolo silenzio.',
    'Per accorciarla, posa sulla corda il dito che suonerà la nota dopo.',
    'Senti: quattro note lunghe, poi quattro corte.'], { audio: { seq: [...Array(4).fill(['A1', 1]), ...Array(4).fill(['A1', 1, 1, .35])], bpm: 80, strum: 'basso' } }),
  sc('Quale dei due ha le note corte?', [{ audio: tenuta('E1 E1 E1 E1', 84, .35) }, { audio: tenuta('E1 E1 E1 E1', 84, 1) }],
    'Fra una nota e l’altra senti un piccolo silenzio.'),
  pr('Quattro lunghe, quattro corte', [
    'Corda 3, una nota per clic. Quattro lunghe, attaccate una all’altra. Poi quattro corte, con un silenzio in mezzo.',
    'Il momento in cui suoni non cambia: cambia solo quando fermi la corda.'],
    ['Chi ascolta sente benissimo la differenza.'],
    ['Accelerare sulle note corte: il clic è sempre lo stesso.'], 60, { metro: { bpm: 60, bar: 4 } }),
  sp('Una nota da due', [
    'La <b>minima</b> ha la testa vuota e dura due battiti. Suoni sull’“uno” e lasci durare anche sul “due”.'], { ...rit(['h', 'h', 'h', 'q', 'q']), audio: son('A1*2 A1*2 | A1*2 A1 A1', 72, { clic: true }) }),
  ri('Batti solo dove la nota comincia', ['h', 'q', 'q', 'h', 'h'], 66, 'Sulla minima batti una volta e aspetti due battiti.'),
  su('Lunghe a vuoto', im('E1*2 E1*2 | A1*2 A1 A1 | D2*2 D2*2 | A1 A1 E1*2'), 60, [
    'Prima suonala con il microfono, con calma.',
    'Poi tocca <b>Suona insieme all’app</b>: conta quattro clic e parti con lei. In quel momento non ti ascolta, il tempo lo controlli tu.'], ORIG)
] },

{ id: 'crome', titolo: 'Due note per clic', passi: [
  sp('Uno e due e', [
    'Fra un battito e l’altro c’è posto per un’altra nota. Si conta “uno <b>e</b> due <b>e</b> tre <b>e</b> quattro <b>e</b>”.',
    'I segni uniti da una barra sono <b>crome</b>: durano mezzo battito l’una.',
    'L’indice suona sui numeri, il medio sulle “e”.'], { ...rit(['e', 'e', 'e', 'e', 'e', 'e', 'e', 'e']), audio: son('A1*.5 '.repeat(8), 66, { clic: true }) }),
  ri('Batti: uno, due e, tre, quattro e', ['q', 'e', 'e', 'q', 'e', 'e'], 66, 'Un colpo da un battito, poi due da mezzo battito, e di nuovo.'),
  sc('Quante crome stanno in un battito?', ['Due', 'Una', 'Quattro'],
    'Una croma dura mezzo battito, quindi ce ne stanno due.'),
  pr('Crome sulla corda 3', [
    'Due note per ogni clic: l’indice sul clic, il medio a metà strada fra un clic e l’altro.',
    'Conta a voce: “uno e due e tre e quattro e”.'],
    ['Le note sono tutte alla stessa distanza.', 'Indice e medio hanno lo stesso volume.'],
    ['Zoppicare: se la seconda nota arriva tardi, rallenta.', 'Irrigidire la mano: scuotila e riparti più piano.'], 60, { metro: { bpm: 50, bar: 4 } }),
  sc('In crome, parti con l’indice sull’“uno”. Quale dito suona sulle “e”?', ['Il medio', 'L’indice', 'Il pollice'],
    'Un dito per il numero e uno per la “e”: è la solita alternanza.'),
  su('Crome a vuoto', im('A1*.5 A1*.5 A1*.5 A1*.5 A1 A1 | E1*.5 E1*.5 E1*.5 E1*.5 E1 E1 | D2*.5 D2*.5 D2*.5 D2*.5 D2 D2 | A1 A1 E1*2'), 54, 'Quattro note veloci e due normali. Nella tablatura le crome sono più vicine.', ORIG),
  sc('In quale ascolto ci sono le crome?', [{ audio: son('E1*.5 E1*.5 E1 E1*.5 E1*.5 E1', 80, { clic: true }) }, { audio: son('E1 E1 E1 E1', 80, { clic: true }) }],
    'Quando suonano due note per ogni clic, sono crome.'),
  ri('Un po’ più difficile', ['e', 'e', 'q', 'q', 'e', 'e'], 70, 'Uno e, due, tre, quattro e.'),
  sp('Il tuo primo riff', [
    'Un <b>riff</b> è una frase breve che si ripete e si riconosce subito.',
    'Questo si suona tutto a corde vuote: Mi, La e Re.'], { audio: banda({ b: 'E1 E1*.5 E1*.5 A1 D2 | E1 E1*.5 E1*.5 A1*2 | E1 E1*.5 E1*.5 A1 D2 | E1 E1*.5 E1*.5 A1*2', p: PIANO, bpm: 92 }) }),
  su('Il riff a corde vuote', im('E1 E1*.5 E1*.5 A1 D2 | E1 E1*.5 E1*.5 A1*2 | E1 E1*.5 E1*.5 A1 D2 | E1 E1*.5 E1*.5 A1*2'), 66, 'Quando le note vanno da sole, prova “Suona insieme all’app”.', ORIG)
] }
] },

/* ───────────────────────── 3. LA MANO SINISTRA ───────────────────────── */
{ id: 'mano-sinistra', titolo: 'La mano sinistra', desc: 'Premere senza sforzo, le note sulle quattro corde e due melodie', livello: 'base', lezioni: [

{ id: 'mi-fa-sol', titolo: 'Mi, Fa, Sol', passi: [
  sp('Tre dita per tre tasti', [
    'Di solito si usa un dito per ogni tasto. Ma i primi tasti del basso sono larghi, e tenere la mano così aperta stanca.',
    'Qui è più comodo fare così: dito <b>1</b> al tasto 1, dito <b>2</b> al tasto 2, dito <b>4</b> al tasto 3. Il 3 scende insieme al 4 e lo aiuta.',
    'Nel disegno, i numeri nei cerchi sono le dita.'], punti([[4, 1, 1], [4, 2, 2], [4, 3, 4]])),
  pr('Una nota pulita', [
    'Dito 1 sulla corda 4, al tasto 1. Premi con la punta, <b>vicino alla traversina</b> dalla parte del corpo. Suona.',
    'Allenta piano finché la nota ronza, poi premi solo quanto basta a pulirla. Poi rifallo con il dito 4 al tasto 3.'],
    ['La nota è chiara e dura qualche secondo.', 'Il pollice, dietro, è rilassato.'],
    ['Premere lontano dalla traversina: serve molta più forza.', 'Stringere con il pollice come una pinza.'], 60),
  sc('Dove conviene premere, dentro il tasto?', ['Vicino alla traversina verso il corpo', 'Vicino alla traversina verso la paletta', 'Sopra una traversina'],
    'Lì basta poca forza e la nota non ronza.'),
  sp('Le prime tre note', [
    'Sulla corda 4: a vuoto <b>Mi</b>, tasto 1 <b>Fa</b>, tasto 3 <b>Sol</b>.',
    'Nella tablatura il numero dice <b>quale tasto premere</b>. Sotto, adesso, c’è il nome della nota.'], { ...tab('E1 F1 G1*2'), audio: son('E1 F1 G1*2', 70) }),
  ma('Tocca Mi, Fa e Sol sulla corda 4', [[4, 0], [4, 1], [4, 3]], 'A vuoto, tasto 1, tasto 3.'),
  su('Mi, Fa, Sol', mel('E1 E1 F1 F1 | G1 G1 F1 F1 | E1 F1 G1 F1 | E1*4'), 54, 'La destra alterna indice e medio, come sempre.', ORIG),
  sc('Che nota è?', ['Sol', 'Fa', 'La'],
    'Corda 4, tasto 3: è il Sol.', tabMuta('G1*4')),
  sc('Quale dito usi per il Fa sulla corda 4?', ['Il dito 1', 'Il dito 2', 'Il dito 4'],
    'Il Fa è al tasto 1, e lì sta l’indice.'),
  su('Passi e salti', mel('E1 G1 F1 G1 | E1 G1 E1*2 | F1 G1 F1 E1 | G1 F1 E1*2'), 60, 'Le dita che non premono restano vicine alla corda.', ORIG)
] },

{ id: 'la-si-do', titolo: 'La, Si, Do', passi: [
  sp('La corda 3', [
    'A vuoto <b>La</b>, tasto 2 <b>Si</b>, tasto 3 <b>Do</b>.',
    'Dito 2 per il Si, dito 4 per il Do: la mano non si sposta.'], { ...punti([[3, 0, 0], [3, 2, 2], [3, 3, 4]]), audio: son('A1 B1 C2*2', 70) }),
  ma('Tocca La, Si e Do sulla corda 3', [[3, 0], [3, 2], [3, 3]], 'A vuoto, tasto 2, tasto 3.'),
  su('La, Si, Do', mel('A1 A1 B1 B1 | C2 C2 B1 B1 | A1 C2 B1 C2 | A1*4'), 56, 'Quando suoni la corda 3, il dito destro si ferma sulla 4 e la spegne.', ORIG),
  pr('Una nota dentro l’altra', [
    'Suona Si e Do a turno sulla corda 3, una nota per clic.',
    'Dopo il Si, lascia giù il dito 2 mentre arriva il dito 4. Alzalo solo se serve.'],
    ['Fra una nota e l’altra non c’è un buco.'],
    ['Alzare il dito prima che arrivi l’altro.', 'Allontanare molto le dita dalla corda: poi arrivano in ritardo.'], 60, { metro: { bpm: 56, bar: 4 } }),
  sc('Fra Mi e Fa, sulla corda 4, si avanza di un tasto solo. Fra quali altre due note succede?', ['Fra Si e Do', 'Fra La e Si', 'Fra Fa e Sol'],
    'Il Si è al tasto 2 e il Do al tasto 3; fra le altre si avanza di due tasti.'),
  or('Le note in salita, dal Mi grave', ['Mi', 'Fa', 'Sol', 'La', 'Si', 'Do'],
    { perche: 'Tre note sulla corda 4, poi tre sulla corda 3.' }),
  su('Dal Mi al Do', mel('E1 F1 G1 A1 | B1 C2 C2 B1 | A1 G1 F1 E1 | E1 A1 E1*2'), 60, 'Dopo il Sol, il La è a vuoto: approfittane per riposare la mano.', ORIG),
  sc('Quali note leggi?', ['Do, Si, La', 'La, Si, Do', 'Do, La, Si'],
    'Corda 3: tasto 3, tasto 2, a vuoto.', tabMuta('C2 B1 A1*2')),
  ma('Tocca Sol, poi La, poi Do', [[4, 3], [3, 0], [3, 3]], 'Sol è sulla corda 4 al tasto 3; La e Do sono sulla corda 3.'),
  su('Una frase intera', mel('A1 A1 C2 B1 | A1 G1 A1*2 | A1 A1 C2 B1 | G1 F1 E1*2'), 62, 'Le due righe cominciano uguali; cambia la fine.', ORIG)
] },

{ id: 'corde-due-uno', titolo: 'Le corde 2 e 1', passi: [
  sp('La corda 2', [
    'A vuoto <b>Re</b>, tasto 2 <b>Mi</b>, tasto 3 <b>Fa</b>.',
    'Gli stessi tasti e le stesse dita della corda 3. Sposta il pollice destro sulla corda 4, così sta zitta.'], { ...punti([[2, 0, 0], [2, 2, 2], [2, 3, 4]]), audio: son('D2 E2 F2*2', 70) }),
  ma('Tocca Re, Mi e Fa sulla corda 2', [[2, 0], [2, 2], [2, 3]], 'A vuoto, tasto 2, tasto 3.'),
  su('Re, Mi, Fa', mel('D2 D2 E2 F2 | F2 E2 D2*2 | D2 F2 E2 F2 | E2 D2 D2*2'), 60, 'Premi leggero: questa corda è più sottile.', ORIG),
  sp('La corda 1', [
    'A vuoto <b>Sol</b>, tasto 2 <b>La</b>, tasto 4 <b>Si</b>.',
    'La mano avanza di un tasto: dito 1 al tasto 2, dito 4 al tasto 4. Spostala mentre suona il Sol a vuoto.'], { ...punti([[1, 0, 0], [1, 2, 1], [1, 4, 4]]), audio: son('G2 A2 B2*2', 70) }),
  ma('Tocca Sol, La e Si sulla corda 1', [[1, 0], [1, 2], [1, 4]], 'A vuoto, tasto 2, tasto 4.'),
  su('Sol, La, Si', mel('G2 G2 A2 A2 | B2 B2 A2*2 | G2 B2 A2 B2 | A2 A2 G2*2'), 60, 'Non allungare il mignolo da solo: sposta tutta la mano.', ORIG),
  sc('Sulla corda 2, al tasto 2, c’è un Mi. Dove ne trovi uno più grave?', ['Sulla corda 4 a vuoto', 'Sulla corda 3 a vuoto', 'Sulla corda 1 a vuoto'],
    'Si chiamano Mi tutti e due, ma quello della corda 4 è molto più grave.'),
  ab('Dove si trova ogni nota?', [['Re', 'corda 2 a vuoto'], ['Do', 'corda 3, tasto 3'], ['Fa', 'corda 2, tasto 3'], ['Si', 'corda 1, tasto 4']]),
  su('Tutte e quattro le corde', mel('E1 G1 A1 C2 | D2 F2 G2 B2 | B2 G2 F2 D2 | C2 A1 G1 E1'), 60, 'Due note per corda, dalla più grave alla più acuta e ritorno.', ORIG),
  sp('Un gioco per le note', [
    'Finita la lezione, apri <b>Allenati</b> e cerca “Trova sul manico” fra i giochi veloci. Scegli <b>Basso</b>.',
    'Sessanta secondi, senza strumento. Le note sono proprio queste.'])
] },

{ id: 'due-melodie', titolo: 'Due melodie', passi: [
  sp('Anche il basso canta', [
    'Una <b>melodia</b> è una fila di note che puoi cantare. Di solito non tocca al basso, ma è un ottimo modo per imparare le note.',
    '“Fra Martino” è un <b>canone</b> popolare: più voci cantano la stessa melodia, partendo una dopo l’altra.'], { audio: son(MART1, 104) }),
  su('Fra Martino, prima parte', mel(MART1), 66, 'Ogni pezzetto si suona due volte.', MART),
  sc('Così finisce Fra Martino. Quali note leggi?', ['Do, Sol, Do', 'Do, Fa, Do', 'Si, Sol, Si'],
    'Corda 3 al tasto 3, corda 4 al tasto 3, di nuovo corda 3 al tasto 3.', tabMuta('C2 G1 C2*2')),
  su('Fra Martino, seconda parte', mel(MART2), 56, 'Le prime quattro note sono crome. Nel finale il mignolo salta dalla corda 3 alla 4, sempre al tasto 3.', MART),
  sp('Un punto accanto', [
    'Il <b>punto</b> accanto a una nota la allunga della metà. Questa semiminima dura un battito e mezzo.',
    'La croma da sola, senza barra, ha una codina e dura il mezzo battito che resta.'], { ...rit(['q.', 'e', 'h']), audio: son('E2*1.5 D2*.5 D2*2 | E2*1.5 D2*.5 D2*2', 70, { clic: true }) }),
  ri('Batti due volte: lunga, corta, più lunga', ['q.', 'e', 'h', 'q.', 'e', 'h'], 66, 'Un battito e mezzo, mezzo battito, due battiti.'),
  su('Inno alla gioia, prima frase', mel(GIOIA1), 62, 'Se sbagli, riprendi da lì, non dall’inizio.', BEET),
  su('Inno alla gioia, seconda frase', mel(GIOIA2), 62, 'È quasi uguale alla prima: cambiano solo le ultime tre note.', BEET),
  sc('Senti la seconda frase dell’Inno alla gioia. Su quale nota finisce?', ['Do', 'Re', 'Sol'],
    'La prima frase si ferma sul Re, la seconda si riposa sul Do.', { audio: son(GIOIA2, 112) })
] }
] },

/* ───────────────────────── 4. LE PRIME LINEE ───────────────────────── */
{ id: 'prime-linee', titolo: 'Le prime linee', desc: 'La fondamentale, il giro di Do, la cassa, il rock e la quinta', livello: 'base', lezioni: [

{ id: 'fondamentale', titolo: 'La fondamentale', passi: [
  sp('La nota che dà il nome', [
    'Un accordo è fatto di tre o più note diverse. La nota che gli dà il nome è la <b>fondamentale</b>.',
    'Accordo di Do: la fondamentale è Do. Accordo di Sol: la fondamentale è Sol.',
    'La fila di note che suona il basso si chiama <b>linea di basso</b>. La più semplice: una fondamentale dopo l’altra.'], { audio: banda({ b: 'C2*4 G1*4', a: 'C*4 G*4', bpm: 80 }) }),
  sc('Qual è la fondamentale dell’accordo di Fa?', ['Fa', 'Do', 'La'],
    'È la nota che dà il nome all’accordo.'),
  sc('In uno di questi ascolti il basso suona la fondamentale. Quale?', [{ audio: banda({ b: 'C2*2 C2*2', a: 'C*4', bpm: 76 }) }, { audio: banda({ b: '3.4.4*2 3.4.4*2', a: 'C*4', bpm: 76 }) }],
    'Nell’altro il basso è un tasto più avanti, e litiga con l’accordo.'),
  sp('La “m” sta per minore', [
    'A molti gli accordi <b>maggiori</b> sembrano più luminosi, i <b>minori</b> più scuri. Senti prima La maggiore, poi La minore.',
    'La maggiore si scrive <b>La</b>. La minore si scrive <b>Lam</b>. Per tutti e due la fondamentale è La.'], { audio: banda({ b: 'A1*4 A1*4', a: 'A*4 Am*4', bpm: 84 }) }),
  sc('Sul foglio c’è scritto Rem. Quale nota suoni per prima?', ['Re', 'Mi', 'La'],
    'La “m” dice solo che l’accordo è minore: la fondamentale è Re.'),
  ab('Dove si trova la fondamentale di ogni accordo?', [['Do', 'corda 3, tasto 3'], ['Lam', 'corda 3 a vuoto'], ['Rem', 'corda 2 a vuoto'], ['Sol', 'corda 4, tasto 3']]),
  ma('Tocca le fondamentali di Do, Lam, Fa e Sol, sulle corde 3 e 4', [[3, 3], [3, 0], [4, 1], [4, 3]], 'Do e La sono sulla corda 3, Fa e Sol sulla corda 4.'),
  su('Una fondamentale ogni due battiti', mel('C2*2 A1*2 | F1*2 G1*2 | C2*2 A1*2 | G1*2 C2*2'), 60, 'Ogni nota dura due battiti pieni, fino a quella dopo.', ORIG),
  pr('Sotto gli accordi', [
    'Premi <b>Ascolta</b>: dopo quattro clic senti Do, Lam, Fa e Sol, quattro battiti l’uno, due volte.',
    'Suona la fondamentale sull’“uno” e lasciala durare. Ripeti finché vuoi.'],
    ['Il basso e l’accordo cambiano nello stesso momento.'],
    ['Aspettare di sentire l’accordo nuovo prima di muoverti: guarda già la nota che arriva.'], 90, { audio: banda({ a: 'C*4 Am*4 F*4 G*4 C*4 Am*4 F*4 G*4', bpm: 100, clic: true }) })
] },

{ id: 'giro-di-do', titolo: 'Il giro di Do', passi: [
  sp('Quattro accordi in cerchio', [
    'Un <b>giro</b> è una fila di accordi che si ripete. Il <b>giro di Do</b> è: Do, Lam, Rem, Sol7. Moltissime canzoni italiane degli anni Sessanta girano così.',
    'Sol7 si legge “Sol settima”. La <b>settima</b> è una nota in più, che lascia la frase in sospeso. Per te non cambia niente: la fondamentale è Sol.'], { audio: banda({ b: 'C2*2 C2*2 | A1*2 A1*2 | D2*2 D2*2 | G1*2 G1*2 | C2*4', a: 'C*4 Am*4 Dm*4 G7*4 C*4', bpm: 96 }) }),
  or('Metti in ordine il giro di Do', ['Do', 'Lam', 'Rem', 'Sol7'],
    { perche: 'Sol7 sta alla fine perché chiede di ricominciare da Do.' }),
  ma('Tocca le fondamentali del giro: Do, La, Re a vuoto, Sol sulla corda 4', [[3, 3], [3, 0], [2, 0], [4, 3]], 'Corda 3 al tasto 3, corda 3 a vuoto, corda 2 a vuoto, corda 4 al tasto 3.'),
  su('Due note per accordo', mel('C2*2 C2*2 | A1*2 A1*2 | D2*2 D2*2 | G1*2 G1*2'), 66, 'Fra Sol e Do il mignolo resta al tasto 3 e cambia solo corda.', ORIG),
  sc('Quale accordo del giro chiede di tornare a Do?', ['Sol7', 'Lam', 'Rem'],
    'La settima lascia la frase in sospeso, e Do la chiude.'),
  pr('Guarda avanti', [
    'Quattro note per accordo, una per clic: Do, La, Re, Sol. Poi da capo.',
    'Mentre suoni il “quattro”, pensa già alla nota che viene.'],
    ['La nota nuova cade sull’“uno”, senza esitare.'],
    ['Fermarti prima del cambio: meglio più lento, ma senza buchi.', 'Accelerare sulle corde a vuoto perché sono facili.'], 90, { metro: { bpm: 60, bar: 4 } }),
  su('Quattro note per accordo', mel('C2 C2 C2 C2 | A1 A1 A1 A1 | D2 D2 D2 D2 | G1 G1 G1 G1'), 70, 'La prima di ogni battuta un po’ più decisa delle altre.', ORIG),
  pr('La band aspetta te', [
    'Premi <b>Ascolta</b>: quattro clic, poi batteria e accordi, il giro due volte. Il basso non c’è, lo suoni tu.',
    'Comincia con una nota per battuta. Quando va, passa a due.'],
    ['Al secondo giro sai sempre dove sei.'],
    ['Smettere al primo errore: salta la nota e rientra sull’“uno” dopo.'], 90, { audio: banda({ a: 'C*4 Am*4 Dm*4 G7*4 C*4 Am*4 Dm*4 G7*4', p: PIANO, bpm: 100, clic: true }) }),
  sp('Una band sempre pronta', [
    'Finita la lezione, apri <b>Strumenti</b> e poi <b>Basi musicali</b>. Come giro di accordi scegli “Giro di Do”, come tonalità “Do maggiore”.',
    'In fondo ci sono tre pulsanti: Batteria, Basso e Accordi. Spegni <b>Basso</b>: adesso tocca a te.',
    'Rallenta con −5. Lo schermo mostra l’accordo di adesso e quello che viene.'])
] },

{ id: 'con-la-cassa', titolo: 'Insieme alla cassa', passi: [
  sp('Una coppia fissa', [
    'La batteria ha tre suoni principali: la cassa, che è grave; il <b>rullante</b>, che è secco; il <b>charleston</b>, due piatti che tengono il passo.',
    'Cassa e basso suonano spesso <b>nello stesso momento</b>. Quando ci riescono, sembrano un suono solo.'], { ...gri(PIANO), audio: banda({ b: 'E1*2 E1*2 | E1*2 E1*2', p: PIANO, bpm: 84 }) }),
  sc('Su quali battiti cade la cassa?', ['Uno e tre', 'Due e quattro', 'Su tutti e quattro'],
    'I due quadrati pieni della cassa stanno sopra l’1 e il 3.', { ...gri({ r: '..x...x.', g: 'x...x...' }), audio: banda({ p: { r: '..x...x.', g: 'x...x...' }, battiti: 8, bpm: 84 }) }),
  { t: 'batteria', d: 'Ora la batteria la suoni tu: cassa e rullante', pista: { r: '..x...x.', g: 'x...x...' }, per: 2, bar: 4, bpm: 70, giri: 2, perche: 'Cassa sull’uno e sul tre, rullante sul due e sul quattro.' },
  sc('In quale ascolto il basso va insieme alla cassa?', [{ audio: banda({ b: 'E1*2 E1*2 | E1*2 E1*2', p: { g: 'x...x...' }, bpm: 88 }) }, { audio: banda({ b: '- E1*1.5 E1*1.5 | - E1*1.5 E1*1.5', p: { g: 'x...x...' }, bpm: 88 }) }],
    'Ogni nota comincia insieme a un colpo; nell’altro cassa e basso si rincorrono.'),
  pr('Tu e la cassa', [
    'Premi <b>Ascolta</b>: quattro clic, poi solo la batteria. Suona il Mi a vuoto insieme a ogni colpo di cassa: uno e tre.',
    'Non guardare le mani: ascolta la cassa.'],
    ['Quando siete insieme, la cassa sembra sparire dentro la tua nota.'],
    ['Seguire il rullante: è il suono secco, sul due e sul quattro.'], 90, { audio: banda({ p: PIANO, battiti: 24, bpm: 80, clic: true }) }),
  sp('Un colpo in più', [
    'Spesso la cassa aggiunge un colpo fra il due e il tre, sulla “e” del due.',
    'Il basso fa lo stesso: una nota da un battito e mezzo, una da mezzo, una da due.'], { ...gri({ r: '..x...x.', g: 'x..xx...' }), audio: banda({ b: 'E1*1.5 E1*.5 E1*2 | E1*1.5 E1*.5 E1*2', p: POP, bpm: 80 }) }),
  ri('Batti la cassa: uno, poi “e” del due, poi tre', ['q.', 'e', 'h'], 70, 'La nota breve sta attaccata al tre, come una spinta.'),
  su('Con la spinta', mel('E1*1.5 E1*.5 E1*2 | G1*1.5 G1*.5 G1*2 | A1*1.5 A1*.5 A1*2 | E1*1.5 E1*.5 E1*2'), 66, 'Lunga, corta, più lunga: sempre uguale, cambia solo la nota.', ORIG),
  su('Rock in Mi', mel(`${'E1*.5 '.repeat(8)}| ${'G1*.5 '.repeat(8)}| ${'A1*.5 '.repeat(8)}| E1*4`), 60, 'Nel <b>rock</b> il basso ripete spesso la fondamentale in crome, tutte uguali. Indice e medio, senza correre.', ORIG),
  sc('Quale basso va in crome, come nel rock?', [{ audio: banda({ b: 'A1*.5 '.repeat(8), p: PIANO, bpm: 100 }) }, { audio: banda({ b: 'A1*2 A1*2', p: PIANO, bpm: 100 }) }],
    'Due note per battito, tutte della stessa lunghezza.')
] },

{ id: 'quinta', titolo: 'Fondamentale e quinta', passi: [
  sp('La compagna fedele', [
    'Parti dalla fondamentale e conta cinque nomi: Do, Re, Mi, Fa, <b>Sol</b>. Il Sol è la <b>quinta</b> di Do.',
    'La quinta sta in quasi tutti gli accordi, maggiori e minori. Per questo dopo la fondamentale è la nota più sicura.'], { audio: banda({ b: 'C2*2 G2*2 | C2*2 G2*2', a: 'C*4 C*4', bpm: 88 }) }),
  or('Conta cinque nomi partendo da Re: l’ultimo è la sua quinta', ['Re', 'Mi', 'Fa', 'Sol', 'La'],
    { perche: 'La quinta di Re è La.' }),
  sp('Una forma sola', [
    'Sul manico la quinta è sempre lì: <b>una corda più sottile, due tasti più avanti</b>. Dito 1 sulla fondamentale, dito 4 sulla quinta.',
    'Se la fondamentale è a vuoto, la quinta è al tasto 2 della corda accanto.',
    'Nel disegno, Sol e la sua quinta, Re.'], { ...punti([[4, 3, 1], [3, 5, 4]], 5), audio: son('4.3.1*2 3.5.4*2 | 4.3.1*2 3.5.4*2', 88) }),
  ma('Do è sulla corda 3, tasto 3. Tocca la sua quinta', [[2, 5]], 'Una corda più sottile e due tasti più avanti: corda 2, tasto 5, un Sol.', 5),
  ma('La è la corda 3 a vuoto. Tocca la sua quinta', [[2, 2]], 'Una corda più sottile, tasto 2: è il Mi.'),
  su('Il giro di Do con le quinte', mel('3.3.1*2 2.5.4*2 | 3.0.0*2 2.2.2*2 | 2.0.0*2 1.2.2*2 | 4.3.1*2 3.5.4*2'), 62, 'Per Do e per Sol la mano si sposta avanti: dito 1 al tasto 3, dito 4 al tasto 5.', ORIG),
  sc('In quale ascolto il basso alterna fondamentale e quinta?', [{ audio: son('A1 E2 A1 E2', 88) }, { audio: son('A1 A1 A1 A1', 88) }],
    'Senti due note diverse che si danno il cambio.'),
  su('Rock in La', mel('A1*1.5 A1*.5 E2*2 | D2*1.5 D2*.5 1.2.2*2 | E1*1.5 E1*.5 B1*2 | A1*4'), 66, 'Il ritmo della cassa, con la quinta sul tre. Le fondamentali sono tutte a vuoto, le quinte tutte al tasto 2.', ORIG),
  sc('Qual è la quinta di Sol?', ['Re', 'Si', 'Fa'],
    'Sol, La, Si, Do, Re: il quinto nome è Re.'),
  pr('Scegli tu', [
    'Premi <b>Ascolta</b>: quattro clic, poi il giro di Do due volte, senza basso.',
    'Fondamentale sull’“uno”, quinta sul “tre”. Se una quinta non arriva in tempo, ripeti la fondamentale.'],
    ['L’“uno” è sempre la fondamentale, anche se il resto non è perfetto.'],
    ['Suonare la quinta sull’“uno”: l’accordo sembra spostato.'], 90, { audio: banda({ a: 'C*4 Am*4 Dm*4 G7*4 C*4 Am*4 Dm*4 G7*4', p: POP, bpm: 98, clic: true }) })
] }
] },

/* ───────────────────────── 5. MUOVERSI ───────────────────────── */
{ id: 'muoversi', titolo: 'Muoversi sul manico', desc: 'L’ottava, la scala maggiore, le note di passaggio e la chiave di fa', livello: 'avanzato', lezioni: [

{ id: 'ottava', titolo: 'L’ottava', passi: [
  sp('Stesso nome, più acuto', [
    'La distanza fra una nota e la successiva con lo stesso nome si chiama <b>ottava</b>. Senti due Sol, uno grave e uno acuto.',
    'La forma è facile: <b>due corde più sottile, due tasti più avanti</b>. Dito 1 sulla nota grave, dito 4 su quella acuta.'], { ...punti([[4, 3, 1], [2, 5, 4]], 5), audio: son('4.3.1*2 2.5.4*2 | 4.3.1*2 2.5.4*2', 88) }),
  ma('Il Fa grave è sulla corda 4, tasto 1. Tocca il Fa un’ottava sopra', [[2, 3]], 'Due corde più sottile e due tasti più avanti: corda 2, tasto 3.'),
  ma('Do è sulla corda 3, tasto 3. Tocca il Do un’ottava sopra', [[1, 5]], 'Dalla corda 3 alla 1, dal tasto 3 al 5.', 5),
  sc('Quale dei due è un salto di ottava?', [{ audio: son('4.3.1*2 2.5.4*2', 80) }, { audio: son('4.3.1*2 3.5.4*2', 80) }],
    'Le due note si fondono, perché hanno lo stesso nome; nell’altro la seconda è la quinta.'),
  pr('La corda in mezzo deve tacere', [
    'Suona il Sol grave con l’indice destro e il Sol acuto con il medio, a turno, una nota per clic.',
    'La corda 3 sta in mezzo e tende a ronzare. Lascia che il dito 1 sinistro, un po’ sdraiato, la sfiori senza premerla.'],
    ['Senti solo due Sol, nessun’altra nota.'],
    ['Alzare le dita dopo ogni nota: tieni la forma ferma.', 'Tenere il pollice destro lontano: appoggialo.'], 60, { metro: { bpm: 60, bar: 4 } }),
  su('Ottave ferme e in viaggio', im('4.3.1 2.5.4 4.3.1 2.5.4 | 4.1.1 2.3.4 4.1.1 2.3.4 | 3.0.0 1.2.2 3.0.0 1.2.2 | 3.3.1 1.5.4 3.3.1 1.5.4'), 64, 'Da Sol a Fa la mano scivola indietro di due tasti, senza cambiare forma. Il La grave è a vuoto: quello acuto è al tasto 2, dito 2.', ORIG),
  sp('Un passo da discoteca', [
    'Nella musica <b>disco</b> la cassa batte su tutti e quattro i battiti. Il basso spesso salta in ottave: nota grave sul battito, nota acuta sulla “e”.'], { audio: banda({ b: `${'3.0.0*.5 1.2.2*.5 '.repeat(4)}| ${'4.1.1*.5 2.3.4*.5 '.repeat(4)}| ${'3.3.1*.5 1.5.4*.5 '.repeat(4)}| ${'4.3.1*.5 2.5.4*.5 '.repeat(4)}`, a: 'Am*4 F*4 C*4 G*4', p: DISCO, bpm: 108 }) }),
  su('Ottave in crome', im(`${'3.0.0*.5 1.2.2*.5 '.repeat(4)}| ${'4.1.1*.5 2.3.4*.5 '.repeat(4)}| ${'3.3.1*.5 1.5.4*.5 '.repeat(4)}| ${'4.3.1*.5 2.5.4*.5 '.repeat(4)}`), 52, 'Indice sempre sulla nota grave, medio sempre su quella acuta. Parti lentissimo.', ORIG),
  sc('Dalla nota grave alla sua ottava, quante corde salti in mezzo?', ['Una', 'Nessuna', 'Due'],
    'Dalla corda 4 vai alla 2, dalla 3 alla 1: quella in mezzo resta zitta.')
] },

{ id: 'scala', titolo: 'La scala maggiore', passi: [
  sp('Otto note in fila', [
    'Una <b>scala</b> è una fila di note che sale o scende un gradino alla volta. La <b>scala di Do maggiore</b> è Do, Re, Mi, Fa, Sol, La, Si, Do.',
    'Per chi suona il basso è una riserva: moltissime linee pescano da qui.'], { fig: { k: 'gradi', note: ['C2', 'D2', 'E2', 'F2', 'G2', 'A2', 'B2', 'C3'] }, audio: son(SCALA_DO, 92) }),
  sp('Tutta sotto la mano', [
    'Qui la mano parte dal tasto 2, dove i tasti sono un po’ più stretti. Si usa <b>un dito per tasto</b>: 1 al tasto 2, 2 al 3, 3 al 4, 4 al 5.',
    'Non serve tenere giù tutte le dita insieme: lascia andare quelle che hanno già suonato.'], punti(forma(SCALA_DO), 5)),
  ma('Nella nuova posizione: tocca Do e Re sulla corda 3, poi Mi e Fa sulla corda 2', [[3, 3], [3, 5], [2, 2], [2, 3]], 'Do al tasto 3, Re al 5; poi Mi al 2 e Fa al 3.', 5),
  su('La scala di Do', mel(`${SCALA_DO} | ${indietro(SCALA_DO)}`), 58, 'In salita e in discesa. La mano resta ferma, si muovono solo le dita.', ORIG),
  sc('Nella posizione della scala, quale dito preme al tasto 5?', ['Il dito 4', 'Il dito 3', 'Il dito 2'],
    'La mano parte dal tasto 2 con il dito 1, quindi al tasto 5 arriva il mignolo.'),
  sp('La forma si sposta', [
    'Parti da Sol, corda 4 tasto 3, e fai gli stessi movimenti: è la <b>scala di Sol maggiore</b>.',
    'Al posto del Fa compare il <b>Fa♯</b>, si legge “Fa diesis”. Il <b>diesis</b> alza una nota di un tasto.'], { ...punti(forma(SCALA_SOL), 5), audio: son(SCALA_SOL, 92) }),
  su('La scala di Sol', mel(`${SCALA_SOL} | ${indietro(SCALA_SOL)}`), 58, 'Le stesse dita di prima, una corda più grossa.', ORIG),
  sc('Il Fa è sulla corda 4 al tasto 1. Dov’è il Fa♯?', ['Al tasto 2', 'Al tasto 3', 'A vuoto'],
    'Il diesis alza di un tasto: dall’1 si passa al 2.'),
  pr('La scala con il clic', [
    'Scala di Do, una nota per clic, su e giù senza fermarti in cima.',
    'Quando è pulita tre volte di fila, passa a quella di Sol.'],
    ['Il cambio di corda non si sente: le note hanno la stessa lunghezza.'],
    ['Correre in discesa.', 'Guardare solo la sinistra: ogni tanto chiudi gli occhi.'], 90, { metro: { bpm: 60, bar: 4 } })
] },

{ id: 'arpeggio-passaggio', titolo: 'Arpeggio e note di passaggio', passi: [
  sp('L’accordo, una nota alla volta', [
    'Dalla fondamentale conta tre nomi: Do, Re, <b>Mi</b>. Il Mi è la <b>terza</b> di Do. Fondamentale, terza e quinta fanno l’accordo.',
    'Se le suoni una dopo l’altra, fai un <b>arpeggio</b>. Qui, in cima, c’è anche l’ottava.'], { ...punti([[3, 3, 2], [2, 2, 1], [2, 5, 4], [1, 5, 4]], 5), audio: son('3.3.2 2.2.1 2.5.4 1.5.4 | 1.5.4 2.5.4 2.2.1 3.3.2', 88) }),
  ma('Tocca l’arpeggio di Do, nella posizione della scala: Do, Mi, Sol, Do', [[3, 3], [2, 2], [2, 5], [1, 5]], 'Fondamentale, terza, quinta e ottava.', 5),
  su('Arpeggi di Do e di Sol', mel('3.3.2 2.2.1 2.5.4 1.5.4 | 1.5.4 2.5.4 2.2.1 3.3.2 | 4.3.2 3.2.1 3.5.4 2.5.4 | 2.5.4 3.5.4 3.2.1 4.3.2'), 60, 'Fra quinta e ottava il mignolo passa alla corda accanto, allo stesso tasto.', ORIG),
  sp('Se l’accordo è minore', [
    'Cambia solo la terza: è <b>un tasto più indietro</b>. In La maggiore la terza è Do♯, in La minore è Do.',
    'Nel disegno c’è l’arpeggio di La minore: La, Do, Mi, La. Senti prima il maggiore, poi il minore.'], { ...punti([[3, 0, 0], [3, 3, 4], [2, 2, 2], [1, 2, 2]]), audio: son('A1 3.4.4 E2 A2 | A1 C2 E2 A2', 80) }),
  sc('Quale dei due arpeggi è minore?', [{ audio: son('A1 C2 E2 A2*2', 92) }, { audio: son('A1 3.4.4 E2 A2*2', 92) }],
    'La seconda nota, la terza, è un tasto più bassa: il suono è più scuro.'),
  sp('Note di passaggio', [
    'Per andare da una fondamentale all’altra puoi camminare sulle note in mezzo: sono <b>note di passaggio</b>. Da La a Re: La, <b>Si, Do</b>, Re.',
    'Mettile alla fine della battuta. Sull’“uno” arriva la fondamentale nuova.'], { audio: banda({ b: 'A1*2 B1 C2 | D2*4', a: 'Am*4 Dm*4', bpm: 84 }) }),
  or('Da Sol a Do: riempi la strada in salita', ['Sol', 'La', 'Si', 'Do'], { extra: ['Mi'],
    perche: 'La e Si sono le note di passaggio fra Sol e Do.' }),
  su('Il giro che cammina', mel('C2 C2 C2 B1 | A1 A1 B1 C2 | D2 C2 B1 A1 | G1 G1 A1 B1 | C2*4'), 66, 'Alla fine di ogni battuta le note portano a quella dopo: Si porta a La, Si e Do portano a Re.', ORIG),
  sc('In quale punto della battuta stanno meglio le note di passaggio?', ['Alla fine', 'Sull’“uno”', 'Al posto della fondamentale'],
    'L’“uno” è della fondamentale; il passaggio prepara quella che arriva.')
] },

{ id: 'chiave-di-fa', titolo: 'Leggere la chiave di fa', passi: [
  sp('Cinque righe', [
    'Il <b>pentagramma</b> è formato da cinque righe e quattro spazi, contati dal basso. Più una nota sta in alto, più è acuta.',
    'Il segno all’inizio è la <b>chiave di fa</b>. I due punti abbracciano la quarta riga: lì sta il <b>Fa</b>.',
    'Il gradino sotto è Mi, quello sopra è Sol.'], { ...pent(['E3', 'F3', 'G3'], { nomi: true, righi: true, evid: [1] }), audio: son('E2 F2 G2*2', 72) }),
  le('Parti dal Fa sulla quarta riga. Che nota è questa?', ['E3', 'F3', 'G3'], { opz: ['Mi', 'Fa', 'Sol', 'La'] }),
  sp('Le corde a vuoto', [
    'Il <b>Mi</b> della corda 4 sta sotto il pentagramma, su una piccola riga in più: un <b>taglio addizionale</b>.',
    'Il <b>La</b> è nel primo spazio, il <b>Re</b> sulla terza riga, il <b>Sol</b> nel quarto spazio.'], { ...pent(['E2', 'A2', 'D3', 'G3'], { nomi: true }), audio: son('E1 A1 D2 G2*2', 72) }),
  le('Quale corda a vuoto è?', ['E2', 'A2', 'D3', 'G3'], { opz: ['Mi', 'La', 'Re', 'Sol'] }),
  sp('Un’ottava sopra', [
    'Il basso è così grave che le sue note finirebbero quasi tutte sotto il pentagramma. Per comodità si scrivono <b>un’ottava sopra</b> a come suonano.',
    'Per te non cambia niente. Ma se un pianista legge la tua parte così com’è, suona un’ottava più in alto di te.']),
  sc('Una nota per basso, sul pentagramma, come è scritta?', ['Un’ottava più in alto di come suona', 'Un’ottava più in basso di come suona', 'Esattamente dove suona'],
    'Così quasi tutte le note stanno dentro le cinque righe.'),
  sp('Per gradini', [
    'Riga, spazio, riga, spazio: ogni passo è una nota della scala. Dal Mi grave si sale così.',
    'Le note sono quelle che già suoni sulle corde 4, 3 e 2.'], { ...pent(['E2', 'F2', 'G2', 'A2', 'B2', 'C3', 'D3', 'E3'], { nomi: true }), audio: son('E1 F1 G1 A1 B1 C2 D2 E2', 96) }),
  le('Conta i gradini da una corda a vuoto. Che nota è?', ['F2', 'G2', 'B2', 'C3']),
  sc('Quale tablatura corrisponde a queste note?', [{ fig: { k: 'tab', nomi: false, seq: mel('G1*2 B1*2 D2*2') } }, { fig: { k: 'tab', nomi: false, seq: mel('G1*2 C2*2 D2*2') } }],
    'Le tre note sono Sol, Si, Re: il Si è sulla corda 3 al tasto 2.', pent(['G2', 'B2', 'D3'])),
  pr('Leggi e suona', [
    'Leggi queste note e suonale sul basso, piano, dicendo i nomi. Se ti blocchi, parti dalla corda a vuoto più vicina.',
    'Poi premi <b>Ascolta</b> e confronta.'],
    ['Quello che hai suonato somiglia all’ascolto.'],
    ['Scrivere i nomi sotto: dopo un po’ leggi quelli e non le note.'], 90, { ...pent(['E2', 'G2', 'A2', 'C3', 'D3', 'C3', 'A2', 'E2']), audio: son('E1 G1 A1 C2 D2 C2 A1 E1', 76) })
] }
] },

/* ───────────────────────── 6. GLI STILI ───────────────────────── */
{ id: 'stili', titolo: 'Gli stili', desc: 'Blues, walking, pause e sincopi, il basso del Canone e una linea intera', livello: 'avanzato', lezioni: [

{ id: 'blues', titolo: 'Il blues di dodici battute', passi: [
  sp('Dodici battute, tre accordi', [
    'Il <b>blues</b> è nato fra gli afroamericani del Sud degli Stati Uniti, verso la fine dell’Ottocento.',
    'Di solito gira su dodici battute e tre accordi. Nel <b>blues in La</b> sono La7, Re7 e Mi7: le fondamentali sono tre corde a vuoto.'], { audio: banda({ b: GIRO_BL.map(k => BL[k]).join(' '), a: GIRO_BL.map(k => k + '*4').join(' '), p: SHUF, per: 3, bpm: 150 }) }),
  sp('La mappa', [
    'Battute da 1 a 4: <b>La7</b>. Battute 5 e 6: <b>Re7</b>. Battute 7 e 8: di nuovo La7.',
    'Le ultime quattro: <b>Mi7, Re7, La7, Mi7</b>. L’ultimo Mi7 è in sospeso, e fa ricominciare il giro.']),
  or('Blues in La: le ultime quattro battute, un accordo per battuta', ['Mi7', 'Re7', 'La7', 'Mi7'],
    { perche: 'Mi7 dà la spinta, Re7 scende, La7 riporta a casa e Mi7 fa ripartire.' }),
  sc('Blues in La: in quale battuta arriva Re7 per la prima volta?', ['Nella quinta', 'Nella terza', 'Nella nona'],
    'Prima ci sono quattro battute di La7.'),
  su('Blues in La, fondamentale e quinta', mel(GIRO_BL.map(k => BL[k]).join(' | ')), 72, 'Dodici battute, due note l’una. Conta le battute a voce, non solo i battiti.', 'Linea originale su un blues di dodici battute'),
  sp('Il dondolio', [
    'Nel blues le due metà del battito spesso non sono uguali: la prima è lunga, la seconda corta. È lo <b>shuffle</b>, si legge “sciaffol”.',
    'Immagina il battito diviso in tre parti: due alla prima nota, una alla seconda. Senti prima le crome uguali, poi lo shuffle.'], { audio: banda({ b: `${'A1*.5 '.repeat(8)}| ${'A1*2/3 A1*1/3 '.repeat(4)}`, bpm: 88 }) }),
  sc('Quale dei due è in shuffle?', [{ audio: banda({ b: `${'A1*2/3 A1*1/3 '.repeat(4)}`, p: { c: 'x.xx.xx.xx.x' }, per: 3, bpm: 88 }) }, { audio: banda({ b: 'A1*.5 '.repeat(8), p: { c: 'xxxxxxxx' }, bpm: 88 }) }],
    'Nello shuffle le note vanno a coppie: lunga e corta.'),
  pr('Lunga e corta', [
    'Corda 3 a vuoto. La nota lunga sul clic, quella corta poco prima del clic dopo.',
    'Aiutati con la voce: “tuum-ta, tuum-ta”. Quando dondola, prova le prime quattro battute del blues e poi le due di Re.'],
    ['Il ritmo dondola, ma la nota lunga cade sempre sul clic.'],
    ['Anticipare la nota corta: così le due metà tornano uguali.'], 90, { metro: { bpm: 70, bar: 4 }, audio: son('A1*2/3 A1*1/3 '.repeat(8), 76) }),
  sp('Un blues con la band', [
    'Finita la lezione, apri <b>Strumenti</b>, <b>Basi musicali</b>. Scegli lo stile “Shuffle”, il giro “Blues in dodici” e la tonalità “La maggiore”.',
    'Spegni <b>Basso</b> e suona tu: prima solo le fondamentali, poi con le quinte, poi in shuffle. La mappa è la stessa.'])
] },

{ id: 'walking', titolo: 'Il basso che cammina', passi: [
  sp('Quattro passi per battuta', [
    'Nel jazz il basso suona spesso una nota per battito, quasi sempre diversa dalla precedente. Si chiama <b>walking</b>, si legge “uòkin”: vuol dire camminare.',
    'Senti: gli accordi sono quelli del giro di Do.'], { audio: banda({ b: `${WALK.join(' | ')} | 3.3.4*4`, a: 'C*4 Am*4 Dm*4 G7*4 C*4', p: { c: 'x..x.xx..x.x' }, per: 3, bpm: 104 }) }),
  sp('La ricetta', [
    'Sull’“uno” la <b>fondamentale</b>. Sul due e sul tre, note dell’accordo o della scala.',
    'Sul quattro, una nota <b>vicina alla prossima fondamentale</b>: a uno o due tasti di distanza. È lei che ti tira verso l’accordo nuovo.']),
  sc('Nel walking, che cosa prepara la nota sul “quattro”?', ['La fondamentale che arriva', 'La fine del brano', 'Il colpo di cassa'],
    'Sta a uno o due tasti dalla fondamentale nuova, e ci scivola dentro.'),
  ma('Tocca Sol a vuoto, Sol♯ e La sulla corda 1', [[1, 0], [1, 1], [1, 2]], 'A vuoto, tasto 1, tasto 2: il Sol♯ sta giusto in mezzo.'),
  su('Da Do a La', mel(`${WALK[0]} | 1.2.2*4 | ${WALK[0]} | 1.2.2*4`), 62, 'Do, Mi, Sol: l’accordo. Poi il Sol♯ tira verso il La.', ORIG),
  su('Da La a Re, da Sol a Do', mel(`${WALK[1]} | 2.0.0*4 | ${WALK[3]} | 3.3.4*4`), 62, 'La linea scende per gradini fino al Re. Poi il Si porta al Do, un tasto più avanti.', ORIG),
  sc('Il prossimo accordo è Sol. Quale nota sul “quattro” ci arriva da un tasto sotto?', ['Fa♯', 'Mi', 'Do'],
    'Fa♯ sta un tasto prima del Sol.'),
  pr('Passi tutti uguali', [
    'Suona Re, Mi, Fa, Fa♯ sulla corda 2: a vuoto, tasto 2, tasto 3, tasto 4, dita 1, 2 e 4. Poi Sol a vuoto, quattro volte. E ricomincia.',
    'Ogni nota dura fino a quella dopo.'],
    ['Sembra una persona che cammina, non una che inciampa.'],
    ['Accorciare la nota sul “quattro” per prepararti al cambio.'], 60, { metro: { bpm: 66, bar: 4 }, ...tab(`${WALK[2]} | G2 G2 G2 G2`) }),
  su('Walking sul giro di Do', mel(`${WALK.join(' | ')} | 3.3.4*4`), 66, 'Quattro note per accordo. Sul Mi del terzo accordo usa il dito 1: la mano avanza di un tasto.', 'Linea originale sul giro di Do'),
  or('Dal Re al Sol, camminando', ['Re', 'Mi', 'Fa', 'Fa♯', 'Sol'],
    { perche: 'Due gradini della scala, poi un tasto alla volta fino al Sol.' })
] },

{ id: 'groove', titolo: 'Pause e sincopi', passi: [
  sp('Il silenzio fa ballare', [
    'Un <b>groove</b>, si legge “gruuv”, è un ritmo che fa venire voglia di muoversi. Lo fanno le note, e anche i silenzi.',
    'La <b>pausa</b> è un silenzio contato. Il segno sul due vale un battito, quello dopo il tre vale mezzo battito.'], { ...rit(['q', 'rq', 'e', 're', 'q']), audio: son('4.3.1 - 4.3.1*.5 -*.5 4.3.1', 70, { clic: true }) }),
  ri('Batti, e lascia vuoto il due', ['q', 'rq', 'e', 'e', 'q'], 70, 'Uno, silenzio, tre e, quattro.'),
  pr('Fermare la nota', [
    'Dito 1 sul Sol, corda 4 tasto 3. Suona, poi <b>allenta</b> il dito senza staccarlo dalla corda: la nota si spegne.',
    'Una nota sul clic, un clic di silenzio.'],
    ['Il silenzio è netto, senza ronzii.'],
    ['Staccare il dito dalla corda: la corda a vuoto si mette a suonare.'], 60, { metro: { bpm: 66, bar: 4 } }),
  sc('Come spegni una nota premuta?', ['Allento il dito senza staccarlo', 'Tolgo la mano dal manico', 'Premo più forte'],
    'Se il dito resta sulla corda, la corda non suona a vuoto.'),
  sp('La sincope', [
    'Una nota che comincia su una “e” e continua sopra il battito dopo è una <b>sincope</b>. Arriva prima di quando l’aspetti.',
    'Qui la seconda nota parte dopo il due e copre il tre. Contala così: tre crome, tre crome, due crome.'], { ...rit(['q.', 'q.', 'q']), audio: son('A1*1.5 A1*1.5 E2 | A1*1.5 A1*1.5 E2', 76, { clic: true }) }),
  ri('Batti: tre, tre, due', ['q.', 'q.', 'q'], 70, 'Il secondo colpo cade fra il due e il tre, il terzo sul quattro.'),
  sc('In quale ascolto c’è la sincope?', [{ audio: son('A1*1.5 A1*1.5 E2 | A1*1.5 A1*1.5 E2', 92, { clic: true }) }, { audio: son('A1*2 A1 E2 | A1*2 A1 E2', 92, { clic: true }) }],
    'La seconda nota cade fra due clic, non sopra.'),
  su('Tre, tre, due', mel('A1*1.5 A1*1.5 E2 | 4.3.1*1.5 4.3.1*1.5 3.5.4 | F1*1.5 F1*1.5 C2 | E1*1.5 E1*1.5 G1'), 66, 'Quasi sempre due volte la fondamentale e poi la quinta. Con “Suona insieme all’app” senti la sincope contro i clic.', ORIG),
  su('Le note del groove', mel('4.3.1 4.3.1 2.5.4*2 | 3.5.4 2.3.1 4.3.1*2 | 4.3.1 4.3.1 2.5.4*2 | 3.5.4 2.3.1 4.3.1*2'), 66, 'Prima solo le note: Sol, Sol, il Sol acuto, poi Re e Fa. La mano resta fra il tasto 3 e il 5.', ORIG),
  pr('Il groove, con i silenzi', [
    'Sull’uno Sol, corto. Sul due, Sol grave e Sol acuto. Sul tre <b>silenzio</b>. Sul quattro, Re e Fa.',
    'Ascoltalo prima, poi suonalo con il metronomo. Quando gira da solo, ferma il metronomo, premi Ascolta e suonaci sopra.'],
    ['Il silenzio sul tre si sente quanto le note.'],
    ['Riempire il tre per paura del vuoto.', 'Lasciar suonare il Sol acuto: allenta il dito.'], 120, { ...rit(['e', 're', 'e', 'e', 'rq', 'e', 'e']), metro: { bpm: 70, bar: 4 }, audio: banda({ b: '4.3.1*.5 -*.5 4.3.1*.5 2.5.4*.5 - 3.5.4*.5 2.3.1*.5 | '.repeat(4), p: FUNK, bpm: 84 }) })
] },

{ id: 'canone', titolo: 'Il Canone e una linea intera', passi: [
  sp('Otto note che girano', [
    'Johann Pachelbel, compositore e organista tedesco, visse dal 1653 al 1706. Nel suo Canone in Re tre violini si inseguono, e sotto il basso ripete sempre le stesse otto note.',
    'Sono: <b>Re, La, Si, Fa♯, Sol, Re, Sol, La</b>. Tornano quasi trenta volte.'], { audio: son(`${CANONE} | ${CANONE} | D2*4`, 72) }),
  or('Le prime quattro note del Canone', ['Re', 'La', 'Si', 'Fa♯'],
    { audio: son('2.0.0*2 3.0.0*2 3.2.2*2 4.2.1*2', 92), perche: 'Corda 2 a vuoto, corda 3 a vuoto, corda 3 al tasto 2, corda 4 al tasto 2.' }),
  su('Il basso del Canone', mel(`${CANONE} | ${CANONE} | D2*4`), 54, 'Una nota per battito, lunga e tranquilla. Nell’originale il Re prima del secondo Sol è più grave: qui, per stare comodi, sale invece di scendere.', PACH),
  sc('Il Canone ricomincia da Re. Quale nota viene subito prima, alla fine del giro?', ['La', 'Sol', 'Fa♯'],
    'Le ultime note sono Sol e La, poi si torna a Re.'),
  sp('Una linea tutta intera', [
    'Mettiamo insieme quello che sai. Gli accordi sono Sol, Re, Mim, Do; poi Sol, Re, Do, Sol.',
    'Sull’“uno” c’è la fondamentale, con il ritmo della cassa. Sul tre e sul quattro, terze, quinte e note di passaggio.'], { audio: banda({ b: LINEA, a: LINEA_AC, p: POP, bpm: 100 }) }),
  su('Una linea intera', mel(LINEA), 66, 'Otto battute. Impara una riga alla volta, poi uniscile.', 'Linea originale su quattro accordi'),
  sc('Nella battuta di Mim la linea fa Mi, Mi, Sol, Si. Perché il Si alla fine?', ['Porta al Do, un tasto più avanti', 'È la fondamentale di Mim', 'È la corda a vuoto più comoda'],
    'Il Si è la quinta di Mi e insieme una nota di passaggio verso il Do.'),
  pr('Tu e la band', [
    'Premi <b>Ascolta</b>: quattro clic, poi batteria e accordi, senza basso.',
    'Suona la linea. Se ti perdi, tieni solo le fondamentali sull’“uno”, e rientra quando vuoi.'],
    ['Arrivi al Sol finale insieme alla band.'],
    ['Tornare indietro a correggere: la band non aspetta.'], 120, { audio: banda({ a: LINEA_AC, p: POP, bpm: 98, clic: true }) }),
  sp('Da qui in avanti', [
    'In <b>Basi musicali</b> spegni il basso e inventa: fondamentale sull’“uno”, poi scegli tu fra quinta, ottava e note di passaggio. Prova il giro “Pop”.',
    'Ogni settimana scegli una canzone che ami, trova le fondamentali e suonale sopra. Poi ascolta che cosa fa in più il bassista.',
    'Quindici minuti quasi ogni giorno valgono più di due ore la domenica.'])
] }
] }
] });
}
