/* Canto, livello avanzato: scala intera e tonalità, ritmo ed espressione, cantare con gli altri.
   Come nel livello base: l'app misura solo l'altezza, le linee stanno intorno al Do centrale e nei testi non ci sono nomi di note. */
{
const sp = (titolo, testo, altro) => ({ t: 'spiega', titolo, testo, ...altro });
const sc = (d, opz, perche, altro) => ({ t: 'scelta', d, opz, perche, ...altro });
const pr = (titolo, testo, ok, errori, sec, altro) => ({ t: 'pratica', titolo, testo, ok, errori, sec, ...altro });
/* le sillabe si scrivono solo sulle barre abbastanza larghe, altrimenti si accavallano */
const li = (titolo, note, bpm, testo, ok, errori, altro) => {
  const tot = note.reduce((a, x) => a + x[1], 0);
  return { t: 'linea', titolo, seq: note.map(([n, b, s]) => n && b / tot > .045 ? [n, b, s] : [n, b]), bpm, testo, ok, errori, ...altro };
};
const v = (seq, bpm = 70) => ({ audio: { seq, bpm, strum: 'voce' } });
/* 'C4 D4 E4*2 -' in note da cantare con sillaba */
const mel = (s, sil = 'la') => s.split(/\s+/).filter(x => x !== '|').map(x => { const [n, d] = x.split('*'); return n === '-' ? [null, +(d || 1)] : [n, +(d || 1), sil]; });
const suona = (s, bpm) => v(mel(s).map(x => [x[0], x[1]]), bpm);
/* melodia con un volume per ogni nota */
const conVolume = (s, volumi, bpm) => v(mel(s).map((x, i) => [x[0], x[1], volumi[i]]), bpm);
/* solo ritmo, su una nota, con il clic sotto: '1.5 .5 2' */
const rit = (s, bpm = 80) => ({ audio: { seq: s.split(' ').map(d => ['C4', +d, 1, d * .85]), bpm, strum: 'voce', clic: true } });
const batti = (d, figure, bpm) => ({ t: 'ritmo', d, figure, tempo: '4/4', bpm, ascolta: true, nascosto: true });
/* più voci insieme: ogni parte è [battito di partenza, 'note', volume] */
const voci = (bpm, ...parti) => {
  const ev = []; let fine = 0;
  parti.forEach(([da, s, vol = .6]) => { let t = da; mel(s).forEach(([n, b]) => { if (n) ev.push([t, n, b, vol]); t += b; }); fine = Math.max(fine, t); });
  ev.sort((a, b) => a[0] - b[0]);
  return v(ev.map(([t, n, b, vol], i) => [n, (i + 1 < ev.length ? ev[i + 1][0] : fine) - t, vol, b]), bpm);
};
const OKI = ['La linea della tua voce sta sopra le barre.', 'La gola resta morbida, senza stringere.'];

/* melodie */
const FM1 = 'C4 D4 E4 C4 C4 D4 E4 C4', FM2 = 'E4 F4 G4*2 E4 F4 G4*2', FM3 = 'G4*.5 A4*.5 G4*.5 F4*.5 E4 C4 G4*.5 A4*.5 G4*.5 F4*.5 E4 C4', FM4 = 'C4 G3 C4*2 C4 G3 C4*2';
const LARGO1 = 'E4*1.5 G4*.5 G4*2 E4*1.5 D4*.5 C4*2', LARGO2 = 'D4*1.5 E4*.5 G4*1.5 E4*.5 D4*4';
const INNO = 'E4 E4 F4 G4 G4 F4 E4 D4', INNO_SOTTO = 'C4 C4 D4 E4 E4 D4 C4 B3';
const SCOZIA1 = 'G3 C4*1.5 C4*.5 C4 E4 D4*1.5 C4*.5 D4 E4 C4*1.5 C4*.5 E4 G4 A4*3', SCOZIA2 = 'A4 G4*1.5 E4*.5 E4 C4 D4*1.5 C4*.5 D4 E4 C4*1.5 A3*.5 A3 G3 C4*3';
const B_FM = { brano: 'Canone popolare francese (“Frère Jacques”)' }, B_INNO = { brano: 'Ludwig van Beethoven, tema dalla Nona sinfonia (1824)' };
const B_LARGO = { brano: 'Antonín Dvořák, Largo dalla sinfonia “Dal nuovo mondo” (1893)' }, B_JOY = { brano: '“Joy to the World”, melodia pubblicata da Lowell Mason (1792-1872)' };
const B_SCOZIA = { brano: '“Auld Lang Syne”, melodia tradizionale scozzese' }, B_NATALE = { brano: 'Franz Xaver Gruber, “Stille Nacht” (1818), da noi “Astro del ciel”' };

Corsi.aggiungi({ id: 'canto', unita: [

/* ───────────────────────── 1. SCALA E TONALITÀ ───────────────────────── */
{ id: 'scala-intera', titolo: 'La scala intera', desc: 'Otto note, modo minore, salti larghi, cambi di tonalità', livello: 'avanzato', lezioni: [
  { id: 'otto-note', titolo: 'Otto note', passi: [
    sp('Da casa a casa', ['Hai già cantato cinque note in fila. Se continui a salire, l’ottava nota è di nuovo quella di casa, solo più alta.', 'La distanza fra le due si chiama <b>ottava</b>. Tutta la fila è la <b>scala maggiore</b>, la più usata nelle canzoni.'], suona('C4 D4 E4 F4 G4 A4 B4 C5*2', 100)),
    li('Sali fino in cima', mel('C4 D4 E4 F4 G4 A4 B4 C5*3'), 76, 'Otto note, una per gradino. Salendo togli un po’ di peso. Se la cima stringe, fermati una nota prima.', OKI, ['Spingere sulle ultime due note.']),
    sp('Gradini grandi e piccoli', ['I gradini non sono tutti uguali. Quasi tutti sono interi: si chiamano <b>toni</b>.', 'Due sono la metà e si chiamano <b>semitoni</b>. Stanno fra la terza e la quarta nota, e fra la settima e l’ottava. Li senti in quest’ordine.'], suona('E4*2 F4*2 -*1 B4*2 C5*2', 90)),
    sc('Fra quali note della scala maggiore c’è un semitono?', ['Fra la terza e la quarta', 'Fra la prima e la seconda', 'Fra la quinta e la sesta'], 'L’altro semitono è in cima, fra la settima nota e l’ottava.'),
    li('Tutta in discesa', mel('C5*2 B4 A4 G4 F4 E4 D4 C4*3'), 76, 'Parti dall’alto con poco volume. Il primo gradino è un semitono: piccolissimo.', ['L’ultima nota è esattamente la nota di casa.'], ['Fare troppo largo il primo gradino: tutto il resto finisce basso.']),
    sc('Ascolta questa scala: arriva fino all’ottava nota?', ['No, si ferma un gradino prima', 'Sì, arriva a casa'], 'La settima nota tira verso l’alto: manca solo un semitono.', suona('C4 D4 E4 F4 G4 A4 B4*3', 100)),
    li('Una scala che è una melodia', mel('C5 B4*.75 A4*.25 G4*1.5 F4*.5 E4 D4 C4*1.5'), 63, 'È la scala maggiore in discesa. A trasformarla in melodia basta il ritmo.', ['Anche le note brevi stanno sopra le barre.'], ['Precipitarsi verso il fondo.'], B_JOY),
    sc('Quante note diverse ci sono in una scala maggiore?', ['Sette', 'Cinque', 'Dodici'], 'L’ottava nota è di nuovo quella di casa, più in alto.'),
    li('E poi si risale', mel('G4*.5 A4*1.5 A4*.5 B4*1.5 B4*.5 C5*3'), 72, 'Dalla quinta nota fino a casa, un gradino alla volta. Ogni nota nuova si ripete.', OKI, ['Arrivare in cima un po’ sotto: pensa l’ultimo gradino piccolo.'], B_JOY)] },

  { id: 'modo-minore', titolo: 'Il colore del minore', passi: [
    sp('Cambia una nota, cambia tutto', ['Canta tre note vicine, poi rifalle con la terza più bassa di un semitono. La stessa frase diventa più scura.', 'Con la terza nota alta si parla di <b>modo maggiore</b>, con la terza nota bassa di <b>modo minore</b>. Senti prima il maggiore, poi il minore.'], suona('C4 D4 E4 D4 C4*2 -*2 C4 D4 Eb4 D4 C4*2', 90)),
    li('Maggiore, poi minore', mel('C4 D4 E4 D4 C4*2 -*2 C4 D4 Eb4 D4 C4*2'), 70, 'Cambia solo la nota in cima: la seconda volta è un semitono più bassa.', ['La seconda cima è appena sotto la prima.'], ['Abbassare anche le altre note.']),
    sc('Maggiore o minore?', ['Minore', 'Maggiore'], 'La terza nota è quella bassa: il colore si scurisce.', suona('C4 D4 Eb4 F4 G4 F4 Eb4 D4 C4*2', 100)),
    li('Cinque note in minore', mel('C4 D4 Eb4 F4 G4 F4 Eb4 D4 C4*2'), 72, 'Fra la seconda e la terza nota il gradino è un semitono.', OKI, ['Tornare al maggiore senza accorgersene.']),
    sc('Ascolta il colore di questa frase: maggiore o minore?', ['Maggiore', 'Minore'], 'La terza nota della scala è quella alta, più luminosa.', suona('C4 E4 G4 E4 D4 C4*2', 90)),
    sp('Fra Martino cambia faccia', ['Abbassa la terza nota e la canzone dei bambini diventa una marcia misteriosa.', 'Gustav Mahler l’ha messa così, in minore, nella sua Prima sinfonia.'], suona('C4 D4 Eb4 C4 C4 D4 Eb4 C4', 72)),
    li('Fra Martino in minore', mel('C4 D4 Eb4 C4 C4 D4 Eb4 C4 Eb4 F4 G4*2 Eb4 F4 G4*2'), 80, 'La melodia la conosci. Tieni bassa la terza nota, tutte e quattro le volte che torna.', OKI, ['Farsi portare dall’abitudine e cantarla in maggiore.'], { brano: 'Canone popolare francese (“Frère Jacques”), in modo minore' }),
    sc('Quale nota della scala distingue il maggiore dal minore?', ['La terza', 'La prima', 'La quinta'], 'Nel minore la terza nota è un semitono più bassa.'),
    li('Un canto antico in minore', mel('A3 A3 E4 E4 D4 C4 B3 A3 G3 A3 B3 C4 D4 E4*3', 'no'), 84, 'Dopo due note uguali salti alla quinta nota, poi scendi e risali a gradini.', ['Il salto arriva pulito, senza scivolare.'], ['Appesantire ogni battito: pensa a una frase sola.'], { brano: '“God Rest Ye Merry, Gentlemen”, canto natalizio inglese tradizionale' }),
    sc('Una melodia in minore è sempre triste?', ['No, può anche essere vivace', 'Sì, è sempre triste'], 'Il minore suona più scuro, ma molte danze veloci sono in minore.')] },

  { id: 'salti-larghi', titolo: 'Quarta, quinta, sesta, ottava', passi: [
    sp('Dare un nome ai salti', ['Un salto prende il nome dalle note della scala che abbraccia, contando anche la partenza e l’arrivo.', 'Dalla prima alla quarta nota è una <b>quarta</b>, dalla prima alla quinta è una <b>quinta</b>. Li senti in quest’ordine.'], suona('C4 F4*2 -*1 C4 G4*2', 80)),
    li('Quarta e quinta', mel('C4*2 F4*2 C4*2 G4*2 C4*3'), 72, 'Il secondo salto è più largo del primo di un solo gradino. Immagina le note in mezzo.', OKI, ['Fare i due salti uguali.']),
    sc('Quarta o quinta? Canta le note in mezzo per contare', ['Quinta', 'Quarta'], 'Con partenza e arrivo sono cinque note.', suona('C4*2 G4*2', 80)),
    li('Una melodia con la quinta', mel('C4 C4 G4 G4 A4 A4 G4*2 F4 F4 E4 E4 D4 D4 C4*2'), 92, 'Comincia con un salto di quinta, sale ancora di un gradino, poi torna giù con calma.', OKI, ['Raggiungere il salto scivolando.'], { brano: '“Ah! vous dirai-je, maman”, melodia popolare francese del Settecento' }),
    sp('I due più larghi', ['La <b>sesta</b> abbraccia sei note: ha un suono aperto, cantabile.', 'Nel salto di <b>ottava</b> ritrovi la stessa nota più in alto. Le due note si somigliano così tanto che sembrano una sola. Senti prima la sesta, poi l’ottava.'], suona('C4 A4*2 -*1 C4 C5*2', 80)),
    sc('Quale di questi è un salto di ottava?', [suona('C4*2 C5*2', 84), suona('C4*2 G4*2', 84), suona('C4*2 F4*2', 84)], 'La seconda nota è la stessa della prima, solo più alta.'),
    li('Sesta e ottava', mel('C4*2 A4*2 C4*2 C5*2 C4*3'), 69, 'Prepara lo spazio in bocca sulla nota bassa, poi salta con poco volume.', OKI, ['Alzare il mento per arrivare in alto.']),
    sc('Dalla seconda alla quinta nota della scala: che salto è?', ['Una quarta', 'Una quinta', 'Una sesta'], 'Si contano la seconda, la terza, la quarta e la quinta: quattro note.'),
    li('Giù per tutta l’ottava', mel('C5*.5 C5*.5 C5*.5 G4*.5 G4*.5 G4*.5 E4*.5 E4*.5 E4*.5 C4*.5 C4*.5 C4*.5 G4 F4*.5 E4 D4*.5 C4*3'), 76, 'Ogni nota si ripete tre volte, poi si salta più in basso. Alla fine cinque note in fila fino a casa.', ['Le tre note di ogni gruppo sono identiche.'], ['Correre: le note brevi sono tutte uguali.'], { brano: '“Row, Row, Row Your Boat”, canone popolare americano dell’Ottocento' })] },

  { id: 'cambiare-tonalita', titolo: 'Cambiare tonalità', passi: [
    sp('Stessa melodia, altra casa', ['La <b>tonalità</b> dice qual è la nota di casa di una canzone, e se il modo è maggiore o minore.', 'Puoi spostare tutta la melodia più in alto o più in basso senza cambiarla: si dice <b>trasportare</b>. Senti la stessa frase da due case diverse.'], suona('C4 D4 E4 C4 -*2 F4 G4 A4 F4', 96)),
    sc('Trasporti una canzone più in basso. Che cosa cambia?', ['L’altezza di tutte le note', 'Le distanze fra le note', 'Il ritmo'], 'Le distanze restano le stesse: per questo la riconosci subito.'),
    li('Un tono più su', mel('C4 D4 E4 C4 -*2 D4 E4 F#4 D4'), 76, 'La seconda volta parti un tono più in alto. La forma resta identica.', ['Le due frasi hanno la stessa forma.'], ['Cantare la seconda frase con le altezze della prima.']),
    sc('La seconda frase è la prima trasportata?', ['Sì, è solo più in alto', 'No, è un’altra melodia'], 'Due toni in discesa, tutte e due le volte.', suona('E4 D4 C4*2 -*1 A4 G4 F4*2', 90)),
    sc('Qui la seconda frase è la stessa della prima, solo trasportata?', ['No, cambia forma', 'Sì, è solo più in alto'], 'La prima frase sale, la seconda scende: le distanze non sono le stesse.', suona('C4 D4 E4*2 -*1 A4 G4 F4*2', 90)),
    li('Il riscaldamento dei cantanti', mel('C4 D4 E4 D4 C4 - C#4 D#4 F4 D#4 C#4 - D4 E4 F#4 E4 D4'), 84, 'Tre note vicine, su e giù. Ogni volta si riparte un semitono più in alto.', ['Ogni ripartenza è appena più alta della precedente.'], ['Salire troppo alla ripartenza: è un gradino piccolissimo.']),
    sp('La tonalità giusta per te', ['Se una canzone è troppo alta o troppo bassa, spesso basta cambiare tonalità. I cantanti lo fanno di continuo.', 'La prova: canta la nota più alta e la più bassa della canzone. Se sono comode tutte e due, sei a posto.']),
    { t: 'comoda', titolo: 'Sposta gli esercizi', testo: ['Se gli esercizi ti sembrano alti, canta qui una nota un po’ più bassa della tua solita. Se ti sembrano bassi, una più alta.', 'L’app trasporta tutto partendo da lì.'] },
    { t: 'ordina', d: 'La canzone ti sta scomoda: metti in ordine', giusto: ['Provo la nota più alta', 'Sento che stringe', 'Abbasso tutta la canzone', 'La ricanto comoda'] },
    sc('Una sola nota è troppo alta per te. Che cosa fai?', ['Trasporto tutta la canzone', 'Abbasso solo quella nota', 'La canto più forte'], 'Se sposti una nota sola la melodia cambia, se le sposti tutte resta la stessa.')] }
] },

/* ───────────────────────── 2. RITMO, FRASE, ESPRESSIONE ───────────────────────── */
{ id: 'espressione', titolo: 'Ritmo ed espressione', desc: 'Note puntate, frasi lunghe, dinamiche, abbellimenti', livello: 'avanzato', lezioni: [
  { id: 'note-puntate', titolo: 'Note puntate e sincopi', passi: [
    sp('Lunga e corta', ['Il <b>battito</b> è il polso regolare della musica, quello che segui con il piede.', 'Una <b>nota puntata</b> dura la metà in più: un battito e mezzo invece di uno. Spesso dopo c’è una nota corta, di mezzo battito, che fa da slancio.'], rit('1.5 .5 1.5 .5 2 2', 80)),
    batti('Batti: lunga, corta, lunga, corta, poi tre note semplici', ['q.', 'e', 'q.', 'e', 'q', 'q', 'h'], 72),
    li('Lunga e corta, cantando', mel(LARGO1), 66, 'Tieni bene la nota lunga: quella corta è solo un passaggio verso la prossima.', ['Senti chiaramente lunga, corta, lunghissima.'], ['Fare uguali la nota puntata e quella corta.'], B_LARGO),
    sc('Una nota da un battito diventa puntata. Quanto dura?', ['Un battito e mezzo', 'Due battiti', 'Mezzo battito'], 'Il punto aggiunge la metà: uno più mezzo.'),
    sp('Partire prima', ['Nella <b>sincope</b> una nota comincia fra un battito e l’altro e resta ferma sopra il battito dopo.', 'L’orecchio aspettava la nota sul battito, e invece è già arrivata: la musica spinge in avanti.'], rit('.5 1 .5 2 .5 1 .5 2', 76)),
    batti('Batti la sincope: ta, taaa, ta, e una lunga', ['e', 'q', 'e', 'h'], 66),
    sc('In quale ascolto senti una sincope?', [rit('.5 1 .5 2', 84), rit('1 1 2', 84), rit('1.5 .5 2', 84)], 'La seconda nota parte fra due clic e resta sopra il clic dopo.'),
    li('Una frase con le sincopi', mel('C4*.5 E4 D4*.5 C4*2 E4*.5 G4 F4*.5 E4*2 D4*.5 F4 E4*.5 D4*2 C4*4'), 76, 'Corta, lunga, corta, e una nota ferma. Batti il piede piano mentre canti.', ['La nota lunga comincia prima del colpo del piede.'], ['Aspettare il battito per far partire la nota lunga.']),
    { t: 'abbina', d: 'Abbina la parola al suo significato', coppie: [['Nota puntata', 'Dura la metà in più'], ['Sincope', 'Parte fra due battiti e dura sul battito dopo'], ['Levare', 'Lo slancio prima dell’uno']] }] },

  { id: 'frasi-lunghe', titolo: 'Frasi lunghe, respiro giusto', passi: [
    sp('Una frase, un respiro', ['Una <b>frase</b> musicale è come una frase parlata: parte, va verso un punto, si chiude.', 'Prima di cantarla decidi dove respirare. L’aria si prende in basso, in silenzio, solo quella che serve.']),
    pr('Allunga l’espirazione', ['Segui il cerchio. Quando espiri fai una “sss” sottile, fino in fondo.', 'Se ti gira la testa, fermati e torna a respirare come sempre.'], ['La “sss” arriva in fondo senza tremare.'], ['Riempirsi troppo: le spalle si alzano e l’aria scappa subito.'], 60, { respiro: [3, 1, 8] }),
    li('Due respiri in tutto', mel(LARGO1 + ' ' + LARGO2), 76, 'Un respiro all’inizio e uno a metà, quando la melodia tocca la nota di casa.', ['L’ultima nota resta ferma fino alla fine.'], ['Respirare fra la nota puntata e quella corta: spezza la frase.'], B_LARGO),
    sc('Finisci l’aria prima della fine. Che cosa provi la volta dopo?', ['Comincio con meno volume', 'Comincio più forte', 'Alzo le spalle'], 'L’aria che risparmi all’inizio ti serve alla fine.'),
    sp('Il respiro rubato', ['Fra due frasi non c’è sempre una pausa. Allora accorci appena l’ultima nota e prendi un sorso d’aria veloce: è il <b>respiro rubato</b>.', 'Il tempo si toglie alla nota prima, mai a quella dopo.'], suona('C4 D4 E4 F4 E4*3.5 -*.5 E4 F4 G4 F4 D4*2 C4*2', 104)),
    li('Ruba un respiro', mel('C4 D4 E4 F4 E4*3.5 -*.5 E4 F4 G4 F4 D4*2 C4*2'), 84, 'Nello spazio vuoto prendi aria in fretta, dalla bocca, senza rumore.', ['La seconda frase parte puntuale.'], ['Prendere tanta aria: qui ne basta un sorso.']),
    sc('Nel respiro rubato quale nota si accorcia?', ['L’ultima prima del respiro', 'La prima dopo il respiro', 'La più alta della frase'], 'Così la frase nuova comincia al momento giusto.'),
    sc('Quante frasi senti?', ['Tre', 'Due', 'Una'], 'Due silenzi separano tre frasi.', suona('C4 D4 E4*2 -*1 E4 D4 C4*2 -*1 E4 G4 C4*2', 100)),
    li('Tutta d’un fiato', mel('C4 E4 F4 G4*2 E4*2 C4*2 E4*2 D4*4', 'na'), 96, 'Otto note in un respiro solo. Finisce in sospeso, un gradino sopra casa.', ['Arrivi in fondo con ancora un po’ d’aria.'], ['Dare tutto sulla nota alta e restare senza fiato.'], { brano: '“When the Saints Go Marching In”, canto tradizionale afroamericano' }),
    { t: 'ordina', d: 'Prepara una frase lunga: metti in ordine', giusto: ['Decido dove respirare', 'Prendo aria in basso', 'Parto con poco volume', 'Tengo l’ultima nota'] }] },

  { id: 'dinamiche', titolo: 'Piano, forte, crescendo', passi: [
    sp('Il volume racconta', ['In musica <b>piano</b> vuol dire con poco volume, <b>forte</b> con molto. Questi cambi si chiamano <b>dinamiche</b>.', 'Aumentare a poco a poco è un <b>crescendo</b>, calare a poco a poco un <b>diminuendo</b>. Qui li senti uno dopo l’altro.'], conVolume('C4 C4 C4 C4 C4 C4 C4 C4', [.15, .3, .55, .8, 1, .65, .35, .15], 90)),
    sc('Crescendo o diminuendo?', ['Crescendo', 'Diminuendo'], 'La nota è sempre la stessa, il volume aumenta.', conVolume('D4 D4 D4 D4 D4', [.12, .25, .45, .7, 1], 90)),
    sc('Qui la melodia sale. E il volume?', ['Cala', 'Aumenta'], 'Altezza e volume sono due cose diverse: si può salire e farsi più piano.', conVolume('C4 D4 E4 F4 G4*2', [1, .75, .5, .3, .14], 84)),
    li('La nota non si muove', mel('D4*6 -*2 D4*6', 'a'), 76, ['Sulla prima nota fai un crescendo, sulla seconda un diminuendo.', 'L’app controlla solo l’altezza. Il volume lo giudichi tu.'], ['La linea resta piatta mentre il volume cambia.'], ['Calare di altezza quando canti piano.', 'Stringere il collo quando canti forte.']),
    sp('L’arco della frase', ['Quasi ogni frase ha un <b>punto d’arrivo</b>, la nota più importante. Cresci un poco fino a lì, poi lascia andare.', 'Ascolta la stessa frase: prima tutta uguale, poi con l’arco.'], conVolume('C4 D4 E4 G4*2 E4 C4*2 -*1 C4 D4 E4 G4*2 E4 C4*2', [.55, .55, .55, .55, .55, .55, 0, .25, .4, .65, 1, .5, .22], 96)),
    sc('In quale ascolto la frase cresce verso la nota più alta?', [conVolume('C4 D4 E4 G4*2 E4 C4*2', [.2, .35, .6, 1, .5, .2], 96), conVolume('C4 D4 E4 G4*2 E4 C4*2', [.6, .6, .6, .6, .6, .6], 96), conVolume('C4 D4 E4 G4*2 E4 C4*2', [1, .7, .4, .15, .5, 1], 96)], 'Il suono si apre fino alla cima, poi si ritira.'),
    li('Inno alla gioia, con l’arco', mel(INNO), 84, 'Cresci fino alle due note più alte, poi diminuisci scendendo. Un respiro solo.', ['La cima è il punto più pieno, l’ultima nota il più leggero.', 'La linea resta sulle barre anche nel piano.'], ['Fare un colpo di volume all’improvviso: sali come una marea.'], B_INNO),
    { t: 'abbina', d: 'Abbina la parola al suo significato', coppie: [['Piano', 'Con poco volume'], ['Forte', 'Con molto volume'], ['Crescendo', 'Sempre più forte'], ['Diminuendo', 'Sempre più piano']] },
    pr('Tre volte la stessa frase', ['Canta le prime due frasi di Fra Martino: una volta piano, una volta forte, una volta crescendo dall’inizio alla fine.', 'Se vuoi, registrati: il registratore è in Suona.'], ['Riascoltando riconosci le tre versioni.'], ['Accelerare nel forte e rallentare nel piano.'], 60)] },

  { id: 'vibrato-abbellimenti', titolo: 'Vibrato e abbellimenti', passi: [
    sp('Una nota che ondeggia', ['Nel <b>vibrato</b> una nota lunga oscilla appena sopra e sotto la sua altezza, più volte al secondo.', 'Di solito compare quando il respiro è regolare e la gola è morbida. Non è obbligatorio: molti stili lo usano poco.', 'Ascoltalo nelle note lunghe di chi ti piace.']),
    li('Dritta, poi libera', mel('D4*5 -*2 D4*7', 'a'), 72, ['Tieni dritta la prima nota. Nella seconda, dopo un paio di battiti, lascia che ondeggi, se succede da sé.', 'L’app vede solo l’altezza: il vibrato le appare come un’onda. Se è bello lo decidi tu.'], ['La prima linea è piatta.', 'Se c’è vibrato, nella seconda vedi un’onda piccola e regolare.'], ['Scuotere la mandibola per fabbricarlo.']),
    sc('Come appare il vibrato nella linea che disegna l’app?', ['Una piccola onda regolare', 'Una linea che scende', 'Una linea spezzata'], 'L’altezza oscilla poco sopra e poco sotto la nota.'),
    sc('Il vibrato non ti viene. Che cosa fai?', ['Curo il respiro e aspetto', 'Scuoto la mandibola', 'Stringo la gola'], 'Arriva con il tempo: a forzarlo si crea solo tensione.'),
    sp('Decorare una melodia', ['Un <b>abbellimento</b> è una nota in più che decora la melodia.', 'Nell’<b>appoggiatura</b> canti prima la nota vicina, ti ci appoggi, poi passi a quella vera. Senti la frase semplice, poi quella decorata.'], suona('E4*2 D4*2 C4*2 -*2 F4 E4 E4 D4 D4 C4', 90)),
    li('Tre appoggiature', mel('F4 E4 E4 D4 D4 C4*3', 'na'), 72, 'A due a due, legate. La prima di ogni coppia pesa un po’ di più, la seconda riposa.', OKI, ['Staccare la nota d’appoggio da quella vera.']),
    sc('Quale frase ha le appoggiature?', [suona('F4 E4 E4 D4 D4 C4*2', 90), suona('E4*2 D4*2 C4*2', 90)], 'Prima di ogni nota della melodia ce n’è una un gradino sopra.'),
    li('Tante note, una sola “a”', mel('C4 D4*.5 E4*.5 D4 C4 E4 F4*.5 G4*.5 F4 E4 D4 E4*.5 F4*.5 E4 D4 C4*4', 'a'), 72, 'Più note sulla stessa sillaba formano un <b>melisma</b>. Non riattaccare la “a”: cambia solo altezza.', ['Il suono non si interrompe.', 'Anche le note veloci sono precise.'], ['Aggiungere una “h” a ogni nota: “a-ha-ha”.']),
    { t: 'abbina', d: 'Abbina', coppie: [['Vibrato', 'La nota ondeggia appena'], ['Appoggiatura', 'Una nota vicina prima di quella vera'], ['Melisma', 'Tante note su una sillaba'], ['Glissato', 'Scivolare senza gradini']] },
    sc('Quando conviene aggiungere abbellimenti?', ['Quando la melodia è già sicura', 'Appena si comincia a impararla', 'Su ogni nota'], 'La decorazione regge solo se sotto c’è una melodia solida.')] }
] },

/* ───────────────────────── 3. CANTARE CON GLI ALTRI ───────────────────────── */
{ id: 'cantare-insieme', titolo: 'Cantare con gli altri', desc: 'Bordone, canone, seconda voce, microfono, canzoni nuove', livello: 'avanzato', lezioni: [
  { id: 'bordone-canone', titolo: 'Nota tenuta e canone', passi: [
    sp('Una nota ferma sotto', ['Il <b>bordone</b> è una nota lunga che resta ferma mentre un’altra voce si muove. È un modo antichissimo di cantare in compagnia.', 'Ti fa da appoggio: quando la tua nota è intonata, i due suoni stanno in pace.'], voci(80, [0, 'C3*4 C3*4 C3*4', .6], [0, 'C4 D4 E4 F4 G4*2 E4*2 D4 E4 C4*2', .6])),
    sc('Quale voce resta ferma?', ['Quella bassa', 'Quella alta'], 'La voce alta si muove, quella bassa tiene una nota sola.', voci(84, [0, 'C3*4 C3*4', .6], [0, 'E4 F4 G4 E4 D4 E4 C4*2', .6])),
    pr('Canta sopra il bordone', ['Premi Comincia, poi Ascolta: senti una nota lunga. Canta “laa” sulla stessa nota, poi sali piano per cinque note e torna giù.', 'Se è bassa per te, canta un’ottava sopra: la nota è la stessa.'], ['Quando torni sulla nota di partenza, le due voci si fondono.'], ['Cantare forte fino a coprire il bordone: devi sentirlo sempre.'], 60, suona('C3*4 C3*4 C3*4 C3*4', 60)),
    sp('Rincorrersi', ['Il canone lo conosci: stessa melodia, partenze diverse. Ora lo senti a due voci.', 'La seconda voce entra quando la prima comincia la terza frase, quella che sale.'], voci(112, [0, FM1 + ' ' + FM2 + ' ' + FM3, .6], [8, FM1 + ' ' + FM2, .6])),
    li('La frase veloce', mel(FM3), 72, 'È la parte di Fra Martino che mancava. Quattro note brevi, poi due che scendono a casa.', ['Le quattro note brevi sono uguali fra loro.'], ['Mangiarsi la seconda nota, che è la più alta.'], B_FM),
    li('Il finale basso', mel(FM4), 80, 'Un salto di quarta in giù e subito il ritorno a casa.', ['La nota bassa è morbida e intonata.'], ['Spingere in basso: lasciala andare.'], B_FM),
    pr('Entra in canone', ['Premi Comincia, poi Ascolta: l’app canta tutto Fra Martino. Quando comincia la terza frase, quella che sale, parti tu dall’inizio.', 'Se serve, canta un’ottava sotto. Le ultime due frasi le canti senza l’app: è giusto così.'], ['Arrivi in fondo senza passare alla sua melodia.'], ['Tapparsi le orecchie: ascolta l’altra voce, ti dà il tempo.'], 90, suona([FM1, FM2, FM3, FM4].join(' '), 104)),
    sc('In un canone che cosa canta la seconda voce?', ['La stessa melodia, più tardi', 'Un’altra melodia', 'Una nota sola, tenuta'], 'Entra dopo la prima e la rincorre fino alla fine.'),
    sc('In quale ascolto c’è un canone?', [voci(126, [0, FM1 + ' ' + FM2, .6], [8, FM1, .6]), voci(126, [0, 'C3*4 C3*4 C3*4 C3*4', .6], [0, FM1 + ' ' + FM2, .6]), suona(FM1 + ' ' + FM2, 126)], 'La stessa melodia entra due volte, una dopo l’altra.')] },

  { id: 'seconda-voce', titolo: 'La seconda voce', passi: [
    sp('Un’altra strada, insieme', ['La <b>seconda voce</b> canta note diverse mentre la prima canta la melodia.', 'Suoni diversi che stanno bene nello stesso momento fanno <b>armonia</b>. Senti la melodia da sola, poi con la seconda voce sotto.'], voci(108, [0, INNO, .65], [9, INNO, .6], [9, INNO_SOTTO, .6])),
    li('Prima ripassa la melodia', mel(INNO), 84, 'La conosci già. Cantala sicura: serve anche per sapere che cosa non devi seguire dopo.', OKI, ['Trascurarla perché è facile.'], B_INNO),
    sp('Terze parallele', ['Un salto di <b>terza</b> abbraccia tre note, cioè due gradini.', 'Se le due voci si muovono insieme restando sempre a due gradini di distanza, cantano per <b>terze parallele</b>. È la seconda voce più semplice.'], voci(84, [0, 'E4 F4 G4 F4 E4*2', .6], [0, 'C4 D4 E4 D4 C4*2', .6])),
    li('Prima sopra, poi sotto', mel(`${INNO} -*2 ${INNO_SOTTO}`), 84, 'Prima la melodia, poi la seconda voce: stessa forma, due gradini più in basso. L’ultima nota è un semitono sotto casa.', ['La seconda parte comincia già più in basso, senza scivolare.'], ['Ricominciare dalla nota della melodia: durante la pausa pensa la partenza nuova.'], { brano: 'Tema di Ludwig van Beethoven (1824), con una seconda voce per terze' }),
    pr('L’app sopra, tu sotto', ['Premi Comincia, poi Ascolta. La prima nota lunga è la tua partenza. Dopo la pausa l’app canta la melodia due volte: tu canta la seconda voce.', 'Va bene anche un’ottava più in basso.'], ['Resti sulla tua strada per tutte e due le volte.'], ['Cantare più forte dell’altra voce.'], 90, suona(`C4*2 -*2 ${INNO} ${INNO}`, 80)),
    sc('Come si muovono le due voci?', ['Insieme, alla stessa distanza', 'Una sale e l’altra scende', 'Una resta ferma'], 'Salgono e scendono insieme, sempre a due gradini: sono terze parallele.', voci(84, [0, 'E4 F4 G4 F4 E4 D4 E4*2', .6], [0, 'C4 D4 E4 D4 C4 B3 C4*2', .6])),
    sc('Quanti gradini ci sono fra due voci a distanza di terza?', ['Due', 'Tre', 'Quattro'], 'Le note abbracciate sono tre, i gradini fra loro sono due.'),
    li('Un canto di Natale, prima voce', mel('G4*.75 A4*.25 G4*.5 E4*1.5 G4*.75 A4*.25 G4*.5 E4*1.5', 'na'), 60, 'Dondola lentamente. La seconda nota è brevissima.', OKI, ['Correre: è una ninna nanna.'], B_NATALE),
    li('Lo stesso canto a due voci', mel('G4*.75 A4*.25 G4*.5 E4*1.5 -*1 E4*.75 F4*.25 E4*.5 C4*1.5', 'na'), 60, 'Prima la frase di sopra, poi quella della seconda voce, due gradini sotto. Con qualcuno accanto dividetevi le parti e cantate insieme.', ['L’ultima nota è la nota di casa.'], ['Tornare sulla prima voce a metà frase.'], B_NATALE),
    sc('Mentre canti la seconda voce, che cosa ascolti?', ['Tutte e due le voci', 'Solo la mia', 'Solo la melodia'], 'La tua nota è giusta quando sta bene con l’altra: devi sentirle entrambe.')] },

  { id: 'passaggio-microfono', titolo: 'Il passaggio e il microfono', passi: [
    sp('Dal petto alla testa', ['Salendo, la voce di petto diventa faticosa e quella di testa prende il suo posto. Il punto in cui succede si chiama <b>passaggio</b>.', 'All’inizio si sente uno scalino, a volte un piccolo strappo. È normale, e con l’esercizio si ammorbidisce.']),
    { t: 'linea', titolo: 'Cerca il tuo passaggio', libero: true, sec: 12, testo: 'Una “uuu” piccola, lentissima, dal basso verso l’alto e ritorno. Fai caso a dove la voce cambia.', ok: ['Hai sentito il punto in cui il suono diventa più leggero.'], errori: ['Spingere per restare di petto.', 'Insistere in alto: se la gola stringe, scendi.'] },
    sc('Come si attraversa meglio il passaggio salendo?', ['Alleggerendo il suono', 'Cantando più forte', 'Alzando il mento'], 'Se togli peso prima del cambio, lo scalino si sente molto meno.'),
    li('Su leggeri, giù pieni', mel('G4 A4 B4 C5*2 B4 A4 G4 F4 E4 D4 C4*3', 'u'), 76, 'In alto lascia che la voce diventi di testa. Scendendo torna a quella di petto, senza fretta.', ['Il suono cambia colore a poco a poco, non di colpo.'], ['Portare il peso del petto fino in cima.']),
    sc('Provando le note alte la gola fa male. Che cosa fai?', ['Mi fermo, per oggi basta', 'Riprovo più forte', 'Continuo ancora un po’'], 'Dolore e voce rauca vogliono dire stop: questo esercizio si fa senza sforzo.'),
    sp('Cantare al microfono', ['Il microfono da canto si tiene vicino: due o tre dita dalla bocca, un palmo quando canti forte.', 'Tienilo per il manico e puntalo verso la bocca. Con la mano sulla griglia il suono diventa chiuso.', 'Se guarda le casse, le “sente” e fischia: è l’<b>effetto Larsen</b>.']),
    sc('Arriva una nota molto forte. Che cosa fai con il microfono?', ['Lo allontano un po’', 'Lo avvicino', 'Lo copro con la mano'], 'La distanza fa da regolatore: più lontano nel forte, più vicino nel piano.'),
    sc('Il microfono fischia. Che cosa controlli per prima cosa?', ['Che non sia puntato verso le casse', 'Che la canzone sia in minore', 'Che il respiro sia lungo'], 'Il fischio nasce quando il microfono riprende il suono delle casse.'),
    pr('Prova con un mestolo', ['Prendi un mestolo o una bottiglietta: è il tuo microfono. Canta Fra Martino tenendolo a due dita dalla bocca.', 'Canta forte solo le note lunghe, e lì allontanalo di un palmo.'], ['Il finto microfono resta sempre puntato verso la bocca.'], ['Girare la testa e lasciare fermo il microfono.'], 45)] },

  { id: 'canzone-nuova', titolo: 'Una canzone nuova, da soli', passi: [
    sp('Uno strato alla volta', ['Una canzone nuova si impara a strati: prima l’ascolto, poi il ritmo, poi la melodia, per ultime le parole.', 'Prova con una melodia scozzese. Forse la conosci come “Valzer delle candele”. Primo strato: ascolta due volte senza cantare.'], suona(SCOZIA1, 96)),
    sc('Come comincia questa melodia?', ['Con un levare', 'Con la nota più alta', 'Con un lungo silenzio'], 'La prima nota è uno slancio, basso e leggero, prima dell’uno.', suona('G3 C4*1.5 C4*.5 C4 E4 D4*2', 92)),
    batti('Secondo strato, il ritmo: ascolta e batti', ['q.', 'e', 'q', 'q', 'q.', 'e', 'q', 'q'], 80),
    li('Terzo strato: la prima metà', mel(SCOZIA1, 'na'), 80, 'Solo “na”, niente parole. Le note puntate sono lunghe, quelle dopo corte.', OKI, ['Partire forte sulla prima nota, che è solo uno slancio.'], B_SCOZIA),
    sc('Un pezzetto non viene. Come lo ripeti?', ['Da solo, più lento', 'Sempre tutto dall’inizio', 'Subito più veloce'], 'Si sistema il punto difficile, poi lo si ricuce al resto.'),
    li('La seconda metà', mel(SCOZIA2, 'na'), 80, 'Riparte dalla nota più alta e scende verso casa.', ['Il finale si ferma sulla nota di casa.'], ['Perdere altezza nella discesa: gradini piccoli.'], B_SCOZIA),
    sc('Come si muove questa frase?', ['Parte dall’alto e scende', 'Parte dal basso e sale', 'Resta sulla stessa nota'], 'La prima nota è la più alta di tutte.', suona('A4 G4*1.5 E4*.5 E4 C4*2', 92)),
    { t: 'ordina', d: 'Gli strati di una canzone nuova: metti in ordine', giusto: ['Ascolto più volte', 'Batto il ritmo', 'Canto con “na”', 'Aggiungo le parole'] },
    pr('Tutta, a memoria', ['Riascoltala intera. Poi canta le due metà di seguito a occhi chiusi, senza barre e senza guida.', 'Un respiro fra l’una e l’altra. Se sbagli, vai avanti lo stesso.'], ['Finisci sulla nota di casa.'], ['Ricominciare da capo a ogni errore.'], 90, suona(SCOZIA1 + ' ' + SCOZIA2, 104)),
    sp('E adesso', ['Scegli una canzone che ami, trova la tonalità comoda e usa gli stessi strati, un pezzetto al giorno.', 'Poi cantala con qualcuno: un coro, o una persona che suona. Si impara moltissimo ascoltando gli altri mentre si canta.'])] }
] }
] });
}
