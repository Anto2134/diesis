/* Canzoni da cantare e accompagnare. Testi e melodie di pubblico dominio.
   Formato di una riga: [accordo] nota:durata:sillaba | ... ; "sil-" continua la parola, "_" allunga la sillaba prima, "-" come nota = pausa.
   bar = unità per battuta, bpm = unità al minuto, lev = unità della battuta iniziale incompleta (levare). */
Corsi.canzoni = [
{ id: 'twinkle', titolo: 'Twinkle, Twinkle, Little Star', autore: 'Melodia francese del Settecento, testo di Jane Taylor, 1806', lingua: 'inglese', bar: 4, bpm: 96, tono: 'C', nota: 'Sei note e tre accordi: la prima da provare.', parti: [['', [
  '[C] C4:1:Twin- C4:1:kle, G4:1:twin- G4:1:kle, | [F] A4:1:lit- A4:1:tle [C] G4:2:star, |',
  '[F] F4:1:how F4:1:I [C] E4:1:won- E4:1:der | [G7] D4:1:what D4:1:you [C] C4:2:are! |',
  '[C] G4:1:Up G4:1:a- [F] F4:1:bove F4:1:the | [C] E4:1:world E4:1:so [G7] D4:2:high, |',
  '[C] G4:1:like G4:1:a [F] F4:1:dia- F4:1:mond | [C] E4:1:in E4:1:the [G7] D4:2:sky. |',
  '[C] C4:1:Twin- C4:1:kle, G4:1:twin- G4:1:kle, | [F] A4:1:lit- A4:1:tle [C] G4:2:star, |',
  '[F] F4:1:how F4:1:I [C] E4:1:won- E4:1:der | [G7] D4:1:what D4:1:you [C] C4:2:are! |']]] },
{ id: 'fra-martino', titolo: 'Fra Martino', autore: 'Canone popolare', lingua: 'italiano', bar: 4, bpm: 104, tono: 'C', nota: 'Quasi tutta su un accordo solo.', parti: [['', [
  '[C] C4:1:Fra D4:1:Mar- E4:1:ti- C4:1:no, | C4:1:cam- D4:1:pa- E4:1:na- C4:1:ro, |',
  'E4:1:dor- F4:1:mi G4:2:tu? | E4:1:dor- F4:1:mi G4:2:tu? |',
  'G4:.5:Suo- A4:.5:na G4:.5:le F4:.5:cam- E4:1:pa- C4:1:ne, | G4:.5:suo- A4:.5:na G4:.5:le F4:.5:cam- E4:1:pa- C4:1:ne, |',
  'C4:1:din [G7] G3:1:don [C] C4:2:dan, | C4:1:din [G7] G3:1:don [C] C4:2:dan. |']]] },
{ id: 'happy-birthday', titolo: 'Happy Birthday', autore: 'Patty e Mildred Hill, 1893', lingua: 'inglese', bar: 3, bpm: 100, lev: 1, tono: 'G', nota: 'Al posto di “name” metti il nome di chi festeggia.', parti: [['', [
  'D4:.75:Hap- D4:.25:py | [G] E4:1:birth- D4:1:day G4:1:to | [D7] F#4:2:you,',
  'D4:.75:hap- D4:.25:py | E4:1:birth- D4:1:day A4:1:to | [G] G4:2:you,',
  'D4:.75:hap- D4:.25:py | D5:1:birth- B4:1:day, G4:1:dear | [C] F#4:1:name, E4:1:_',
  'C5:.75:hap- C5:.25:py | [G] B4:1:birth- G4:1:day [D7] A4:1:to | [G] G4:2:you!']]] },
{ id: 'donna-mobile', titolo: 'La donna è mobile', autore: 'Giuseppe Verdi, dal Rigoletto, 1851. Testo di Francesco Maria Piave', lingua: 'italiano', bar: 3, bpm: 144, tono: 'C', nota: 'Un’aria d’opera con due accordi. Si conta in tre.', parti: [['', [
  '[C] E4:1:La E4:1:don- E4:1:na è | [G7] G4:.75:mo- F4:.25:bi- D4:2:le, |',
  'D4:1:qual D4:1:piu- D4:1:ma al | [C] F4:.75:ven- E4:.25:_ C4:2:to, |',
  'E4:1:mu- D4:1:ta C4:1:d’ac- | [G7] C4:.75:cen- B3:.25:_ B3:2:to |',
  'D4:1:e C4:1:di A3:1:pen- | [C] A3:.75:sie- G3:.25:_ G3:2:ro. |',
  'E4:1:Sem- E4:1:pre E4:1:un’a- | [G7] G4:.75:ma- F4:.25:bi- D4:2:le |',
  'D4:1:leg- D4:1:gia- D4:1:dro | [C] F4:.75:vi- E4:.25:_ C4:2:so, |',
  'E4:1:in D4:1:pian- C4:1:to o in | [G7] C4:.75:ri- B3:.25:_ B3:2:so, |',
  'D4:1:è C4:1:men- A3:1:zo- | [C] A3:.75:gne- G3:.25:_ G3:2:ro. |']]] },
{ id: 'clementine', titolo: 'Oh My Darling, Clementine', autore: 'Canzone popolare americana, pubblicata nel 1884', lingua: 'inglese', bar: 3, bpm: 108, lev: 1, tono: 'G', nota: 'Due accordi, in tre.', parti: [['Strofa', [
  'G4:.5:In G4:.5:a | [G] G4:1:cav- D4:1:ern, B4:.5:in B4:.5:a | B4:1:can- G4:1:yon,',
  'G4:.5:ex- B4:.5:ca- | D5:1:vat- D5:1:ing C5:.5:for B4:.5:a | [D7] A4:2:mine,',
  'A4:.5:dwelt B4:.5:a | C5:1:mi- C5:1:ner, B4:.5:for- A4:.5:ty- | [G] B4:1:ni- G4:1:ner,',
  'G4:.5:and B4:.5:his | [D7] A4:1:daugh- D4:1:ter F#4:.5:Cle- A4:.5:men- | [G] G4:2:tine.']], ['Ritornello', [
  'G4:.5:Oh G4:.5:my | G4:1:dar- D4:1:ling, B4:.5:oh B4:.5:my | B4:1:dar- G4:1:ling,',
  'G4:.5:oh B4:.5:my | D5:1:dar- D5:1:ling C5:.5:Cle- B4:.5:men- | [D7] A4:2:tine,',
  'A4:.5:thou B4:.5:art | C5:1:lost C5:1:and B4:.5:gone A4:.5:for- | [G] B4:1:ev- G4:1:er,',
  'G4:.5:dread- B4:.5:ful | [D7] A4:1:sor- D4:1:ry, F#4:.5:Cle- A4:.5:men- | [G] G4:2:tine.']]] },
{ id: 'saints', titolo: 'When the Saints Go Marching In', autore: 'Spiritual tradizionale americano', lingua: 'inglese', bar: 4, bpm: 138, tono: 'G', nota: 'Il classico delle bande di New Orleans.', parti: [['', [
  '[G] -:1 G4:1:Oh, B4:1:when C5:1:the | D5:4:saints | -:1 G4:1:go B4:1:march- C5:1:ing | D5:4:in, |',
  '-:1 G4:1:oh, B4:1:when C5:1:the | D5:2:saints B4:2:go | G4:2:march- B4:2:ing | [D7] A4:4:in, |',
  '-:1 B4:1:I B4:1:want A4:1:to | [G] G4:3:be G4:1:in | [G7] B4:2:that D5:2:num- | [C] C5:4:ber, |',
  '-:2 B4:1:when C5:1:the | [G] D5:2:saints B4:2:go | [D7] G4:2:march- A4:2:ing | [G] G4:4:in. |']]] },
{ id: 'santa-lucia', titolo: 'Santa Lucia', autore: 'Canto napoletano, versione italiana di Teodoro Cottrau, 1849', lingua: 'italiano', bar: 3, bpm: 112, tono: 'G', nota: 'Barcarola: dondola come una barca.', parti: [['Strofa', [
  '[G] D4:1:Sul D4:1.5:ma- G4:.5:re | [D7] G4:.5:luc- F#4:.5:ci- F#4:2:ca | [C] C4:1:l’a- C4:1.5:stro E4:.5:d’ar- | [G] E4:.5:gen- D4:.5:_ D4:2:to. |',
  '[E7] B3:1:Pla- E4:1:ci- D4:1:da è | [Am] D4:.5:l’on- C#4:.5:_ C4:2:da, | [D7] C4:1:pro- B3:1:spe- A3:1:ro è il | [G] E4:1:ven- D4:2:to. |']], ['Ritornello', [
  '[G] B4:1:Ve- A4:1:ni- G4:1:te al- | [Am] F#4:.5:l’a- E4:.5:gi- A4:2:le | [C] A4:1:bar- G4:1:chet- E4:1:ta | [G] C#4:.5:mi- D4:.5:_ G4:2:a, |',
  'B4:.5:San- G4:.5:_ G4:.5:ta D4:.5:_ D4:.5:Lu- B3:.5:_ | [Am] C4:.5:ci- A4:.5:_ A4:2:a! | [D7] A4:1:San- B4:1.5:ta A4:.5:Lu- | [G] A4:1:ci- G4:2:a! |']]] },
{ id: 'inno-gioia', titolo: 'Inno alla gioia', autore: 'Ludwig van Beethoven, 1824. Testo di Friedrich Schiller, 1785', lingua: 'tedesco', bar: 4, bpm: 112, tono: 'C', nota: 'Il tema dell’inno europeo.', parti: [['', [
  '[C] E4:1:Freu- E4:1:de, F4:1:schö- G4:1:ner | [G] G4:1:Göt- F4:1:ter- E4:1:fun- D4:1:ken, |',
  '[C] C4:1:Toch- C4:1:ter D4:1:aus E4:1:E- | E4:1.5:ly- [G] D4:.5:si- D4:2:um, |',
  '[C] E4:1:wir E4:1:be- F4:1:tre- G4:1:ten | [G] G4:1:feu- F4:1:er- E4:1:trun- D4:1:ken, |',
  '[C] C4:1:Himm- C4:1:li- D4:1:sche, E4:1:dein | [G7] D4:1.5:Hei- C4:.5:lig- [C] C4:2:tum! |',
  '[G] D4:1:Dei- D4:1:ne [C] E4:1:Zau- C4:1:ber | [G] D4:1:bin- E4:.5:den F4:.5:_ [C] E4:1:wie- C4:1:der, |',
  '[G] D4:1:was E4:.5:die F4:.5:_ [E7] E4:1:Mo- D4:1:de | [Am] C4:1:streng [D7] D4:1:ge- [G] G3:2:teilt; |',
  '[C] E4:1:al- E4:1:le F4:1:Men- G4:1:schen | [G] G4:1:wer- F4:1:den E4:1:Brü- D4:1:der, |',
  '[C] C4:1:wo C4:1:dein D4:1:sanf- E4:1:ter | [G7] D4:1.5:Flü- C4:.5:gel [C] C4:2:weilt. |']]] },
{ id: 'tu-scendi', titolo: 'Tu scendi dalle stelle', autore: 'Alfonso Maria de’ Liguori, Settecento', lingua: 'italiano', bar: 6, bpm: 150, lev: 1, tono: 'C', nota: 'Il canto degli zampognari. Si conta in sei, a due gruppi di tre.', parti: [['', [
  'G4:1:Tu | [C] G4:2:scen- A4:1:di G4:2:dal- F4:1:le | F4:1:stel- E4:2:_ E4:2:le,',
  'D4:1:o | E4:1:Re F4:1:_ G4:1:_ G4:1:del F4:1:_ E4:1:_ | [G7] D4:3:cie- D4:2:lo,',
  'E4:1:e | D4:2:vie- E4:1:ni in F4:2:u- E4:1:na | D4:3:grot- [F] A4:2:ta',
  'A4:1:al | [G7] G4:1:fred- A4:1:_ G4:1:_ F4:1:do al E4:1:_ D4:1:_ | [C] E4:3:ge- E4:2:lo,',
  'E4:1:e | [G7] D4:2:vie- E4:1:ni in F4:2:u- E4:1:na | D4:3:grot- [F] A4:2:ta',
  'A4:1:al | [G7] G4:1:fred- A4:1:_ G4:1:_ F4:1:do al E4:1:_ D4:1:_ | [C] C4:3:ge- C4:3:lo. |']], ['', [
  '[G7] F4:2:O F4:1:Bam- D4:1:bi- E4:1:_ F4:1:no | [C] E4:2:mio E4:1:di- E4:1:vi- F4:1:_ G4:1:no, |',
  '[G7] F4:2:io F4:1:ti D4:1:ve- E4:1:do F4:1:qui a | [C] E4:3:tre- E4:2:mar,',
  'D4:1:o | E4:1:Di- F4:1:_ G4:1:_ G4:1:o be- F4:1:_ E4:1:_ | [G7] D4:3:a- D4:2:to!',
  'E4:1:Ah, | D4:2:quan- E4:1:to F4:2:ti E4:1:co- | D4:3:stò [F] A4:3:l’a- | [G7] G4:1:ver- A4:1:_ G4:1:_ F4:1:mi a- E4:1:_ D4:1:_ | [C] C4:3:ma- C4:2:to.']]] },
{ id: 'jingle-bells', titolo: 'Jingle Bells', autore: 'James Lord Pierpont, 1857', lingua: 'inglese', bar: 4, bpm: 168, tono: 'G', nota: 'Il ritornello. Prima lento: accelerare è facile.', parti: [['', [
  '[G] B4:1:Jin- B4:1:gle B4:2:bells, | B4:1:jin- B4:1:gle B4:2:bells, |',
  'B4:1:jin- D5:1:gle G4:1.5:all A4:.5:the | B4:4:way! |',
  '[C] C5:1:Oh C5:1:what C5:1.5:fun C5:.5:it | [G] C5:1:is B4:1:to B4:1:ride B4:.5:in B4:.5:a |',
  '[A7] B4:1:one- A4:1:horse A4:1:o- B4:1:pen | [D7] A4:2:sleigh, D5:2:hey! |',
  '[G] B4:1:Jin- B4:1:gle B4:2:bells, | B4:1:jin- B4:1:gle B4:2:bells, |',
  'B4:1:jin- D5:1:gle G4:1.5:all A4:.5:the | B4:4:way! |',
  '[C] C5:1:Oh C5:1:what C5:1.5:fun C5:.5:it | [G] C5:1:is B4:1:to B4:1:ride B4:.5:in B4:.5:a |',
  '[D7] D5:1:one- D5:1:horse C5:1:o- A4:1:pen | [G] G4:4:sleigh. |']]] },
{ id: 'silent-night', titolo: 'Silent Night', autore: 'Franz Xaver Gruber, 1818. Testo inglese di John Freeman Young, 1859', lingua: 'inglese', bar: 3, bpm: 84, tono: 'G', nota: 'Lenta e dondolante, in tre.', parti: [['', [
  '[G] D4:1.5:Si- E4:.5:_ D4:1:lent | B3:3:night, | D4:1.5:ho- E4:.5:_ D4:1:ly | B3:3:night, |',
  '[D7] A4:2:all A4:1:is | F#4:3:calm, | [G] G4:2:all G4:1:is | D4:3:bright, |',
  '[C] E4:2:round E4:1:yon | G4:1.5:vir- F#4:.5:_ E4:1:gin | [G] D4:1.5:mo- E4:.5:ther D4:1:and | B3:3:child, |',
  '[C] E4:2:ho- E4:1:ly | G4:1.5:in- F#4:.5:fant E4:1:so | [G] D4:1.5:ten- E4:.5:der D4:1:and | B3:3:mild, |',
  '[D7] A4:2:sleep A4:1:in | C5:1.5:heav- A4:.5:en- F#4:1:ly | [G] G4:3:peace, | B4:3:_ |',
  'G4:1:sleep D4:1:_ B3:1:in | [D7] D4:1.5:heav- C4:.5:en- A3:1:ly | [G] G3:3:peace. | -:3 |']]] },
{ id: 'amazing-grace', titolo: 'Amazing Grace', autore: 'Melodia tradizionale americana, testo di John Newton, 1779', lingua: 'inglese', bar: 3, bpm: 84, lev: 1, tono: 'G', nota: 'Note lunghe e respiri ampi.', parti: [['', [
  'D4:1:A- | [G] G4:2:maz- B4:.5:ing G4:.5:_ | B4:2:grace, A4:1:how | [C] G4:2:sweet E4:1:the | [G] D4:2:sound',
  'D4:1:that | G4:2:saved B4:.5:a G4:.5:_ | B4:2:wretch A4:1:like | [D7] D5:3:me! | D5:2:_',
  'B4:1:I | [G] D5:2:once B4:.5:was G4:.5:_ | B4:2:lost, A4:1:but | [C] G4:2:now E4:1:am | [G] D4:2:found,',
  'D4:1:was | [Em] G4:2:blind, B4:.5:but G4:.5:_ | [D7] B4:2:now A4:1:I | [G] G4:3:see. | G4:2:_']]] },
{ id: 'auld-lang-syne', titolo: 'Auld Lang Syne', autore: 'Melodia scozzese, testo di Robert Burns, 1788', lingua: 'scozzese', bar: 4, bpm: 100, lev: 1, tono: 'D', nota: 'In mezzo mondo si canta a Capodanno. In Italia è il “Valzer delle candele”.', parti: [['Strofa', [
  'A3:1:Should | [D] D4:1.5:auld D4:.5:ac- D4:1:quain- F#4:1:tance | [A7] E4:1.5:be D4:.5:for- E4:1:got,',
  'F#4:1:and | [D] D4:1.5:nev- D4:.5:er F#4:1:brought A4:1:to | [G] B4:3:mind?',
  'B4:1:Should | [D] A4:1.5:auld F#4:.5:ac- F#4:1:quain- D4:1:tance | [A7] E4:1.5:be D4:.5:for- E4:1:got,',
  'F#4:1:and | [G] D4:1.5:auld B3:.5:_ [A7] B3:1:lang A3:1:_ | [D] D4:3:syne?']], ['Ritornello', [
  'B4:1:For | A4:1.5:auld F#4:.5:_ F#4:1:lang D4:1:_ | [A7] E4:1.5:syne, D4:.5:my E4:1:dear,',
  'B4:1:for | [D] A4:1.5:auld F#4:.5:_ F#4:1:lang A4:1:_ | [G] B4:3:syne,',
  'D5:1:we’ll | [D] A4:1.5:tak F#4:.5:a F#4:1:cup D4:1:o’ | [A7] E4:1.5:kind- D4:.5:ness E4:1:yet,',
  'F#4:1:for | [G] D4:1.5:auld B3:.5:_ [A7] B3:1:lang A3:1:_ | [D] D4:3:syne.']]] },
{ id: 'greensleeves', titolo: 'Greensleeves', autore: 'Ballata inglese del Cinquecento', lingua: 'inglese', bar: 6, bpm: 150, lev: 1, tono: 'Em', nota: 'In minore, dondolante. Quattro accordi che suonano bene con le corde a vuoto.', parti: [['Strofa', [
  'E4:1:A- | [Em] G4:2:las, A4:1:my B4:1.5:love, C5:.5:_ B4:1:you | [D] A4:2:do F#4:1:me D4:1.5:wrong, E4:.5:_',
  'F#4:1:to | [Em] G4:2:cast E4:1:me E4:1.5:off D#4:.5:_ E4:1:dis- | [B7] F#4:2:cour- D#4:1:teous- B3:2:ly,',
  'E4:1:and | [Em] G4:2:I A4:1:have B4:1.5:lov- C5:.5:_ B4:1:ed | [D] A4:2:you F#4:1:so D4:1.5:long, E4:.5:_',
  'F#4:1:de- | [Em] G4:1.5:light- F#4:.5:ing E4:1:in [B7] D#4:1.5:your C#4:.5:com- D#4:1:pa- | [Em] E4:6:ny. |']], ['Ritornello', [
  '[G] D5:3:Green- D5:1.5:sleeves C#5:.5:_ B4:1:was | [D] A4:2:all F#4:1:my D4:1.5:joy, E4:.5:_ F#4:1:_ |',
  '[Em] G4:2:Green- E4:1:sleeves E4:1.5:was D#4:.5:_ E4:1:my | [B7] F#4:2:de- D#4:1:_ B3:3:light, |',
  '[G] D5:3:Green- D5:1.5:sleeves C#5:.5:was B4:1:my | [D] A4:2:heart F#4:1:of D4:1.5:gold, E4:.5:_',
  'F#4:1:and | [Em] G4:1.5:who F#4:.5:but E4:1:my [B7] D#4:1.5:la- C#4:.5:dy D#4:1:Green- | [Em] E4:5:sleeves.']]] }
];
