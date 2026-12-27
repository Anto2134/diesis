/* Batteria, livello avanzato: semicrome, altri stili, costruire un brano. Si suona sullo schermo con due o tre dita.
   Le griglie: c charleston, r rullante, g cassa. Negli ascolti (non sullo schermo) 'o' è un colpo pianissimo, 'X' un accento. */
{
const sp = (titolo, testo, altro) => ({ t: 'spiega', titolo, testo, ...altro });
const sc = (d, opz, perche, altro) => ({ t: 'scelta', d, opz, perche, ...altro });
const NOMI = { g: 'cassa', r: 'rullante', c: 'piatto' };
/* da griglia ad audio */
const suono = (pista, { per = 2, bar = 4, bpm = 80, giri = 2 } = {}) => {
  const n = Object.values(pista)[0].length, un = [...Array(n).keys()].map(i => { const l = ['c', 'r', 'g'].filter(k => pista[k] && pista[k][i] === 'x').map(k => NOMI[k]); return [l.length ? l : null, 1 / per]; });
  return { seq: Array(giri).fill(un).flat(), bpm };
};
/* come sopra, con la forza dei colpi: X forte, x normale, o pianissimo. I colpi di forza diversa nello stesso istante diventano voci di durata zero */
const FORZA = { X: 1, x: .75, o: .2 };
const suonoForza = (pista, { per = 4, bpm = 72, giri = 2 } = {}) => {
  const n = Object.values(pista)[0].length, un = [...Array(n).keys()].flatMap(i => {
    const l = ['c', 'r', 'g'].filter(k => pista[k] && pista[k][i] !== '.').map(k => [NOMI[k], FORZA[pista[k][i]]]);
    return l.length ? l.map(([k, f], j) => [k, j === l.length - 1 ? 1 / per : 0, f]) : [[null, 1 / per]];
  });
  return { seq: Array(giri).fill(un).flat(), bpm };
};
/* più griglie una dopo l'altra (stesso numero di suddivisioni) */
const inFila = (piste, o) => ({ seq: piste.flatMap(p => suono(p, { ...o, giri: 1 }).seq), bpm: o.bpm });
const gri = (pista, o = {}) => ({ k: 'griglia', pista, per: o.per || 2, bar: o.bar || 4 });
const vedi = (titolo, testo, pista, o) => sp(titolo, testo, { fig: gri(pista, o), audio: suono(pista, o) });
const su = (d, pista, bpm, altro) => ({ t: 'batteria', d, pista, bpm, ...altro });
const quale = (d, giusta, altre, perche, o) => sc(d, [giusta, ...altre].map(p => ({ audio: suono(p, o) })), perche);
const leggi = (d, giusta, altre, perche, o) => sc(d, [giusta, ...altre].map(p => ({ fig: gri(p, o) })), perche, { audio: suono(giusta, o) });
const pr = (titolo, testo, ok, errori, sec, bpm, altro) => ({ t: 'pratica', titolo, testo, ok, errori, sec, ...(bpm ? { metro: { bpm, bar: 4 } } : {}), ...altro });
const Q2 = { per: 4, bar: 2 }, Q4 = { per: 4, bar: 4 };

/* ritmi già noti, in crome */
const CH8 = { c: 'xxxxxxxx', r: '..x...x.', g: 'x...x...' }, DOPPIA = { c: 'xxxxxxxx', r: '..x...x.', g: 'x...xx..' }, DISCO = { c: '.x.x.x.x', r: '..x...x.', g: 'x.x.x.x.' };
const VALZ_R = { r: '..x.x.', g: 'x.....' }, STACCO = { c: 'xxxxxx..', r: '..x...xx', g: 'x...x...' };
/* griglie da sedici: charleston in crome o in semicrome, rullante su 2 e 4 */
const C_CR = 'x.x.x.x.x.x.x.x.', C_SE = 'xxxxxxxxxxxxxxxx', R24 = '....x.......x...';
const NORM = { c: C_CR, r: R24, g: 'x.......x.......' }, SEDICI = { c: C_SE, r: R24, g: 'x.......x.......' }, CASSE4 = { c: C_CR, r: R24, g: 'x...x...x...x...' };
const SINC = { c: C_CR, r: R24, g: 'x......x..x.....' }, TRE32 = { c: C_CR, r: R24, g: 'x..x..x.x..x..x.' };
const SCOPRI = { c: C_CR, r: R24, g: 'x..x....x.......' }, SCOPRI2 = { c: C_CR, r: R24, g: 'x......xx.......' };
/* stili */
const SEI = { c: 'xxxxxx', r: '...x..', g: 'x.....' }, SEI_B = { c: 'xxxxxx', r: '...x..', g: 'x....x' };
const FUNK = { c: 'xxxxxxxx', r: '..x...x.', g: 'xx...x..' }, FUNK4 = { c: C_CR, r: R24, g: 'x.x.......x.....' }, FUNK_S = { c: C_CR, r: R24, g: 'x.x....x..x.....' };
const DROP = { c: 'xxxxxxxx', r: '....x...', g: '....x...' }, DROP_L = { c: '.x.x.x.x', r: '....x...', g: '....x...' };
const BOSSA_G = 'x..xx..x', BOSSA_R = 'x..x..x...x..x..', BOSSA = { c: 'xxxxxxxxxxxxxxxx', r: BOSSA_R, g: BOSSA_G + BOSSA_G }, MARCIA = { r: 'x.xxx.x.', g: 'x...x...' };
/* stacchi */
const ST_DUE = { c: 'xxxx....', r: '..x.xxxx', g: 'x.......' }, ST_SEMI = { c: 'x.x.x.x.x.x.....', r: '....x.......xxxx', g: 'x.......x.......' }, ST_VUOTO = { c: 'xxxxxx..', r: '..x.....', g: 'x...x...' };
/* fantasmi */
const FANT = { c: C_CR, r: '....X..o.o..X...', g: 'x.......x.......' }, FANT_NO = { c: C_CR, r: '....X.......X...', g: 'x.......x.......' }, FANT_FORTI = { c: C_CR, r: '....X..X.X..X...', g: 'x.......x.......' };
const LEGGERO = { c: 'x.x.x.x.', r: '......x.', g: 'x.......' }, PIENO = { c: 'xxxxxxxx', r: '..x...x.', g: 'x.x.x.x.' };
/* colpi di charleston con distanze date in battiti */
const passi = (d, bpm = 84) => ({ audio: { seq: d.map(x => ['piatto', x]), bpm } });

Corsi.aggiungi({ id: 'batteria', unita: [

/* ───────────────────────── 1. SEMICROME ───────────────────────── */
{ id: 'semicrome', titolo: 'Quattro per battito', desc: 'Semicrome, colpi vuoti e cassa sincopata', livello: 'avanzato', lezioni: [
  { id: 'quattro-per-battito', titolo: 'Ta-ca-ta-ca', passi: [
    vedi('Dividere in quattro', ['Dividi ogni battito in quattro parti uguali: sono le <b>semicrome</b>. A voce fanno “ta-ca-ta-ca”.', 'Nella griglia il numero segna il primo colpo, i tre puntini gli altri.'], { c: 'xxxxxxxx' }, { ...Q2, bpm: 56, giri: 3 }),
    su('Semicrome, molto lente', { c: 'xxxxxxxx' }, 50, { ...Q2, giri: 3, testo: 'Alterna due dita sullo stesso tamburo: una, l’altra, una, l’altra.', perche: 'Quattro colpi uguali, e il primo cade insieme al clic.' }),
    sc('Quante semicrome stanno in un battito?', ['Quattro', 'Due', 'Tre'], 'Il doppio delle crome, che sono due per battito.'),
    quale('Quale charleston suona le semicrome?', { c: 'xxxxxxxx' }, [{ c: 'x.x.x.x.' }, { c: 'x...x...' }], 'È il più fitto: quattro colpi per ogni battito.', { ...Q2, bpm: 60 }),
    vedi('Il colpo vuoto', ['Un <b>colpo vuoto</b> si conta ma non si suona. La mano fa il gesto e si ferma prima di toccare.', 'Così il conteggio non si rompe. Qui tace l’ultimo dei quattro: “ta-ca-ta”, e un silenzio.'], { c: 'xxx.xxx.' }, { ...Q2, bpm: 56, giri: 3 }),
    su('Tre colpi e uno vuoto', { c: 'xxx.xxx.' }, 52, { ...Q2, giri: 3, perche: 'Il quarto colpo lo pensi e basta: il battito dopo arriva puntuale.' }),
    leggi('Quale griglia stai sentendo? La cassa segna i battiti', { c: 'x.xxx.xx', g: 'x...x...' }, [{ c: 'xxx.xxx.', g: 'x...x...' }, { c: 'xxxxxxxx', g: 'x...x...' }], 'Subito dopo la cassa c’è un colpo vuoto, poi due colpi vicini: “ta, ta-ca”.', { ...Q2, bpm: 60, giri: 3 }),
    su('Uno, vuoto, due vicini', { c: 'x.xxx.xx' }, 52, { ...Q2, giri: 3, testo: 'Dillo a voce: “ta… ta-ca, ta… ta-ca”.', perche: 'I due colpi vicini portano dritti al battito dopo.' }),
    { t: 'abbina', d: 'Abbina la griglia a come si dice', coppie: [['ta-ca-ta-ca', { fig: gri({ c: 'xxxx' }, { per: 4, bar: 1 }) }], ['ta-ca-ta, vuoto', { fig: gri({ c: 'xxx.' }, { per: 4, bar: 1 }) }], ['ta, vuoto, ta-ca', { fig: gri({ c: 'x.xx' }, { per: 4, bar: 1 }) }], ['ta, vuoto, ta, vuoto', { fig: gri({ c: 'x.x.' }, { per: 4, bar: 1 }) }]] }] },

  { id: 'sedicesimi', titolo: 'Sedicesimi sul charleston', passi: [
    vedi('Due nomi, stessa cosa', ['Le semicrome si chiamano anche <b>sedicesimi</b>: in quattro battiti ce ne stanno sedici.', 'Sul charleston fanno un tappeto fitto. Lo senti in molte canzoni lente.'], SEDICI, { ...Q4, bpm: 60 }),
    sc('Quanti sedicesimi ci sono in quattro battiti?', ['Sedici', 'Otto', 'Quattro'], 'Quattro per ogni battito.'),
    su('Charleston e cassa', { c: 'xxxxxxxx', g: 'x.......' }, 50, { ...Q2, giri: 3, testo: 'Due dita si alternano sul charleston, un altro dito suona la cassa sull’uno.', perche: 'Il charleston non si accorge della cassa.' }),
    su('Charleston e rullante', { c: 'xxxxxxxx', r: '....x...' }, 50, { ...Q2, giri: 3, perche: 'Il rullante cade insieme al primo colpo del due.' }),
    su('Tutto insieme', { c: 'xxxxxxxx', r: '....x...', g: 'x.......' }, 48, { ...Q2, giri: 4, testo: 'Cassa sull’uno, rullante sul due, charleston sempre.', perche: 'È il groove più famoso, con il charleston due volte più fitto.' }),
    leggi('Quale griglia corrisponde all’ascolto?', SEDICI, [NORM, { ...CASSE4, c: C_SE }], 'Charleston sempre pieno, cassa solo sull’1 e sul 3.', { ...Q4, bpm: 66 }),
    pr('Sulle cosce, a mani alterne', ['Semicrome sulle cosce: destra, sinistra, destra, sinistra. Il primo colpo di ogni gruppo cade sul clic.', 'Su una batteria vera, se il brano è lento suona una mano sola. Se è veloce le mani si alternano sul charleston.'], ['I colpi delle due mani si somigliano.', 'Le spalle restano basse.'], ['Stringere le mani. Se senti dolore al polso o al braccio, fermati.'], 45, 54),
    sc('Crome o semicrome sul charleston?', ['Crome', 'Semicrome'], 'Fra un battito e l’altro c’è un colpo solo.', { audio: suono(NORM, { ...Q4, bpm: 66 }) }),
    sc('Ascolta quanto è fitto il charleston: crome o semicrome?', ['Semicrome', 'Crome'], 'Fra un battito e l’altro ci sono tre colpi.', { audio: suono(SEDICI, { ...Q4, bpm: 66 }) })] },

  { id: 'cassa-sincopata', titolo: 'La cassa sincopata', passi: [
    vedi('Un colpo in anticipo', ['La <b>sincope</b> è un colpo che arriva fuori dal battito, dove non te lo aspetti.', 'Qui sul 3 la cassa non c’è: un colpo arriva appena prima, un altro poco dopo.'], SINC, { ...Q4, bpm: 63 }),
    sc('Quale battito resta senza cassa e senza rullante?', ['Il 3', 'L’1', 'Il 2'], 'La cassa suona nel quadretto prima del 3 e poco dopo: sul 3 c’è solo il charleston.', { fig: gri(SINC, Q4) }),
    su('Solo la cassa', { g: 'x......x..x.....' }, 56, { ...Q4, testo: 'Conta i numeri a voce. Il secondo colpo sta attaccato al 3, un attimo prima.', perche: 'Il numero lo dici tu, la cassa gli gira intorno.' }),
    su('Cassa e rullante', { r: R24, g: 'x......x..x.....' }, 54, { ...Q4, perche: 'Il rullante fermo sul 2 e sul 4 è il tuo punto d’appoggio.' }),
    su('Con il charleston in crome', SINC, 48, { ...Q4, testo: 'Il secondo colpo di cassa cade fra due colpi di charleston, da solo.', perche: 'Charleston regolare, cassa libera: tanti groove moderni sono fatti così.' }),
    quale('In quale ascolto la cassa è sincopata?', SINC, [NORM, CASSE4], 'Negli altri due la cassa cade solo sui battiti.', { ...Q4, bpm: 72 }),
    vedi('Tre, tre, due', ['Un’altra figura famosa: conta otto semicrome a gruppi di tre, tre e due. La cassa suona la prima di ogni gruppo.', 'La trovi in tanta musica da ballo latina e pop.'], { r: '....x...', g: 'x..x..x.' }, { ...Q2, bpm: 60, giri: 3 }),
    su('Tre, tre, due', { r: '....x...', g: 'x..x..x.' }, 50, { ...Q2, giri: 3, testo: 'A voce: “<b>uno</b> due tre, <b>uno</b> due tre, <b>uno</b> due”. La cassa suona ogni volta che dici uno.', perche: 'Tre colpi di cassa, e solo il primo cade su un battito.' }),
    leggi('Dove suona la cassa? Trova la griglia giusta', TRE32, [SINC, NORM], 'Sei colpi di cassa in un giro, a gruppi di tre, tre e due semicrome.', { ...Q4, bpm: 63 })] },

  { id: 'copiare-un-groove', titolo: 'Copiare un groove', passi: [
    sp('Un tamburo alla volta', ['Per copiare un groove segui un tamburo solo a ogni ascolto. Prima trova l’uno, poi il rullante, poi la cassa. Per ultimo il charleston.', 'Questo è il groove da scoprire. Ascoltalo due volte.'], { audio: suono(SCOPRI, { ...Q4, bpm: 69, giri: 3 }) }),
    { t: 'ordina', d: 'Come si copia un groove: metti in ordine', giusto: ['Trovo l’uno', 'Seguo il rullante', 'Seguo la cassa', 'Seguo il charleston'] },
    sc('Segui solo il rullante. Dove suona?', ['Sul 2 e sul 4', 'Sull’1 e sul 3', 'Su tutti i battiti'], 'Anche quando la cassa si sposta, il rullante di solito resta lì.', { audio: suono(SCOPRI, { ...Q4, bpm: 69 }) }),
    sc('Un giro solo: quanti colpi di cassa senti?', ['Tre', 'Due', 'Quattro'], 'Uno sull’1, uno appena prima del 2, uno sul 3.', { audio: suono({ r: R24, g: SCOPRI.g }, { ...Q4, bpm: 63, giri: 1 }) }),
    leggi('Quale griglia ha questa cassa?', { r: R24, g: 'x..x....x.......' }, [{ r: R24, g: 'x.......x.......' }, { r: R24, g: SCOPRI2.g }], 'La cassa in più sta nell’ultimo quadretto prima del 2: “bum… bu-ciac”.', { ...Q4, bpm: 63 }),
    su('Cassa e rullante', { r: R24, g: SCOPRI.g }, 54, { ...Q4, testo: 'La seconda cassa è attaccata al rullante: “bu-ciac”.', perche: 'Due colpi vicini, poi tanto spazio.' }),
    su('Il groove scoperto', SCOPRI, 48, { ...Q4, perche: 'L’hai smontato e rimontato: si impara così qualsiasi groove.' }),
    sc('Guarda la griglia: quale ascolto è?', [SCOPRI2, SCOPRI, NORM].map(p => ({ audio: suono(p, { ...Q4, bpm: 69 }) })), 'Le due casse vicine sono a metà del giro: una appena prima del 3, una sul 3.', { fig: gri(SCOPRI2, Q4) }),
    pr('Copia da una canzone vera', ['Metti una canzone che conosci. Trova l’uno e batti solo il rullante sulle cosce per un minuto.', 'Quando è facile, aggiungi la cassa con l’altra mano.'], ['Cominci a sentire la cassa separata dal resto.'], ['Voler sentire tutto insieme: un tamburo per volta.'], 90)] }
] },

/* ───────────────────────── 2. ALTRI STILI ───────────────────────── */
{ id: 'altri-stili', titolo: 'Altri stili', desc: 'Sei ottavi, funk, reggae, bossa nova e marcia', livello: 'avanzato', lezioni: [
  { id: 'sei-ottavi', titolo: 'In sei ottavi', passi: [
    vedi('Due gruppi da tre', ['La croma si chiama anche <b>ottavo</b>. In <b>sei ottavi</b> si contano sei crome, a gruppi di tre: “<b>uno</b> due tre <b>quattro</b> cinque sei”.', 'Nella griglia trovi 1 e 2: sono i due battiti grandi, dove comincia ogni gruppo. I puntini sono le altre crome.'], SEI, { per: 3, bar: 2, bpm: 56, giri: 3 }),
    su('Le sei crome', { c: 'xxxxxx' }, 54, { per: 3, bar: 2, giri: 3, testo: 'Conta fino a sei. Il clic suona quando dici uno e quando dici quattro.', perche: 'Sei colpi uguali, senza fermarsi fra un gruppo e l’altro.' }),
    su('Cassa sull’uno, rullante sul quattro', { r: '...x..', g: 'x.....' }, 56, { per: 3, bar: 2, giri: 3, perche: 'Fra un colpo e l’altro ci sono due crome vuote: contale.' }),
    sc('In sei ottavi conti fino a sei. Dove cade il rullante?', ['Sul quattro', 'Sul due', 'Sul sei'], 'Il quattro è l’inizio del secondo gruppo da tre.', { fig: gri(SEI, { per: 3, bar: 2 }) }),
    su('Tutto insieme', SEI, 50, { per: 3, bar: 2, giri: 3, perche: 'Dondola come una barca: lo trovi in molte canzoni lente.' }),
    sc('Quale ascolto è in sei ottavi?', [suono(SEI, { per: 3, bar: 2, bpm: 56, giri: 3 }), suono(CH8, { bpm: 84 }), suono(DISCO, { bpm: 100 })].map(audio => ({ audio })), 'I colpi del charleston vanno a gruppi di tre, uno con la cassa e uno con il rullante.'),
    vedi('Una spinta in più', ['Una <b>ballata</b> è una canzone lenta. Molte dondolano così.', 'Qui la cassa aggiunge un colpo sull’ultima croma, il sei: spinge verso il giro dopo.'], SEI_B, { per: 3, bar: 2, bpm: 56, giri: 3 }),
    su('Con la cassa anche sul sei', SEI_B, 48, { per: 3, bar: 2, giri: 3, testo: 'Le due casse vicine sono il sei e l’uno dopo: “bu-bum”.', perche: 'L’ultimo colpo di un giro si aggancia al primo del giro dopo.' }),
    sc('Quanti battiti grandi senti in un giro di sei ottavi?', ['Due', 'Tre', 'Sei'], 'Due, ognuno diviso in tre crome. Nel valzer invece i battiti sono tre.')] },

  { id: 'funk', titolo: 'Un funk semplice', passi: [
    vedi('Fare spazio', ['Il <b>funk</b>, si legge “fank”, è musica da ballo nata negli Stati Uniti negli anni Sessanta. Tutto ruota intorno all’uno.', 'Nel mezzo la cassa lascia dei vuoti: è lì che viene voglia di muoversi.'], FUNK, { bpm: 92 }),
    sc('Nel funk qual è il battito più importante?', ['L’uno', 'Il due', 'Il quattro'], 'In mezzo può succedere di tutto, ma sull’uno ci si ritrova.'),
    su('La cassa del funk', { g: 'xx...x..' }, 70, { testo: 'Due colpi subito, “uno e”. Poi aspetta la “e” del tre.', perche: 'Il 3 passa vuoto: la cassa arriva mezzo battito dopo.' }),
    su('Cassa e rullante', { r: '..x...x.', g: 'xx...x..' }, 68, { perche: 'Bum-bum, ciac, silenzio, bum, ciac.' }),
    su('Con il charleston', FUNK, 58, { perche: 'Le mani sono quelle del groove che conosci: è cambiata solo la cassa.' }),
    leggi('Quale griglia stai sentendo?', FUNK, [CH8, DOPPIA], 'Due casse subito all’inizio, e nessuna cassa sul 3.', { bpm: 84 }),
    vedi('Una semicroma cambia tutto', ['Aggiungi una cassa appena prima del 3. Ora ce n’è una prima e una dopo, ma sul 3 la cassa tace ancora.'], FUNK_S, { ...Q4, bpm: 72 }),
    su('Il funk con la semicroma', { r: R24, g: FUNK_S.g }, 52, { ...Q4, testo: 'Prima senza charleston: cassa e rullante, con calma.', perche: 'Quattro casse in un giro, e solo la prima cade su un battito.' }),
    su('Il funk completo', FUNK_S, 48, { ...Q4, testo: 'Se si inceppa, togli il charleston e torna all’esercizio prima.', perche: 'Lento e preciso vale più di veloce e confuso.' }),
    sc('In quale ascolto c’è una cassa appena prima del 3?', [FUNK_S, FUNK4, NORM].map(p => ({ audio: suono(p, { ...Q4, bpm: 72 }) })), 'È l’ascolto con quattro casse per giro invece di tre o due.')] },

  { id: 'reggae', titolo: 'Reggae', passi: [
    vedi('Il peso sul tre', ['Il <b>reggae</b> viene dalla Giamaica. Nel suo ritmo più famoso l’uno resta senza cassa: cassa e rullante cadono insieme sul 3.', 'Si chiama <b>one drop</b>, si legge “uan drop”: l’uno è “caduto via”.'], DROP, { bpm: 76 }),
    sc('Nel ritmo one drop su quale battito cade il colpo pesante?', ['Sul 3', 'Sull’1', 'Sul 4'], 'Cassa e rullante arrivano insieme sul 3, e solo lì.', { audio: suono(DROP, { bpm: 76 }) }),
    su('Il colpo doppio sul tre', { r: '....x...', g: '....x...' }, 72, { testo: 'Conta: uno, due, <b>tre</b>, quattro. Due dita nello stesso istante.', perche: 'Tre battiti di silenzio e un colpo solo: contare è tutto.' }),
    su('Aggiungi il charleston', DROP, 62, { testo: 'Sull’uno suona solo il charleston. Resisti alla tentazione della cassa.', perche: 'Il vuoto sull’uno è proprio il segno di questo ritmo.' }),
    quale('Quale ascolto è reggae?', DROP, [CH8, DISCO], 'Un solo colpo pesante per giro, tutto il resto è charleston.', { bpm: 80 }),
    vedi('Il charleston in levare', ['Nel reggae chitarra e tastiera suonano spesso in levare, sulle “e”.', 'Qui lo fa il charleston al posto loro. Il colpo pesante resta sul 3.'], DROP_L, { bpm: 80 }),
    su('Reggae in levare', DROP_L, 62, { testo: 'I numeri li conti, le “e” le suoni. Sul 3 il colpo doppio.', perche: 'Il 3 è l’unico numero che suona.' }),
    leggi('Quale griglia senti?', DROP_L, [DROP, DISCO], 'Charleston solo sulle “e”, cassa e rullante solo sul 3.', { bpm: 80 }),
    sc('Che cosa vuol dire one drop?', ['Che l’uno resta senza cassa', 'Che la cassa suona solo sull’uno', 'Che c’è un solo tamburo'], 'L’uno è stato lasciato cadere: il peso si sposta sul 3.')] },

  { id: 'bossa-marcia', titolo: 'Bossa nova e marcia', passi: [
    vedi('La bossa nova', ['La <b>bossa nova</b> è nata in Brasile alla fine degli anni Cinquanta. Si suona leggera, quasi sottovoce.', 'La cassa somiglia a un cuore che batte: “bum… bu-bum… bu-bum”. Questa è una versione semplificata.'], { c: 'xxxxxxxx', g: BOSSA_G }, { bpm: 110, giri: 3 }),
    su('Il cuore della bossa', { g: BOSSA_G }, 72, { testo: 'Uno. Poi la “e” del due con il tre. Poi la “e” del quattro, che porta all’uno.', perche: 'Il colpo corto si appoggia sempre a quello dopo.' }),
    su('Con il charleston', { c: 'xxxxxxxx', g: BOSSA_G }, 62, { perche: 'Il charleston resta uguale e leggero, sotto si muove la cassa.' }),
    vedi('Cinque colpi in due battute', ['Una <b>battuta</b> è un gruppo di battiti, da un uno al successivo. Qui le battute sono due, da quattro.', 'Il rullante fa tre colpi nella prima e due nella seconda. Su una batteria vera si usa la bacchetta sul bordo: fa un “toc” di legno.'], { r: BOSSA_R }, { bpm: 104, giri: 2 }),
    su('Il rullante della bossa', { r: BOSSA_R }, 72, { giri: 2, testo: 'Prima battuta: uno, “e” del due, quattro. Seconda: due, “e” del tre.', perche: 'Cinque colpi che tornano uguali ogni due battute.' }),
    sc('Quale ascolto è una bossa nova?', [suono(BOSSA, { bpm: 120, giri: 1 }), suono(CH8, { bpm: 110 }), suono(DROP, { bpm: 84 })].map(audio => ({ audio })), 'Cassa a battito di cuore, e rullante che cambia da una battuta all’altra.'),
    vedi('La marcia', ['La <b>marcia</b> serve a camminare insieme. Si conta in due, come i piedi: sinistra, destra.', 'Cassa a ogni passo. Il rullante fa “ta, ta-ca ta, ta”.'], MARCIA, { ...Q2, bpm: 72, giri: 3 }),
    su('A passo di marcia', MARCIA, 54, { ...Q2, giri: 3, testo: 'La cassa è il piede. Il rullante mette due colpi vicini appena prima del due.', perche: 'I due colpi vicini lanciano il passo dopo.' }),
    sc('In quanto si conta una marcia?', ['In due', 'In tre', 'In cinque'], 'Sinistra, destra: due passi e si ricomincia.'),
    { t: 'abbina', d: 'Abbina lo stile al suo segno particolare', coppie: [['Funk', 'Vuoti e sincopi, tutti insieme sull’uno'], ['Reggae', 'Il colpo pesante sul 3'], ['Bossa nova', 'La cassa come un cuore'], ['Marcia', 'Una cassa a ogni passo'], ['Sei ottavi', 'Due gruppi da tre crome']] }] }
] },

/* ───────────────────────── 3. COSTRUIRE ───────────────────────── */
{ id: 'costruire', titolo: 'Costruire un brano', desc: 'Forza dei colpi, stacchi, giri lunghi, tempo stabile', livello: 'avanzato', lezioni: [
  { id: 'colpi-fantasma', titolo: 'Accenti e colpi fantasma', passi: [
    sp('Forte e piano', ['Un <b>accento</b> è un colpo più forte degli altri. Bastano gli accenti a trasformare una fila di colpi in un ritmo.', 'Senti le stesse semicrome sul rullante: prima tutte uguali, poi con un accento ogni quattro.'], { audio: { seq: [...suonoForza({ r: 'xxxxxxxx' }, { giri: 1 }).seq, ...suonoForza({ r: 'XoooXooo' }, { giri: 2 }).seq], bpm: 66 } }),
    sc('In quale ascolto c’è un accento ogni quattro colpi?', ['XoooXooo', 'xxxxxxxx', 'XoXoXoXo'].map(r => ({ audio: suonoForza({ r }, { bpm: 60, giri: 2 }) })), 'Uno forte e tre piano, poi si ricomincia.'),
    sp('Il colpo fantasma', ['Il <b>colpo fantasma</b> è un colpo di rullante pianissimo, in mezzo a quelli forti. In inglese si dice ghost note.', 'Quasi non lo noti, ma se lo togli il groove sembra vuoto. Senti due giri senza e due con.'], { audio: { seq: [...suonoForza(FANT_NO).seq, ...suonoForza(FANT).seq], bpm: 76 } }),
    sc('Come si suona un colpo fantasma?', ['Pianissimo', 'Più forte degli altri', 'Non si suona, si conta'], 'Si sente appena. Il colpo che si conta e basta è quello vuoto.'),
    sc('In quale ascolto ci sono i colpi fantasma?', [FANT, FANT_NO, FANT_FORTI].map(p => ({ audio: suonoForza(p, { bpm: 72 }) })), 'Fra i due colpi forti di rullante ne senti due leggerissimi.'),
    su('I posti giusti', { r: '....x..x.x..x...', g: 'x.......x.......' }, 52, { ...Q4, testo: 'I fantasma sono i due colpi di rullante intorno al 3. Sullo schermo ogni tocco suona uguale: qui impari dove cadono.', perche: 'La forza la provi con le mani, sulle cosce o su un tamburo vero.' }),
    pr('Grande e piccolo', ['Una mano sulla coscia fa il rullante: colpo pieno sul 2 e sul 4, tocchi di un solo dito intorno al 3.', 'L’altra tiene le crome, sempre uguali.'], ['La differenza fra pieno e fantasma si sente a occhi chiusi.'], ['Fare i fantasma troppo forti: devono quasi sparire.', 'Rallentare nei tocchi piccoli.'], 60, 54),
    sc('Con la bacchetta, come si ottiene un colpo più piano?', ['Alzandola di meno', 'Stringendola forte', 'Rallentando il tempo'], 'Meno altezza, meno forza. Il tempo resta identico.'),
    { t: 'abbina', d: 'Abbina il colpo alla sua descrizione', coppie: [['Accento', 'Più forte degli altri'], ['Colpo fantasma', 'Suonato pianissimo'], ['Colpo vuoto', 'Contato ma non suonato']] }] },

  { id: 'stacchi-diversi', titolo: 'Stacchi diversi', passi: [
    vedi('Più lungo, più importante', ['Uno stacco può durare un battito, due, o una battuta intera. Più è lungo, più annuncia un grande cambio.', 'Questo occupa gli ultimi due battiti: il charleston tace, il rullante fa quattro crome.'], ST_DUE, { bpm: 84 }),
    su('Lo stacco di due battiti', ST_DUE, 60, { perche: 'Dopo la quarta croma si torna subito sull’uno.' }),
    vedi('In semicrome', ['Quattro semicrome di rullante sull’ultimo battito: “ta-ca-ta-ca”, e si riparte.'], ST_SEMI, { ...Q4, bpm: 69 }),
    su('Un battito di cassa, uno di stacco', { r: '....xxxx', g: 'x.......' }, 54, { ...Q2, giri: 3, testo: 'Per il rullante alterna due dita.', perche: 'Quattro colpi uguali dentro un solo battito.' }),
    su('Il giro con lo stacco in semicrome', ST_SEMI, 50, { ...Q4, testo: 'Dal charleston passi al rullante proprio sul 4.', perche: 'Le quattro semicrome riempiono il 4, né prima né dopo.' }),
    sc('Quanto dura questo stacco?', ['Due battiti', 'Un battito', 'Quattro battiti'], 'Il rullante riempie il 3 e il 4 con quattro crome.', { audio: suono(ST_DUE, { bpm: 80 }) }),
    vedi('Anche il silenzio è uno stacco', ['Puoi togliere invece di aggiungere. Qui sul 4 tace tutto, e l’uno dopo sembra ancora più forte.'], ST_VUOTO, { bpm: 88, giri: 3 }),
    su('Lo stacco vuoto', ST_VUOTO, 60, { testo: 'Sul 4 non toccare niente: contalo a voce.', perche: 'Il silenzio dura un battito esatto, come se lo suonassi.' }),
    leggi('Quale stacco stai sentendo?', ST_VUOTO, [ST_DUE, STACCO], 'Sull’ultimo battito non suona nessun tamburo.', { bpm: 80 }),
    sc('Finito lo stacco, che cosa conta di più?', ['Tornare sull’uno a tempo', 'Suonare più forte', 'Aggiungere altri colpi'], 'Uno stacco semplice che atterra sull’uno vale più di uno difficile che arriva tardi.')] },

  { id: 'quattro-battute', titolo: 'Giri di quattro battute', passi: [
    sp('Contare in grande', ['Moltissime canzoni vanno a gruppi di quattro battute. Spesso le prime tre sono uguali e nella quarta c’è lo stacco.', 'Per non perderti, al posto dell’uno di’ il numero della battuta: “<b>uno</b> due tre quattro, <b>due</b> due tre quattro…”.'], { audio: inFila([CH8, CH8, CH8, STACCO], { bpm: 104 }) }),
    sc('Conta le battute: in quale arriva lo stacco?', ['Nella quarta', 'Nella seconda', 'Nella prima'], 'Tre battute uguali, poi lo stacco che chiude il giro.', { audio: inFila([CH8, CH8, CH8, STACCO], { bpm: 104 }) }),
    su('Quattro battute in una riga', { r: '.x.x.x.x.x.x.xxx', g: 'x.x.x.x.x.x.x...' }, 80, { per: 1, giri: 1, testo: 'Attenzione: qui ogni quadretto è un battito intero. Sedici quadretti, quattro battute.', perche: 'Nell’ultima battuta il rullante suona sul 2, sul 3 e sul 4: è lo stacco.' }),
    su('Le ultime due battute', { c: 'xxxxxxxxxxxxxx..', r: '..x...x...x...xx', g: 'x...x...x...x...' }, 56, { giri: 2, testo: 'Una battuta normale, una con lo stacco. Due giri fanno quattro battute.', perche: 'Il charleston tace solo sull’ultimo 4, dove arriva lo stacco.' }),
    sp('La mappa di una canzone', ['La <b>strofa</b> racconta e cambia parole ogni volta. Il <b>ritornello</b> torna uguale ed è la parte che ricordi. Il <b>ponte</b>, se c’è, cambia aria una volta sola.', 'Chi suona la batteria segna i confini: leggero nella strofa, uno stacco, più pieno nel ritornello.'], { audio: inFila([LEGGERO, { c: 'x.x.....', r: '....xxxx', g: 'x.......' }, PIENO, PIENO], { bpm: 104 }) }),
    sc('Dove metteresti lo stacco più importante?', ['Prima del ritornello', 'A metà della strofa', 'Dopo ogni battito'], 'Lo stacco avvisa che sta per arrivare la parte più forte.'),
    { t: 'ordina', d: 'Dalla strofa al ritornello: metti in ordine', giusto: ['Ritmo leggero', 'Stacco', 'Ritmo pieno'] },
    quale('Quale ritmo è più pieno, da ritornello?', PIENO, [LEGGERO, { c: 'x...x...', g: 'x.......' }], 'Cassa su tutti i battiti, rullante su 2 e 4, charleston in crome.', { bpm: 100 }),
    pr('La mappa di una canzone vera', ['Metti una canzone che conosci e batti solo l’uno di ogni battuta, contando a gruppi di quattro.', 'Quando senti uno stacco, alza una mano. Subito dopo ascolta che cosa cambia.'], ['Di solito lo stacco arriva dove finisce il tuo gruppo di quattro.'], ['Perdere il conto e fermarsi: riparti dall’uno del ritornello.'], 120)] },

  { id: 'non-correre', titolo: 'Tempo stabile', passi: [
    sp('La distanza che non cambia', ['Tenere il <b>tempo</b> vuol dire lasciare sempre lo stesso spazio fra un battito e l’altro.', 'Di solito si corre negli stacchi e si rallenta suonando piano. Senti un tempo che scappa.'], passi([1, 1, 1, 1, .92, .85, .78, .72, .66, .6, .55, .5])),
    sc('Questo charleston tiene il tempo?', ['No, accelera', 'Sì, è regolare', 'No, rallenta'], 'Lo spazio fra i colpi si stringe sempre di più.', passi([1, .95, .88, .8, .72, .65, .58, .52, .47, .43])),
    sc('Ascolta bene: il tempo è stabile?', ['Sì, è regolare', 'No, accelera', 'No, rallenta'], 'Lo spazio fra un colpo e l’altro è sempre lo stesso.', passi([1, 1, 1, 1, 1, 1, 1, 1])),
    su('Lento come un orologio', { r: '.x.x', g: 'x.x.' }, 50, { per: 1, giri: 3, testo: 'Colpi lenti e pochi: è qui che si corre. Riempi il vuoto pensando le “e”.', perche: 'Più spazio c’è fra i colpi, più serve contare.' }),
    pr('Metà dei clic', ['Qui il clic suona solo sull’1 e sul 3. Batti le mani su tutti e quattro i battiti: il 2 e il 4 li metti tu.', 'Conta a voce: “<b>uno</b> due <b>tre</b> quattro”.'], ['Ogni clic cade insieme a un tuo colpo di mani.'], ['Aspettare il clic e inseguirlo: conta, e ci arrivi insieme.'], 60, null, { metro: { bpm: 40, bar: 2 } }),
    sc('Perché allenarsi con pochi clic?', ['Il tempo lo devi tenere tu', 'Si suona più veloce', 'Si riposano le orecchie'], 'Meno aiuti hai, più il conteggio diventa solido.'),
    su('Groove e stacco senza correre', { c: 'xxxxxxxxxxxx....', r: '..x...x...x.xxxx', g: 'x...x...x.......' }, 56, { giri: 2, testo: 'Due battute. Negli ultimi due battiti conta a voce: è lì che si scappa.', perche: 'Lo stacco dura due battiti esatti, come il groove che sostituisce.' }),
    sc('In quale momento è più facile correre?', ['Durante uno stacco', 'Durante i clic a vuoto', 'Quando si ascolta e basta'], 'I colpi più fitti mettono fretta: conta a voce proprio lì.'),
    pr('La prova del registratore', ['Registra un minuto di groove sulle cosce, senza clic: il registratore è in Suona.', 'Poi riascolta battendo il piede. Se alla fine il piede deve andare più svelto, hai corso.'], ['Il piede va alla stessa velocità dall’inizio alla fine.'], ['Giudicare mentre suoni: prima si suona, poi si ascolta.'], 90),
    sp('E adesso', ['Scegli un groove di questo corso e tienilo per una canzone intera, con uno stacco ogni quattro battute.', 'Per la tecnica delle bacchette e dei pedali serve una batteria vera e qualcuno che ti guardi suonare: qui hai allenato orecchio, ritmo e testa.'])] }
] }
] });
}
