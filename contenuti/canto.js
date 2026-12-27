/* Canto, livello base. L'app misura solo l'altezza della voce: timbro, respiro e tensione li giudica chi canta.
   Le linee sono scritte intorno al Do centrale e l'app le sposta sulla voce di chi canta: nei testi niente nomi di note. */
{
const sp = (titolo, testo, altro) => ({ t: 'spiega', titolo, testo, ...altro });
const sc = (d, opz, perche, altro) => ({ t: 'scelta', d, opz, perche, ...altro });
const pr = (titolo, testo, ok, errori, sec, altro) => ({ t: 'pratica', titolo, testo, ok, errori, sec, ...altro });
const li = (titolo, note, bpm, testo, ok, errori, altro) => ({ t: 'linea', titolo, seq: note, bpm, testo, ok, errori, ...altro });
const v = (seq, bpm = 70) => ({ audio: { seq, bpm, strum: 'voce' } });
/* 'C4 D4 E4*2 -' in note da cantare con sillaba */
const mel = (s, sil = 'la') => s.split(/\s+/).filter(x => x !== '|').map(x => { const [n, d] = x.split('*'); return n === '-' ? [null, +(d || 1)] : [n, +(d || 1), sil]; });
const suona = (s, bpm) => v(mel(s).map(x => [x[0], x[1]]), bpm);
const OKI = ['La linea della tua voce sta sopra le barre.', 'La gola resta morbida, senza stringere.'];

Corsi.aggiungi({ id: 'canto', unita: [
{ id: 'voce', titolo: 'Trova la tua voce', desc: 'Corpo, respiro e la prima nota ferma', livello: 'base', lezioni: [
  { id: 'corpo', titolo: 'Il corpo è lo strumento', passi: [
    sp('Tutti hanno una voce', ['Cantare intonati si impara: è un allenamento di orecchio e di muscoli, come il resto della musica.', 'Quest’app vede una cosa sola: <b>quanto è alta la nota</b> che canti. Tutto il resto, il respiro, il suono, la comodità, lo senti tu.']),
    pr('La posizione', ['In piedi, piedi larghi come le spalle, ginocchia morbide. Spalle giù, mento parallelo al pavimento.', 'Dondola piano avanti e indietro finché trovi l’equilibrio.'], ['Puoi muovere la testa come per dire sì e no, senza rigidità.', 'Le spalle non salgono quando respiri.'], ['Alzare il mento per arrivare alle note alte: stringe la gola.', 'Bloccare le ginocchia.'], 40),
    sc('Come sta il mento quando canti?', ['Parallelo al pavimento', 'Ben sollevato', 'Appoggiato al petto'], 'Così la gola resta libera.'),
    pr('Sciogli la bocca', ['Sbadiglia due volte, davvero. Poi fai vibrare le labbra come un cavallo: “brrr”.', 'Se le labbra si fermano, tieni gli angoli della bocca con due dita.'], ['Senti la mandibola più pesante e la gola aperta.'], ['Spingere tanta aria: ne basta poca.'], 40),
    { t: 'comoda', titolo: 'La tua nota comoda', testo: ['Di’ “ehi” come se chiamassi un amico vicino. Poi allunga: “eeehi… laaa”. Quella è una nota comoda.', 'L’app la ricorda e sposta gli esercizi dove la tua voce sta bene.'] },
    sc('Che cosa misura l’app mentre canti?', ['L’altezza della nota', 'La bellezza della voce', 'Il respiro'], 'Le altre cose le senti solo tu, o un insegnante.'),
    sp('La voce va trattata bene', ['Non deve mai fare male. Se la gola brucia o la voce diventa <b>rauca</b>, cioè ruvida e sporca, fermati e riposa.', 'Bevi acqua a piccoli sorsi. Se resti rauco per più di tre settimane, fatti vedere da un medico.']),
    sc('La gola comincia a bruciare. Che cosa fai?', ['Mi fermo e riposo', 'Canto più forte', 'Continuo piano per un’ora'], 'Il fastidio è un segnale: la voce ha bisogno di pausa.')] },
  { id: 'respiro', titolo: 'Il respiro', passi: [
    sp('Respirare in basso', ['Quando prendi aria per cantare si allarga la <b>pancia</b>, non il petto. A spingere è il <b>diaframma</b>, il muscolo sotto i polmoni.', 'Prova: una mano sulla pancia, una sul petto. Deve muoversi quella in basso.']),
    pr('Inspira ed espira con il cerchio', ['Inspira dal naso mentre il cerchio cresce, trattieni senza stringere, lascia uscire l’aria piano.', 'Segui i numeri. Se ti gira la testa, torna a respirare come sempre.'], ['Si muove la mano sulla pancia.'], ['Riempirsi fino a scoppiare: basta un respiro comodo.'], 60, { respiro: [4, 2, 6] }),
    sc('Quale parte si allarga quando prendi aria per cantare?', ['La pancia', 'Le spalle', 'Il collo'], 'Se salgono le spalle, l’aria sta andando troppo in alto.'),
    pr('Il filo d’aria', ['Prendi aria e lasciala uscire con una “sss” lunga e regolare, come una gomma che si sgonfia piano.', 'Ripeti cinque volte. Conta in silenzio quanto dura.'], ['La “sss” ha sempre la stessa forza, dall’inizio alla fine.'], ['Buttare fuori quasi tutto nel primo secondo.'], 60),
    { t: 'ordina', d: 'Prima di cantare una frase: metti in ordine', giusto: ['Rilasso le spalle', 'Prendo aria in basso', 'Canto'] },
    sc('A che cosa serve la “sss” lunga?', ['A dosare l’aria', 'A cantare più forte', 'A scaldare le labbra'], 'Un filo d’aria regolare tiene ferma la nota.'),
    sc('Come si chiama il muscolo sotto i polmoni che ti aiuta a respirare?', ['Diaframma', 'Polpaccio', 'Mandibola'], 'Scende quando prendi aria, e la pancia si allarga.'),
    { t: 'linea', titolo: 'Una nota lunga', seq: [['C4', 4, 'laa'], [null, 2], ['C4', 6, 'laa']], bpm: 70, testo: 'La prima nota, un respiro nella pausa, poi una più lunga.', ok: ['La linea è piatta, non scende alla fine.'], errori: ['Finire l’aria prima della nota: comincia più piano.'] }] },
  { id: 'sirena', titolo: 'La sirena', passi: [
    sp('Scivolare da un suono all’altro', ['Fai “uuu” dal basso all’alto e ritorno, senza gradini, come una sirena. In musica si chiama <b>glissato</b>.', 'Riscalda la voce e ti fa scoprire fin dove arriva.'], v([['C4', .5], ['E4', .5], ['G4', .5], ['C5', 1], ['G4', .5], ['E4', .5], ['C4', 1]], 100)),
    { t: 'linea', titolo: 'Disegna la sirena', libero: true, sec: 10, testo: 'Bocca piccola, “uuu”. Sali e scendi due volte, piano.', ok: ['La linea è una curva morbida, senza strappi.'], errori: ['Spingere in cima: se si stringe, scendi prima.'] },
    sp('Voce di petto, voce di testa', ['In basso senti vibrare il petto: è la <b>voce di petto</b>, quella con cui parli.', 'In alto il suono diventa più leggero e sembra vibrare nella testa: è la <b>voce di testa</b>. Sono entrambe tue.']),
    { t: 'abbina', d: 'Abbina', coppie: [['Voce di petto', 'Note basse, come quando parli'], ['Voce di testa', 'Note alte e leggere'], ['Glissato', 'Scivolare senza gradini']] },
    sc('Dove senti vibrare di più nelle note basse?', ['Nel petto', 'Nella fronte', 'Nelle mani'], 'Appoggia una mano al centro del petto e parla: lo senti.'),
    sc('La melodia che senti…', ['sale e poi scende', 'scende e poi sale', 'resta ferma'], 'È la forma della sirena.', v([['C4', 1], ['E4', 1], ['G4', 1], ['E4', 1], ['C4', 1]], 90)),
    pr('Il “brrr” che sale', ['Fai vibrare le labbra e, senza fermarle, sali e scendi come la sirena.'], ['Le labbra vibrano per tutto il percorso.'], ['Alzare il mento quando sali.'], 45),
    { t: 'linea', titolo: 'Ancora una sirena, più morbida', libero: true, sec: 12, testo: 'Questa volta lentissima: una sola salita e una sola discesa.', ok: ['Il passaggio fra petto e testa è meno brusco di prima.'], errori: ['Trattenere il fiato prima di partire.'] }] },
  { id: 'nota-ferma', titolo: 'Una nota ferma', passi: [
    sp('Intonato vuol dire uguale', ['Essere <b>intonati</b> significa cantare alla stessa altezza della nota che senti.', 'Il trucco: prima ascolta, poi sentila nella testa, poi canta. In quest’ordine.'], v([['C4', 3]], 70)),
    { t: 'canta', note: ['C4'], d: 'Ascolta e raggiungi la nota' },
    li('Tre note uguali', mel('C4*2 -*1 C4*2 -*1 C4*3', 'na'), 70, 'Ogni volta riparti giusto, senza scivolare da sotto.', ['La linea comincia già sopra la barra.'], ['Cercare la nota mentre canti: cercala prima, in silenzio.']),
    { t: 'ordina', d: 'Per essere intonati: metti in ordine', giusto: ['Ascolto', 'Immagino la nota', 'Canto'] },
    sc('La tua linea sta sempre un po’ sotto la barra. Che cosa provi?', ['Penso la nota più alta', 'Canto più forte', 'Canto più veloce'], 'Spesso basta immaginarla più in alto prima di partire.'),
    li('Lunga e ferma', mel('D4*4 -*2 D4*4', 'ma'), 72, 'Con “ma” senti vibrare le labbra: aiuta a tenere la nota.', ['La linea non trema troppo e non cade alla fine.'], ['Stringere la mandibola sulla “m”.']),
    sc('Queste due note sono uguali?', ['Sì, identiche', 'No, la seconda è più alta'], 'La seconda ha la stessa altezza della prima.', v([['D4', 2], ['D4', 2]], 80)),
    sc('E in questa coppia, la seconda nota com’è?', ['Più alta', 'Uguale', 'Più bassa'], 'Per imitarla la voce deve salire di un gradino.', v([['D4', 2], ['E4', 2]], 80))] }
] },
{ id: 'intonazione', titolo: 'Muoversi con precisione', desc: 'Passi, scale di cinque note e primi salti', livello: 'base', lezioni: [
  { id: 'due-note', titolo: 'Due note vicine', passi: [
    sp('Un gradino alla volta', ['Fra due note vicine c’è un <b>passo</b>: la voce si muove pochissimo.', 'Chi comincia esagera quasi sempre. Pensa a un gradino basso.'], suona('C4 D4 C4 D4 C4*2')),
    li('Su e giù di un gradino', mel('C4 D4 C4 D4 C4*2'), 66, 'Passa da una nota all’altra senza interrompere il suono.', OKI, ['Scendere più in basso del punto di partenza.']),
    sc('Quante note diverse senti?', ['Due', 'Tre', 'Una'], 'Si alternano sempre le stesse due.', suona('C4 D4 C4 D4 C4*2')),
    li('Tre gradini', mel('C4 D4 E4 D4 C4*2'), 66, 'Sali di due gradini e torna a casa.', OKI, ['Arrivare in cima un po’ sotto: è la nota a cui fare più attenzione.']),
    sc('La nota su cui la melodia finisce e riposa si chiama…', ['nota di casa', 'nota di testa', 'nota muta'], 'Le frasi semplici di solito partono da lì e lì tornano.'),
    { t: 'ordina', d: 'Ascolta: che cosa fa la voce?', giusto: ['Sale', 'Sale', 'Scende', 'Scende'], audio: suona('C4 D4 E4 D4 C4*2').audio },
    li('Partire dall’alto', mel('E4 D4 C4 -*1 E4 D4 C4*2', 'no'), 66, 'In discesa la voce tende a cadere troppo. Scendi con calma.', ['L’ultima nota è esattamente la nota di casa.'], ['Lasciarsi andare come in un sospiro.']),
    sc('Scendendo, molte voci…', ['scendono troppo', 'salgono', 'si fermano'], 'Pensa ogni gradino un po’ più piccolo.')] },
  { id: 'cinque-note', titolo: 'Cinque note', passi: [
    sp('La scala dei cantanti', ['Cinque note in fila, su e giù: è il riscaldamento più usato. Una <b>scala</b> è una fila di note vicine.'], suona('C4 D4 E4 F4 G4 F4 E4 D4 C4*2', 96)),
    li('Cinque note, piano', mel('C4 D4 E4 F4 G4 F4 E4 D4 C4*2'), 72, 'Un solo respiro per tutta la frase, se ci arrivi.', OKI, ['Spingere sulla nota più alta: alleggerisci mentre sali.']),
    sc('Quante note diverse ci sono in questo esercizio?', ['Cinque', 'Nove', 'Tre'], 'Se ne cantano nove, ma quattro ritornano.', suona('C4 D4 E4 F4 G4 F4 E4 D4 C4*2', 96)),
    li('Con la “gi”', mel('C4 D4 E4 F4 G4 F4 E4 D4 C4*2', 'gi'), 76, 'La “gi” fa partire ogni nota in modo netto.', ['Ogni nota ha un inizio chiaro.'], ['Indurire la lingua.']),
    sc('Mentre sali verso la nota più alta…', ['alleggerisco il suono', 'spingo più forte', 'alzo il mento'], 'La forza stringe la gola, la leggerezza la apre.'),
    li('Solo la discesa', mel('G4 F4 E4 D4 C4*2 -*1 G4 F4 E4 D4 C4*2'), 76, 'La prima nota è già in alto: immaginala bene prima.', ['Parti giusto al primo colpo.'], ['Raggiungere la prima nota scivolando da sotto.']),
    sc('Una scala è…', ['una fila di note vicine', 'una nota molto lunga', 'un esercizio per le gambe'], 'Sale o scende un gradino alla volta.'),
    pr('Riscaldamento di un minuto', ['Fai “brrr” su cinque note, su e giù. Poi ricomincia appena più in alto.', 'Continua finché resta comodo, poi torna giù.'], ['Alla fine la voce è più sciolta di prima.'], ['Continuare a salire quando comincia a stringere.'], 60)] },
  { id: 'salti', titolo: 'I salti', passi: [
    sp('Saltare un gradino', ['Un <b>salto</b> è quando la voce passa sopra una o più note.', 'Segreto: canta in testa le note in mezzo, poi salta.'], suona('C4 E4 C4 -*1 C4 G4 C4*2')),
    li('Il salto piccolo', mel('C4*2 E4*2 C4*2'), 72, 'Pensa “uno, due, tre” in silenzio, poi salta dal primo al terzo.', OKI, ['Atterrare una nota sopra o sotto.']),
    li('Con i gradini, poi senza', mel('C4 D4 E4*2 -*1 C4 E4*2'), 70, 'Prima passi da tutte le note, poi salti sulla stessa.', ['Le due note alte sono identiche.'], ['Fidarsi della memoria: riascolta.']),
    sc('Passo o salto?', ['Salto', 'Passo'], 'In mezzo resta fuori una nota.', v([['C4', 2], ['E4', 2]], 80)),
    sc('Ascolta queste due note: passo o salto?', ['Passo', 'Salto'], 'Sono due note vicine.', v([['E4', 2], ['F4', 2]], 80)),
    li('Il salto grande', mel('C4*2 G4*2 C4*3'), 72, 'Dalla prima alla quinta nota della scala. Spazio in bocca, come in uno sbadiglio.', ['La nota alta arriva leggera, non gridata.'], ['Alzare le spalle prima del salto.']),
    sc('Come prepari un salto difficile?', ['Immagino le note in mezzo', 'Chiudo la gola', 'Trattengo il fiato'], 'È come contare i gradini prima di saltarli.'),
    li('Tre note di un accordo', mel('C4 E4 G4 E4 C4*2'), 72, 'Prima, terza e quinta nota: insieme formano un <b>accordo</b>, tre note che stanno bene suonate insieme.', OKI, ['Correre sulla nota di mezzo.'])] },
  { id: 'ascoltarsi', titolo: 'Ascoltarsi', passi: [
    sp('La voce che senti non è quella vera', ['Mentre canti ti senti anche attraverso le ossa: per questo la tua voce registrata sembra diversa.', 'È normale non riconoscersi. Dopo qualche giorno ci si abitua.']),
    sc('Perché la voce registrata ti sembra strana?', ['Di solito ti senti anche dalle ossa', 'Il telefono la cambia di nota', 'Canti sempre stonato'], 'Gli altri ti hanno sempre sentito come nella registrazione.'),
    pr('Una mano all’orecchio', ['Metti una mano a conchetta dietro l’orecchio e canta “laaa”. Poi togli la mano.', 'Senti la differenza? Lo fanno anche i coristi.'], ['Con la mano ti senti molto più chiaramente.'], ['Coprire l’orecchio: va dietro, non sopra.'], 30),
    li('Prova con attenzione', mel('C4*2 D4*2 E4*2 C4*2'), 72, 'Canta con la mano all’orecchio e guarda la linea.', OKI, ['Guardare solo lo schermo: comanda l’orecchio.']),
    sc('Due voci insieme: sono intonate fra loro?', ['No, il suono ondeggia', 'Sì, sono identiche'], 'Quando due suoni quasi uguali si sovrappongono, il suono ondeggia.', { audio: { seq: [[[60], 2], [null, 1], [[60, 60.45], 3]], bpm: 70, strum: 'voce' } }),
    pr('Registrati', ['Apri il registratore: lo trovi in Suona. Canta le cinque note su e giù, poi riascoltati.', 'Cerca una cosa sola che ti piace e una sola da migliorare.'], ['Hai trovato entrambe.'], ['Giudicare tutto insieme.'], 90),
    { t: 'ordina', d: 'Come migliorare una frase: metti in ordine', giusto: ['Mi registro', 'Mi riascolto', 'Scelgo una cosa', 'La riprovo'] },
    sc('Quante cose conviene correggere alla volta?', ['Una', 'Tutte', 'Nessuna'], 'Una cosa alla volta si sistema davvero.')] }
] },
{ id: 'melodie', titolo: 'Prime melodie', desc: 'Frasi vere, respiri al posto giusto, espressione', livello: 'base', lezioni: [
  { id: 'fra-martino-voce', titolo: 'Fra Martino', passi: [
    sp('Una melodia che conosci', ['È un <b>canone</b>: più persone cantano la stessa melodia partendo una dopo l’altra. Qui la impari da solo.', 'Usa “la”: le parole confondono, per ora conta l’altezza.'], suona('C4 D4 E4 C4 C4 D4 E4 C4 E4 F4 G4*2 E4 F4 G4*2', 100)),
    li('Le prime due frasi', mel('C4 D4 E4 C4 C4 D4 E4 C4'), 80, 'La seconda è uguale alla prima.', OKI, ['Accelerare nella ripetizione.'], { brano: 'Canone popolare francese (“Frère Jacques”)' }),
    li('Le due frasi che salgono', mel('E4 F4 G4*2 E4 F4 G4*2'), 80, 'La nota lunga è la più alta: leggera.', ['La nota lunga resta ferma per due battiti.'], ['Calare di altezza sulla nota lunga.'], { brano: 'Canone popolare francese (“Frère Jacques”)' }),
    sc('Che cos’è un canone?', ['Stessa melodia, partenze diverse', 'Una canzone molto lenta', 'Una nota tenuta a lungo'], 'Le voci si rincorrono e stanno bene insieme.'),
    li('Tutto di seguito', mel('C4 D4 E4 C4 C4 D4 E4 C4 E4 F4 G4*2 E4 F4 G4*2'), 88, 'Respira fra una frase e l’altra, senza rubare tempo.', OKI, ['Prendere un respiro enorme: ne basta uno piccolo.'], { brano: 'Canone popolare francese (“Frère Jacques”)' }),
    sc('Quale frase senti?', ['Quella che sale con la nota lunga', 'La prima, che torna giù'], 'Tre note che salgono, e l’ultima dura il doppio.', suona('E4 F4 G4*2', 90)),
    { t: 'ordina', d: 'Metti in ordine quello che fa la prima frase', giusto: ['Sale', 'Sale', 'Torna a casa'], audio: suona('C4 D4 E4 C4', 90).audio },
    sc('Dove conviene respirare?', ['Fra una frase e l’altra', 'A metà di una frase', 'Dopo ogni nota'], 'Come leggendo: si respira alla virgola, non in mezzo a una parola.')] },
  { id: 'inno-voce', titolo: 'Inno alla gioia', passi: [
    sp('Quasi tutta a passi', ['Beethoven ha scritto questa melodia muovendosi per gradini vicini: per questo tutti riescono a cantarla.'], suona('E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4*1.5 D4*.5 D4*2', 110)),
    li('La prima metà', mel('E4 E4 F4 G4 G4 F4 E4 D4'), 84, 'Due note uguali all’inizio: tienile davvero uguali.', OKI, ['Far crescere la seconda nota rispetto alla prima.'], { brano: 'Ludwig van Beethoven, tema dalla Nona sinfonia (1824)' }),
    li('La seconda metà', mel('C4 C4 D4 E4 E4*1.5 D4*.5 D4*2'), 84, 'Verso la fine c’è una nota un po’ più lunga e una brevissima.', ['Si sente il piccolo slancio prima della nota finale.'], ['Fare tutte le note della stessa durata.'], { brano: 'Ludwig van Beethoven, tema dalla Nona sinfonia (1824)' }),
    sc('Perché questa melodia è facile da cantare?', ['Si muove quasi sempre a passi', 'È tutta su una nota', 'È velocissima'], 'I gradini vicini sono più facili dei salti.'),
    li('La frase intera', mel('E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4*1.5 D4*.5 D4*2'), 92, 'Un respiro piccolo a metà.', OKI, ['Finire senza fiato: canta più piano all’inizio.'], { brano: 'Ludwig van Beethoven, tema dalla Nona sinfonia (1824)' }),
    sc('Come finisce questa frase?', ['Resta in sospeso', 'Torna alla nota di casa'], 'Si ferma un gradino sopra casa: per questo aspetti il seguito.', suona('C4 C4 D4 E4 E4*1.5 D4*.5 D4*2', 100)),
    sc('E questa, come finisce?', ['Torna alla nota di casa', 'Resta in sospeso'], 'L’ultima nota è quella di riposo.', suona('C4 C4 D4 E4 D4*1.5 C4*.5 C4*2', 100)),
    li('Il finale che chiude', mel('C4 C4 D4 E4 D4*1.5 C4*.5 C4*2'), 88, 'Stessa partenza, ma questa volta torna a casa.', ['L’ultima nota è stabile e tranquilla.'], ['Lasciar cadere la voce sull’ultima nota.'], { brano: 'Ludwig van Beethoven, tema dalla Nona sinfonia (1824)' })] },
  { id: 'legato', titolo: 'Legato e staccato', passi: [
    sp('Due modi di unire le note', ['<b>Legato</b>: una nota scorre nell’altra, senza buchi. <b>Staccato</b>: ogni nota è breve e separata, come un punto.'], v([['C4', 1], ['D4', 1], ['E4', 1], ['D4', 1], ['C4', 1], [null, 1], ['C4', .3], [null, .7], ['D4', .3], [null, .7], ['E4', .3], [null, .7], ['D4', .3], [null, .7], ['C4', .3], [null, .7]], 100)),
    li('Legato', mel('C4 D4 E4 F4 E4 D4 C4*2', 'uu'), 72, 'Una sola “uuu” che cambia altezza, senza riattaccare.', ['La linea non si interrompe mai.'], ['Dare un colpetto a ogni nota.']),
    pr('Staccato', ['Canta “ha, ha, ha” sulle cinque note, brevissimo. La mano sulla pancia sente un piccolo scatto ogni volta.'], ['Il colpo parte dalla pancia, non dalla gola.'], ['Fare un colpo secco in gola: è faticoso per la voce.'], 40),
    sc('Come sono cantate queste note?', ['Staccate', 'Legate'], 'Fra una nota e l’altra c’è silenzio.', v([['C4', .3], [null, .7], ['E4', .3], [null, .7], ['G4', .3], [null, .7]], 90)),
    sc('E queste note, come sono?', ['Legate', 'Staccate'], 'Il suono non si ferma mai.', v([['C4', 1], ['E4', 1], ['G4', 1], ['E4', 1], ['C4', 1]], 90)),
    { t: 'abbina', d: 'Abbina la parola al suo significato', coppie: [['Legato', 'Senza buchi'], ['Staccato', 'Note brevi e separate'], ['Glissato', 'Scivolare fra due note']] },
    pr('Dal piano al forte', ['Una nota comoda. Comincia pianissimo, cresci, poi torna piano. Tutto in un respiro.'], ['La nota non cambia altezza mentre cambia volume.'], ['Diventare forte stringendo il collo.'], 45),
    sc('Crescendo di volume, l’altezza della nota…', ['resta uguale', 'deve salire', 'deve scendere'], 'Molte voci calano nel piano e crescono nel forte: tienila d’occhio.')] },
  { id: 'amazing', titolo: 'Una canzone lenta', passi: [
    sp('In tre, con calma', ['Questa melodia si conta in tre: <b>uno</b>, due, tre. Comincia con una nota di slancio prima dell’uno: si chiama <b>levare</b>.', 'Ha salti e note lunghe: è un buon traguardo per questo livello.'], suona('G3 C4*2 E4*.5 C4*.5 E4*2 D4 C4*2 A3 G3*2', 100)),
    li('Prima frase', mel('G3 C4*2 E4*.5 C4*.5 E4*2 D4', 'na'), 76, 'La prima nota è bassa e breve, poi un salto verso casa.', OKI, ['Appesantire la nota di slancio.'], { brano: '“Amazing Grace”, melodia tradizionale americana' }),
    li('Seconda frase', mel('C4*2 A3 G3*2', 'na'), 76, 'Scende fino alla nota da cui sei partito.', ['L’ultima nota resta piena anche se è bassa.'], ['Spingere in basso: le note gravi si lasciano andare.'], { brano: '“Amazing Grace”, melodia tradizionale americana' }),
    sc('Che cos’è il levare?', ['Lo slancio prima dell’uno', 'La nota più alta di tutte', 'Il silenzio finale'], 'Dà la spinta, come il passo prima di un salto.'),
    li('Le due frasi insieme', mel('G3 C4*2 E4*.5 C4*.5 E4*2 D4 C4*2 A3 G3*2', 'na'), 84, 'Un respiro piccolo dopo la prima frase.', OKI, ['Correre sulle due note brevi.'], { brano: '“Amazing Grace”, melodia tradizionale americana' }),
    li('La frase che si apre', mel('G3 C4*2 E4*.5 C4*.5 E4*2 D4 G4*4', 'na'), 84, 'Comincia uguale, poi vola in alto. Spazio in bocca.', ['La nota alta arriva senza sforzo.'], ['Aspettarla con paura: prepara il respiro prima.'], { brano: '“Amazing Grace”, melodia tradizionale americana' }),
    sc('Fino a quanto si conta in questa melodia?', ['Tre', 'Quattro', 'Cinque'], 'Uno, due, tre: la nota lunga cade sull’uno.', suona('G3 C4*2 E4*.5 C4*.5 E4*2 D4', 100)),
    sp('E adesso', ['Prendi una canzone che ami, cantala a un’altezza comoda e registrati mentre canti la prima strofa.', 'Se vuoi andare oltre, un coro o un insegnante sentono cose che un’app non può sentire.'])] }
] }
] });
}
