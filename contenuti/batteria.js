/* Batteria, livello base. Si suona sullo schermo; dove serve si dice come si fa su una batteria vera.
   Le griglie: c charleston, r rullante, g cassa. Gli ascolti e le domande nascono dalle stesse griglie. */
{
const sp = (titolo, testo, altro) => ({ t: 'spiega', titolo, testo, ...altro });
const sc = (d, opz, perche, altro) => ({ t: 'scelta', d, opz, perche, ...altro });
const NOMI = { g: 'cassa', r: 'rullante', c: 'piatto' };
/* da griglia ad audio */
const suono = (pista, { per = 2, bar = 4, bpm = 80, giri = 2 } = {}) => {
  const n = Object.values(pista)[0].length, un = [...Array(n).keys()].map(i => { const l = ['c', 'r', 'g'].filter(k => pista[k] && pista[k][i] === 'x').map(k => NOMI[k]); return [l.length ? l : null, 1 / per]; });
  return { seq: Array(giri).fill(un).flat(), bpm };
};
const gri = (pista, o = {}) => ({ k: 'griglia', pista, per: o.per || 2, bar: o.bar || 4 });
const vedi = (titolo, testo, pista, o) => sp(titolo, testo, { fig: gri(pista, o), audio: suono(pista, o) });
const su = (d, pista, bpm, altro) => ({ t: 'batteria', d, pista, bpm, ...altro });
const quale = (d, giusta, altre, perche, o) => sc(d, [giusta, ...altre].map(p => ({ audio: suono(p, o) })), perche);
const leggi = (d, giusta, altre, perche, o) => sc(d, [giusta, ...altre].map(p => ({ fig: gri(p, o) })), perche, { audio: suono(giusta, o) });
const pr = (titolo, testo, ok, errori, sec, bpm, altro) => ({ t: 'pratica', titolo, testo, ok, errori, sec, ...(bpm ? { metro: { bpm, bar: 4 } } : {}), ...altro });

/* ritmi */
const CASSA4 = { g: 'x.x.x.x.' }, CASSA13 = { g: 'x...x...' }, RULL24 = { r: '..x...x.' };
const BASE = { r: '..x...x.', g: 'x...x...' };
const CH4 = { c: 'x.x.x.x.', r: '..x...x.', g: 'x...x...' }, CH8 = { c: 'xxxxxxxx', r: '..x...x.', g: 'x...x...' };
const DOPPIA = { c: 'xxxxxxxx', r: '..x...x.', g: 'x...xx..' }, SPOSTA = { c: 'xxxxxxxx', r: '..x...x.', g: 'x..xx...' }, DISCO = { c: '.x.x.x.x', r: '..x...x.', g: 'x.x.x.x.' };
const VALZER = { c: '..x.x.', g: 'x.....' }, VALZ_R = { r: '..x.x.', g: 'x.....' }, TERZ = { c: 'x.xx.xx.xx.x', r: '...x.....x..', g: 'x.....x.....' };
const STACCO = { c: 'xxxxxx..', r: '..x...xx', g: 'x...x...' };

Corsi.aggiungi({ id: 'batteria', unita: [
{ id: 'tre-suoni', titolo: 'Tre suoni bastano', desc: 'Cassa, rullante e il primo ritmo', livello: 'base', lezioni: [
  { id: 'cassa-rullante', titolo: 'Cassa e rullante', passi: [
    sp('Il cuore della batteria', ['La <b>cassa</b> è il tamburo più grande. Fa un suono grave: “bum”. Su una batteria vera si suona con il piede.', 'Il <b>rullante</b> è il tamburo davanti a chi suona. Fa un suono secco: “ciac”.'], { audio: { seq: [['cassa', 1], ['cassa', 1], [null, 1], ['rullante', 1], ['rullante', 1]], bpm: 80 } }),
    sc('Quale tamburo senti?', ['La cassa', 'Il rullante'], 'È il suono grave, “bum”.', { audio: { seq: [['cassa', 1], ['cassa', 1], ['cassa', 1]], bpm: 80 } }),
    sc('Quale tamburo suona in questo ascolto?', ['Il rullante', 'La cassa'], 'È il suono secco, “ciac”.', { audio: { seq: [['rullante', 1], ['rullante', 1], ['rullante', 1]], bpm: 80 } }),
    vedi('Come si legge la griglia', ['Ogni riga è un tamburo. Si legge da sinistra a destra: quadretto pieno, colpo; quadretto vuoto, niente.', 'I numeri sotto sono i <b>battiti</b>, il polso regolare della musica. Qui la cassa suona su tutti e quattro.'], CASSA4),
    su('Un colpo di cassa a ogni battito', CASSA4, 70, { testo: 'Senti prima quattro clic, poi tocca Cassa insieme al clic.', perche: 'Il clic e la cassa devono sembrare un colpo solo.' }),
    { t: 'ordina', d: 'Ascolta: in che ordine arrivano i tamburi?', giusto: ['Cassa', 'Cassa', 'Rullante'], audio: { seq: [['cassa', 1], ['cassa', 1], ['rullante', 1]], bpm: 75 } },
    { t: 'ordina', d: 'Metti in fila i quattro colpi che senti', giusto: ['Cassa', 'Rullante', 'Rullante', 'Cassa'], audio: { seq: [['cassa', 1], ['rullante', 1], ['rullante', 1], ['cassa', 1]], bpm: 75 } },
    su('Ora il rullante, a ogni battito', { r: 'x.x.x.x.' }, 70, { perche: 'Colpi uguali, alla stessa distanza.' })] },
  { id: 'due-e-quattro', titolo: 'Il due e il quattro', passi: [
    vedi('Il colpo che fa muovere la testa', ['In moltissime canzoni il rullante suona sul battito <b>2</b> e sul <b>4</b>.', 'Conta a voce: uno, <b>due</b>, tre, <b>quattro</b>.'], RULL24),
    leggi('Quale griglia corrisponde a quello che senti?', RULL24, [{ r: 'x...x...' }, { r: 'x.x.x.x.' }], 'Il rullante suona sul 2 e sul 4.'),
    su('Rullante sul due e sul quattro', RULL24, 72, { perche: 'Sull’uno e sul tre si aspetta: anche il silenzio va contato.' }),
    sc('Contando fino a quattro, dove suona di solito il rullante?', ['Sul 2 e sul 4', 'Sull’1 e sul 3', 'Solo sull’1'], 'Il 2 e il 4 sono i battiti in cui spesso il pubblico batte le mani.'),
    vedi('La cassa sull’uno e sul tre', ['La cassa di solito fa il contrario: suona sull’<b>1</b> e sul <b>3</b>.', 'Dà la partenza, il rullante risponde.'], CASSA13),
    su('Cassa sull’uno e sul tre', CASSA13, 72, { perche: 'La cassa arriva quando il rullante tace.' }),
    { t: 'abbina', d: 'Chi suona dove, di solito?', coppie: [['Battito 1', 'Prima cassa'], ['Battito 2', 'Primo rullante'], ['Battito 3', 'Seconda cassa'], ['Battito 4', 'Secondo rullante']] },
    quale('Quale ascolto ha il rullante sul 2 e sul 4?', RULL24, [{ r: 'x.x.x.x.' }, { r: 'xxxxxxxx' }], 'Due soli colpi per ogni giro di quattro, ben distanziati.')] },
  { id: 'primo-ritmo', titolo: 'Il primo ritmo', passi: [
    vedi('Bum, ciac, bum, ciac', ['Metti insieme cassa e rullante: è già un ritmo da canzone.', 'Un ritmo che si ripete così si chiama <b>groove</b>, si legge “gruv”.'], BASE),
    su('Il primo groove, piano', BASE, 60, { testo: 'Usa due dita: una per la cassa, una per il rullante.', perche: 'Cassa e rullante si alternano, senza fretta.' }),
    sc('Che cos’è un groove?', ['Un ritmo che si ripete', 'Un tamburo grande', 'Un colpo sbagliato'], 'Si ripete uguale e tiene in piedi la canzone.'),
    quale('Quale di questi è bum, ciac, bum, ciac?', BASE, [{ r: 'x...x...', g: '..x...x.' }, { r: '......x.', g: 'x.x.x...' }], 'Comincia la cassa e il rullante risponde ogni volta.'),
    su('Lo stesso groove, più veloce', BASE, 84, { perche: 'Più veloce non vuol dire più forte: dita leggere.' }),
    pr('Senza schermo', ['Metti giù il telefono. Mano destra sulla coscia per la cassa, mano sinistra sull’altra coscia per il rullante.', 'Fai bum, ciac, bum, ciac con i clic, contando a voce.'], ['Conti e batti insieme senza incepparti.'], ['Correre: se arrivi prima del clic, rallenta.'], 45, 70),
    { t: 'ordina', d: 'Il groove in quattro battiti: mettilo in ordine', giusto: ['Bum', 'Ciac', 'Bum', 'Ciac'] },
    leggi('Quale griglia è il primo groove?', BASE, [{ r: 'x...x...', g: '..x...x.' }, { r: '..x...x.', g: 'x.x.x.x.' }], 'Cassa sull’1 e sul 3, rullante sul 2 e sul 4.')] },
  { id: 'orecchio-tamburi', titolo: 'Riconoscere a orecchio', passi: [
    sp('Copiare con le orecchie', ['I batteristi imparano molto ascoltando. Trucco: canta il ritmo con “bum” e “ciac” prima di suonarlo.'], { audio: suono({ r: '..x...x.', g: 'x...x.x.' }) }),
    leggi('Quale griglia stai sentendo?', { r: '..x...x.', g: 'x.x.x.x.' }, [BASE, { r: 'x...x...', g: 'x.x.x.x.' }], 'La cassa non si ferma mai: suona su tutti e quattro.'),
    quale('In quale ascolto manca il rullante?', CASSA4, [BASE, { r: '..x...x.', g: 'x.x.x.x.' }], 'Si sente solo “bum”.'),
    su('Cassa su tutti i battiti, rullante su 2 e 4', { r: '..x...x.', g: 'x.x.x.x.' }, 70, { testo: 'Sul 2 e sul 4 tocca i due tamburi insieme.', perche: 'Due dita che scendono nello stesso istante.' }),
    sc('Quanti colpi di rullante senti?', ['Quattro', 'Due', 'Sei'], 'Sono due giri, con due colpi ciascuno.', { audio: suono(BASE) }),
    sc('I due tamburi suonano mai insieme in questo ascolto?', ['No, si alternano', 'Sì, sull’uno', 'Sì, sempre'], 'Dopo ogni bum arriva un ciac, mai nello stesso momento.', { audio: suono(BASE) }),
    su('Uno nuovo: due casse alla fine', { r: '..x...x.', g: 'x...x..x' }, 60, { testo: 'L’ultima cassa cade a metà fra il 4 e l’1.', perche: 'Quella cassa in più spinge verso il giro dopo.' }),
    leggi('Quale griglia ha la cassa in più alla fine?', { r: '..x...x.', g: 'x...x..x' }, [BASE, { r: '..x...x.', g: 'x.x.x...' }], 'L’ultimo quadretto, dopo il 4, è pieno.')] }
] },
{ id: 'charleston', titolo: 'Il charleston', desc: 'Il suono che tiene insieme tutto', livello: 'base', lezioni: [
  { id: 'tss', titolo: 'Il terzo suono', passi: [
    sp('Due piatti che si chiudono', ['Il <b>charleston</b> è fatto di due piatti uno sopra l’altro, che si aprono e chiudono con un pedale. In inglese si dice hi-hat.', 'Chiuso, fa un suono corto e acuto: “ts”.'], { audio: { seq: [['piatto', 1], ['piatto', 1], ['piatto', 1], ['piatto', 1]], bpm: 90 } }),
    { t: 'abbina', d: 'Abbina il suono al tamburo', coppie: [['Cassa', { audio: { seq: [['cassa', 1], ['cassa', 1]], bpm: 80 } }], ['Rullante', { audio: { seq: [['rullante', 1], ['rullante', 1]], bpm: 80 } }], ['Charleston', { audio: { seq: [['piatto', 1], ['piatto', 1]], bpm: 80 } }]] },
    su('Charleston su ogni battito', { c: 'x.x.x.x.' }, 76, { perche: 'È l’orologio del batterista.' }),
    vedi('Tre suoni insieme', ['Aggiungi il charleston al primo groove. Suona insieme alla cassa sull’1 e sul 3, insieme al rullante sul 2 e sul 4.'], CH4),
    sc('Sull’uno, quali tamburi suonano?', ['Cassa e charleston', 'Solo la cassa', 'Rullante e charleston'], 'Nella prima colonna sono pieni due quadretti.', { fig: gri(CH4) }),
    su('Il groove con il charleston', CH4, 60, { testo: 'Tre dita: destra sul charleston, sinistra su cassa e rullante.', perche: 'I colpi insieme devono sembrare uno solo.' }),
    quale('In quale ascolto c’è anche il charleston?', CH4, [BASE, CASSA4], 'Si sente il “ts” acuto sopra gli altri suoni.'),
    sc('Il charleston in inglese si chiama…', ['hi-hat', 'snare', 'groove'], 'Lo trovi scritto così in molti spartiti e programmi.')] },
  { id: 'uno-e-due-e', titolo: 'Uno e due e', passi: [
    vedi('Due colpi per battito', ['Dividi ogni battito in due parti uguali. Si conta “uno <b>e</b> due <b>e</b> tre <b>e</b> quattro <b>e</b>”.', 'Questi colpi, lunghi mezzo battito, si chiamano <b>crome</b>.'], { c: 'xxxxxxxx' }),
    su('Otto colpi di charleston', { c: 'xxxxxxxx' }, 66, { testo: 'Conta a voce: i numeri cadono sul clic, le “e” in mezzo.', perche: 'Le “e” stanno esattamente a metà fra due clic.' }),
    sc('Quante crome ci sono in quattro battiti?', ['Otto', 'Quattro', 'Sedici'], 'Due per ogni battito.'),
    quale('Quale charleston suona le crome?', { c: 'xxxxxxxx' }, [{ c: 'x.x.x.x.' }, { c: 'x...x...' }], 'È il più fitto: due colpi per ogni battito.'),
    vedi('Solo sulle “e”', ['Prova a sentire i colpi fra un battito e l’altro. Suonare lì si chiama <b>in levare</b>.'], { c: '.x.x.x.x', g: 'x.x.x.x.' }),
    leggi('Quale griglia ha il charleston in levare?', { c: '.x.x.x.x', g: 'x.x.x.x.' }, [{ c: 'x.x.x.x.', g: 'x.x.x.x.' }, { c: 'xxxxxxxx', g: 'x.x.x.x.' }], 'I quadretti pieni del charleston stanno solo sopra le “e”.'),
    su('Cassa sui numeri, charleston sulle “e”', { c: '.x.x.x.x', g: 'x.x.x.x.' }, 62, { perche: 'Bum, ts, bum, ts: si alternano come due passi.' }),
    { t: 'ordina', d: 'Come si contano due battiti di crome?', giusto: ['uno', 'e', 'due', 'e'] }] },
  { id: 'groove-rock', titolo: 'Il groove più famoso', passi: [
    vedi('Eccolo', ['Charleston in crome, cassa su 1 e 3, rullante su 2 e 4. È la base di un’infinità di canzoni pop e rock.'], CH8),
    leggi('Quale griglia è il groove con le crome?', CH8, [CH4, { c: 'xxxxxxxx', r: 'x...x...', g: '..x...x.' }], 'Charleston sempre pieno, cassa per prima.'),
    su('Prima solo charleston e rullante', { c: 'xxxxxxxx', r: '..x...x.' }, 60, { perche: 'Il charleston non si ferma quando arriva il rullante.' }),
    su('Poi charleston e cassa', { c: 'xxxxxxxx', g: 'x...x...' }, 60, { perche: 'Stessa cosa con la cassa: il “ts” continua.' }),
    su('Tutti e tre, molto lento', CH8, 54, { testo: 'Se si inceppa, torna ai due esercizi prima.', perche: 'Hai suonato il ritmo base di un batterista.' }),
    sc('Che cosa non si ferma mai in questo groove?', ['Il charleston', 'La cassa', 'Il rullante'], 'Otto colpi uguali, dall’inizio alla fine.', { audio: suono(CH8) }),
    pr('Con tutto il corpo', ['Mano destra: crome sulla coscia. Mano sinistra: 2 e 4 sull’altra coscia. Piede destro: 1 e 3 a terra.', 'Su una batteria vera i ruoli sono questi: destra charleston, sinistra rullante, piede cassa.'], ['La mano destra resta regolare anche quando entra il piede.'], ['Irrigidire le spalle: lasciale cadere.', 'Partire veloce. Se due arti si incollano, rallenta.'], 60, 56),
    su('Un po’ più su', CH8, 68, { perche: 'Aumenta di poco alla volta, solo quando è pulito.' })] },
  { id: 'cassa-mobile', titolo: 'La cassa si muove', passi: [
    vedi('Una cassa in più', ['Mani uguali a prima. La cassa aggiunge un colpo sulla “e” dopo il 3: “bum… bum-bum”.'], DOPPIA),
    su('Solo la cassa: uno, tre e', { g: 'x...xx..' }, 66, { perche: 'Un colpo da solo, poi due vicini.' }),
    su('Con charleston e rullante', DOPPIA, 54, { perche: 'Le mani non si accorgono di quello che fa la cassa.' }),
    leggi('Quale griglia senti?', SPOSTA, [DOPPIA, CH8], 'La cassa arriva in anticipo: suona sulla “e” del 2 e poi sul 3.'),
    quale('In quale ascolto la cassa fa “bum… bum-bum”?', DOPPIA, [CH8, { c: 'xxxxxxxx', r: '..x...x.', g: 'x.......' }], 'Dopo il 3 arriva subito un’altra cassa.'),
    sc('Che cosa cambia fra i due groove di questa lezione?', ['Solo la cassa', 'Solo il charleston', 'Il rullante'], 'Le mani restano identiche.'),
    su('Il groove con l’anticipo', SPOSTA, 52, { testo: 'La cassa sulla “e” del 2 cade subito dopo il rullante.', perche: 'Quel colpo in anticipo dà slancio.' }),
    { t: 'abbina', d: 'Abbina la cassa al suo conteggio', coppie: [['1 e 3', { fig: gri({ g: 'x...x...' }) }], ['1, 3 e', { fig: gri({ g: 'x...xx..' }) }], ['1, 2, 3, 4', { fig: gri({ g: 'x.x.x.x.' }) }]] }] }
] },
{ id: 'stili', titolo: 'Cambiare stile', desc: 'Disco, valzer, shuffle e il primo stacco', livello: 'base', lezioni: [
  { id: 'disco', titolo: 'Disco', passi: [
    vedi('Quattro in cassa', ['Nella disco music la cassa suona su tutti i battiti: si dice <b>quattro in cassa</b>.', 'Il charleston sta in levare, sulle “e”.'], DISCO, { bpm: 110 }),
    leggi('Quale griglia è il ritmo disco?', DISCO, [CH8, { c: 'x.x.x.x.', r: '..x...x.', g: 'x.x.x.x.' }], 'Cassa su tutti i numeri, charleston su tutte le “e”.'),
    su('Cassa e charleston', { c: '.x.x.x.x', g: 'x.x.x.x.' }, 74, { perche: 'Uno dopo l’altro, come un’altalena.' }),
    su('Aggiungi il rullante', DISCO, 66, { testo: 'Il rullante cade insieme alla cassa, sul 2 e sul 4.', perche: 'Questo ritmo si balla da cinquant’anni.' }),
    quale('Qual è il ritmo disco?', DISCO, [CH8, BASE], 'Senti la cassa costante e il “ts” nel mezzo.', { bpm: 105 }),
    sc('Quattro in cassa vuol dire…', ['cassa su ogni battito', 'quattro batteristi', 'cassa ogni quattro battiti'], 'Bum, bum, bum, bum: uno per battito.'),
    su('Un po’ più da pista', DISCO, 84, { perche: 'La disco vera viaggia intorno ai 120: ci arriverai.' }),
    sc('Nel ritmo disco dove sta il charleston?', ['Sulle “e”', 'Sui numeri', 'Non c’è'], 'È in levare, fra una cassa e l’altra.')] },
  { id: 'valzer', titolo: 'In tre: il valzer', passi: [
    vedi('Uno, due, tre', ['Non tutto si conta in quattro. Il <b>valzer</b> si conta in tre: il primo battito è pesante, gli altri due leggeri.'], VALZER, { bar: 3, bpm: 110 }),
    su('Il passo del valzer', VALZER, 90, { bar: 3, giri: 3, perche: 'Bum, ts, ts: il primo pesa, gli altri due volano.' }),
    sc('Fino a quanto si conta in un valzer?', ['Tre', 'Quattro', 'Due'], 'Un battito forte e due leggeri.'),
    sc('Questo ritmo si conta in tre o in quattro?', ['In tre', 'In quattro'], 'La cassa torna ogni tre battiti.', { audio: suono(VALZ_R, { bar: 3, bpm: 100, giri: 3 }) }),
    sc('Ascolta e conta: si conta in tre o in quattro?', ['In quattro', 'In tre'], 'Cassa, rullante, cassa, rullante: il giro è di quattro battiti.', { audio: suono(BASE, { bpm: 90 }) }),
    su('Il valzer con il rullante', VALZ_R, 92, { bar: 3, giri: 3, perche: 'Stesso passo, voce più decisa.' }),
    { t: 'ordina', d: 'Un giro di valzer: metti in ordine', giusto: ['Bum', 'Ts', 'Ts'], extra: ['Bum'] },
    pr('Valzer in piedi', ['Alzati. Passo deciso sull’uno, due passi leggeri sul due e sul tre.', 'Conta a voce mentre ti muovi. Niente giravolte: basta il peso da un piede all’altro.'], ['Il passo forte cambia piede ogni volta.'], ['Fermarti dopo il tre: l’uno arriva subito.'], 40, null, { metro: { bpm: 90, bar: 3 } })] },
  { id: 'shuffle', titolo: 'Shuffle: il ritmo che dondola', passi: [
    vedi('Tre parti invece di due', ['Dividi il battito in tre parti uguali: si chiama <b>terzina</b>. Suona la prima e la terza, salta quella in mezzo.', 'Il risultato zoppica in modo piacevole: è lo <b>shuffle</b>, si legge “sciaffol”. Lo trovi nel blues.'], { c: 'x.xx.xx.xx.x' }, { per: 3, bpm: 80 }),
    quale('Quale charleston dondola?', { c: 'x.xx.xx.xx.x' }, [{ c: 'x..x..x..x..' }, { c: 'xxxxxxxxxxxx' }], 'Lungo, corto, lungo, corto.', { per: 3, bpm: 80 }),
    su('Il charleston shuffle', { c: 'x.xx.xx.xx.x' }, 62, { per: 3, testo: 'Dillo a voce: “ta… ta-ta… ta-ta… ta-ta… ta”.', perche: 'Il colpo corto sta attaccato a quello dopo.' }),
    sc('In quante parti si divide il battito nello shuffle?', ['Tre', 'Due', 'Quattro'], 'Se ne suonano due: la prima e la terza.'),
    vedi('Lo shuffle completo', ['Cassa su 1 e 3, rullante su 2 e 4, come sempre. Cambia solo il modo in cui il charleston riempie lo spazio.'], TERZ, { per: 3, bpm: 80 }),
    su('Shuffle, tutto insieme', TERZ, 52, { per: 3, perche: 'Hai appena suonato un ritmo blues.' }),
    sc('Ascolta il charleston: dritto o dondolante?', ['Dondolante', 'Dritto'], 'I colpi del charleston sono uno lungo e uno corto.', { audio: suono(TERZ, { per: 3, bpm: 84 }) }),
    sc('Dritto o dondolante? Ascolta il charleston', ['Dritto', 'Dondolante'], 'I colpi del charleston sono tutti alla stessa distanza.', { audio: suono(CH8, { bpm: 84 }) })] },
  { id: 'stacco', titolo: 'Il primo stacco', passi: [
    vedi('Chiudere una frase', ['Uno <b>stacco</b> è un piccolo cambio alla fine di un giro: avvisa che sta per arrivare qualcosa di nuovo.', 'Qui, sull’ultimo battito, il charleston tace e il rullante fa due colpi.'], STACCO),
    su('Solo i due colpi finali', { r: '..x...xx' }, 64, { perche: 'Gli ultimi due sono crome: quattro, e.' }),
    su('Il giro con lo stacco', STACCO, 54, { perche: 'Dopo lo stacco torna subito l’uno, senza pause.' }),
    sc('A che cosa serve uno stacco?', ['Ad annunciare un cambio', 'A riposare', 'Ad andare più veloce'], 'Lo senti spesso prima di un ritornello.'),
    quale('In quale ascolto c’è lo stacco?', STACCO, [CH8, DISCO], 'Alla fine del giro il rullante raddoppia.'),
    pr('Tre giri e uno stacco', ['Sulle cosce, o sullo schermo degli esercizi di prima: tre volte il groove normale, la quarta con lo stacco.', 'Conta i giri a voce: uno, due, tre, stacco.'], ['Dopo lo stacco riparti sull’uno giusto.'], ['Accelerare durante lo stacco: capita a tutti, segui il clic.'], 60, 60),
    { t: 'abbina', d: 'Abbina ogni stile al suo segno particolare', coppie: [['Disco', 'Cassa su ogni battito'], ['Valzer', 'Si conta in tre'], ['Shuffle', 'Il charleston dondola'], ['Stacco', 'Chiude un giro']] },
    sp('E adesso', ['Con questi ritmi puoi già accompagnare molte canzoni: mettine una che ti piace e batti cassa e rullante sulle cosce.', 'Se passi a una batteria vera, usa tappi o cuffie protettive: è uno strumento molto forte per le orecchie.'])] }
] }
] });
}
