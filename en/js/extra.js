/* Oltre le lezioni: programma del giorno, test di livello, basi musicali, registratore, statistiche.
   Ogni funzione riceve X, gli attrezzi di app.js (disegno delle schermate, navigazione, motore). */
(function () {
'use strict';
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], M = window.Musica, D = window.Disegni, A = window.Suono, C = window.Corsi, Dt = window.Dati, GI = window.Giochi;

/* ---------- basi musicali ---------- */
const TONI = { C: 0, G: 7, D: 2, A: 9, E: 4, F: 5, Am: 9, Em: 4, Dm: 2, Bm: 11 }, MIN = t => /m$/.test(t);
const SCALA = { dur: [0, 2, 4, 5, 7, 9, 11], min: [0, 2, 3, 5, 7, 8, 10] }, QUAL = { dur: ['', 'm', 'm', '', '', 'm', 'dim'], min: ['m', 'dim', '', 'm', 'm', '', ''] };
const DIE = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'], BEM = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
const nomeClasse = (n, t) => (['F', 'Dm'].includes(t) ? BEM : DIE)[((n % 12) + 12) % 12];
/* giri: gradi 1-7; '57' = quinto grado con settima; blues: tutti con settima */
const GIRI = [
  { id: 'pop', nome: 'Pop', desc: 'The progression behind hundreds of songs', modo: 'dur', gradi: [1, 5, 6, 4] },
  { id: 'doo', nome: 'Doo-wop progression', desc: 'The one from Fifties and Sixties songs', modo: 'dur', gradi: [1, 6, 2, 57] },
  { id: 'tre', nome: 'Three chords', desc: 'The minimum to accompany almost anything', modo: 'dur', gradi: [1, 4, 57, 1] },
  { id: 'min', nome: 'Wistful', desc: 'Minor, goes down and back up', modo: 'min', gradi: [1, 6, 3, 7] },
  { id: 'jazz', nome: 'Two, five, one', desc: 'The most common formula in jazz', modo: 'dur', gradi: [2, 57, 1, 1] },
  { id: 'blues', nome: 'Twelve-bar blues', desc: 'Twelve measures, three seventh chords', modo: 'dur', blues: 1, gradi: [17, 17, 17, 17, 47, 47, 17, 17, 57, 47, 17, 57] },
  { id: 'uno', nome: 'Just one chord', desc: 'To improvise without a care', modo: 'min', gradi: [1, 1, 1, 1] }];
const ACC = (t, g) => { const m = MIN(t) ? 'min' : 'dur', s7 = g > 9, k = s7 ? Math.floor(g / 10) : g, r = nomeClasse(TONI[t] + SCALA[m][k - 1], t), q = s7 ? '7' : QUAL[m][k - 1]; return { r, q, n: r + q, pc: M.midi(r + '4') % 12, int: q === 'm' ? [0, 3, 7] : q === '7' ? [0, 4, 7, 10] : q === 'dim' ? [0, 3, 6] : [0, 4, 7] }; };
const STILI = [
  { id: 'pop', nome: 'Pop', bar: 4, bpm: 84 }, { id: 'rock', nome: 'Rock', bar: 4, bpm: 104 }, { id: 'ballata', nome: 'Ballad', bar: 4, bpm: 66 }, { id: 'disco', nome: 'Disco', bar: 4, bpm: 112 }, { id: 'shuffle', nome: 'Shuffle', bar: 4, bpm: 88 }, { id: 'valzer', nome: 'Waltz', bar: 3, bpm: 92 }, { id: 'bossa', nome: 'Bossa', bar: 4, bpm: 116 }];
const vicino = (pc, c) => { let m = c - 6; while (((m % 12) + 12) % 12 !== pc) m++; return m; };
/* eventi di tutto il giro. parti: {b batteria, s basso, a accordi} */
function costruisci(stile, accordi, bpm, parti) {
  const q = 60 / bpm, bar = stile.bar, ev = [], B = (t, k, v) => ev.push([t * q, k, v]), T = 1 / 3;
  accordi.forEach((a, i) => {
    const o = i * bar, ult = i === accordi.length - 1 && accordi.length > 2, r = 33 + ((a.pc - 33 % 12) + 12) % 12, quinta = r + (a.q === 'dim' ? 6 : 7), v = a.int.map(x => vicino((a.pc + x) % 12, 60)).sort((x, y) => x - y), bs = (t, m, d, w = .85) => { if (parti.s) ev.push([(o + t) * q, 'basso:' + m, w, d * q * .92]); }, ac = (t, d, w = .3, st = 'piano') => { if (parti.a) v.forEach((m, j) => ev.push([(o + t) * q + (st === 'chitarra' ? j * .018 : 0), st + ':' + m, w, d * q * .96])); }, dr = (t, k, w) => { if (parti.b) B(o + t, k, w); };
    if (stile.id === 'pop') { for (let k = 0; k < 8; k++) dr(k / 2, 'piatto', k % 2 ? .45 : .7); dr(0, 'cassa', .9); dr(2, 'cassa', .85); dr(2.5, 'cassa', .7); dr(1, 'rullante', .7); dr(3, 'rullante', .75); if (ult) { dr(3.5, 'rullante', .55); } bs(0, r, 1.5); bs(1.5, r, .5, .6); bs(2, r, 1); bs(3, quinta, 1, .7); ac(0, 2); ac(2, 1.5, .24); ac(3.5, .5, .18); }
    if (stile.id === 'rock') { for (let k = 0; k < 8; k++) dr(k / 2, 'piatto', k % 2 ? .5 : .8); dr(0, 'cassa', 1); dr(1.5, 'cassa', .75); dr(2, 'cassa', .95); dr(1, 'rullante', .9); dr(3, 'rullante', .95); if (ult) { dr(3.5, 'rullante', .7); dr(2.5, 'rullante', .5); } for (let k = 0; k < 8; k++) bs(k / 2, r, .5, k % 2 ? .65 : .85); ac(0, 1.4, .3, 'chitarra'); ac(1.5, 1, .26, 'chitarra'); ac(2.5, 1.4, .26, 'chitarra'); }
    if (stile.id === 'ballata') { for (let k = 0; k < 4; k++) dr(k, 'piatto', .45); dr(0, 'cassa', .75); dr(2.5, 'cassa', .5); dr(2, 'rullante', .45); bs(0, r, 2.4, .75); bs(2.5, r, 1.5, .55); const g = [v[0], v[1], v[2], v[1], v[2], v[1], v[2], v[1]]; if (parti.a) g.forEach((m, k) => ev.push([(o + k / 2) * q, 'chitarra:' + m, .46, q * 1.8])); }
    if (stile.id === 'disco') { for (let k = 0; k < 4; k++) { dr(k, 'cassa', 1); dr(k + .5, 'piatto', .95); } dr(1, 'rullante', .7); dr(3, 'rullante', .75); for (let k = 0; k < 8; k++) bs(k / 2, r + (k % 2 ? 12 : 0), .45, k % 2 ? .6 : .85); ac(.5, .4, .24); ac(1.5, .4, .24); ac(2.5, .4, .24); ac(3.5, .4, .24); }
    if (stile.id === 'shuffle') { for (let k = 0; k < 4; k++) { dr(k, 'piatto', .7); dr(k + 2 * T, 'piatto', .45); } dr(0, 'cassa', .9); dr(2, 'cassa', .85); dr(1, 'rullante', .75); dr(3, 'rullante', .8); const w = [r, r + a.int[1], quinta, a.int[3] ? r + 9 : r + a.int[1]]; w.forEach((m, k) => bs(k, m, 1)); ac(2 * T, .4, .24); ac(1 + 2 * T, .5, .22); ac(2 + 2 * T, .4, .24); ac(3 + 2 * T, .4, .2); }
    if (stile.id === 'valzer') { dr(0, 'cassa', .85); dr(1, 'piatto', .7); dr(2, 'piatto', .65); bs(0, i % 2 ? quinta : r, 1); ac(1, .8, .27); ac(2, .8, .25); }
    if (stile.id === 'bossa') { for (let k = 0; k < 8; k++) dr(k / 2, 'piatto', k % 2 ? .3 : .45); dr(0, 'cassa', .7); dr(1.5, 'cassa', .45); dr(2, 'cassa', .7); dr(3.5, 'cassa', .45); for (const t of (i % 2 ? [1, 2] : [0, 1.5, 3])) dr(t, 'legno', .5); bs(0, r, 1.5); bs(1.5, quinta, .5, .6); bs(2, quinta, 1.5, .75); bs(3.5, r, .5, .6); ac(0, .9, .3, 'chitarra'); ac(1.5, .9, .26, 'chitarra'); ac(2.5, 1.2, .28, 'chitarra'); }
  });
  return { ev, dur: accordi.length * bar * q };
}
/* la scala di cinque note che va bene su tutto il giro */
const pentatonica = (t, blues) => (MIN(t) || blues ? [0, 3, 5, 7, 10] : [0, 2, 4, 7, 9]).map(x => nomeClasse(TONI[t] + x, blues ? 'F' : t));
function basi(X, el) {
  const S = Dt.s, B = { stile: 'pop', giro: 'pop', tono: 'C', bpm: 84, b: true, s: true, a: true, vista: ['ukulele', 'basso', 'piano'].includes(S.corso) ? S.corso : 'chitarra', ...(S.base || {}) }; let qui = -1, on = false;
  const g = () => GIRI.find(x => x.id === B.giro) || GIRI[0], st = () => STILI.find(x => x.id === B.stile) || STILI[0], toni = () => Object.keys(TONI).filter(t => MIN(t) === (g().modo === 'min')), acc = () => g().gradi.map(x => ACC(B.tono, x)), salva = () => { S.base = B; Dt.salvaQui(); };
  const fig = a => { if (B.vista === 'basso') return D.suBasso(a.pc); const def = B.vista !== 'piano' && M.tuttiAccordi[B.vista][a.n]; if (def) return D.accordo({ n: '', def }); const v = a.int.map(x => vicino((a.pc + x) % 12, 64)).sort((x, y) => x - y), lo = Math.min(60, ...v), hi = Math.max(71, ...v), giu = m => [1, 3, 6, 8, 10].includes(m % 12) ? m - 1 : m, su = m => [1, 3, 6, 8, 10].includes(m % 12) ? m + 1 : m; return D.tastiera({ da: M.daMidi(giu(lo)), a: M.daMidi(su(hi)), evid: v.map(m => M.daMidi(m, /b/.test(a.r))) }); };
  function disegna() {
    if (!toni().includes(B.tono)) B.tono = g().modo === 'min' ? 'Am' : 'C'; const ac = acc();
    el.innerHTML = `<p>A <b>backing track</b> is the accompaniment: drums, bass and chords that repeat while you play or sing on top.</p>
    <div class="base-ora${B.vista === 'basso' ? ' larga' : ''}"><div class="fig grande"></div><div class="poi-b"><small>poi</small><b class="pross"></b></div></div><div class="beat">${'<i></i>'.repeat(st().bar)}</div>
    <div class="giro-b">${ac.map((a, i) => `<span data-k="${i}">${M.sigla(a.n)}</span>`).join('')}</div><button class="pr via-b" style="width:100%;min-height:72px;font-size:22px;margin:14px 0">Start it</button>
    <div class="riga"><button class="mn">−5</button><b class="vel"></b><button class="pl">+5</button></div>${B.vista === 'basso' ? '<p class="pic" style="margin:10px 0 0">1 is the root of the chord, 5 the fifth, 8 the octave. Turn off the bass below and play it yourself.</p>' : ''}
    <div class="campo"><label for="b-vi">Show the chords for</label><select id="b-vi">${[['chitarra', 'Guitar'], ['ukulele', 'Ukulele'], ['basso', 'Bass'], ['piano', 'Piano']].map(x => `<option value="${x[0]}" ${x[0] === B.vista ? 'selected' : ''}>${x[1]}</option>`).join('')}</select></div>
    <div class="campo"><label for="b-st">Style</label><select id="b-st">${STILI.map(x => `<option value="${x.id}" ${x.id === B.stile ? 'selected' : ''}>${x.nome}</option>`).join('')}</select></div>
    <div class="campo"><label for="b-gi">Chord progression<small>${g().desc}</small></label><select id="b-gi">${GIRI.map(x => `<option value="${x.id}" ${x.id === B.giro ? 'selected' : ''}>${x.nome}</option>`).join('')}</select></div>
    <div class="campo"><label for="b-to">Key<small>The home note of the progression</small></label><select id="b-to">${toni().map(t => `<option value="${t}" ${t === B.tono ? 'selected' : ''}>${M.nome(t[0] + '4')} ${MIN(t) ? 'minor' : 'major'}</option>`).join('')}</select></div>
    <div class="riga parti">${[['b', 'Drums'], ['s', 'Bass'], ['a', 'Chords']].map(x => `<button data-p="${x[0]}" aria-pressed="${B[x[0]]}" class="${B[x[0]] ? 'pr' : ''}">${x[1]}</button>`).join('')}</div>
    <h2 style="margin-top:28px">Try improvising</h2><p>These five notes sound good over the whole progression. Together they’re called the <b>pentatonic scale</b>: play them in any order, no rush.</p><div class="giro-b note">${pentatonica(B.tono, g().blues).map(n => `<span>${M.nome(n + '4')}</span>`).join('')}</div>
    <p class="pic">Remove a part and play it yourself: for example, turn off the chords and be the rhythm guitar.</p>`;
    $('.vel', el).textContent = B.bpm + ' per minute'; mostra(0); if (on) $('.via-b', el).textContent = 'Stop';
    $('.via-b', el).onclick = () => on ? stop() : parti(); $('.mn', el).onclick = () => { B.bpm = Math.max(50, B.bpm - 5); cambia(); }; $('.pl', el).onclick = () => { B.bpm = Math.min(160, B.bpm + 5); cambia(); }; $('#b-vi', el).onchange = e => { B.vista = e.target.value; salva(); disegna(); };
    $('#b-st', el).onchange = e => { B.stile = e.target.value; B.bpm = st().bpm; cambia(); }; $('#b-gi', el).onchange = e => { B.giro = e.target.value; cambia(); }; $('#b-to', el).onchange = e => { B.tono = e.target.value; cambia(); }; $$('[data-p]', el).forEach(b => { b.onclick = () => { B[b.dataset.p] = !B[b.dataset.p]; if (!B.b && !B.s && !B.a) B[b.dataset.p] = true; cambia(); }; });
  }
  function mostra(i) { const ac = acc(); qui = i; $('.grande', el).innerHTML = fig(ac[i % ac.length]); $('.pross', el).textContent = M.sigla(ac[(i + 1) % ac.length].n); $$('[data-k]', el).forEach(x => x.classList.toggle('ora', +x.dataset.k === i)); }
  const cambia = () => { salva(); const era = on; if (on) stop(); disegna(); if (era) parti(); };
  function parti() { const b = $('.via-b', el); b.textContent = 'Getting ready…'; b.disabled = true; setTimeout(() => { if (!el.isConnected) return; b.disabled = false; b.textContent = 'Stop'; on = true; const s = st(), q = 60 / B.bpm, { ev, dur } = costruisci(s, acc(), B.bpm, B), intro = [...Array(s.bar)].map((_, i) => [i * q, i ? 'clicD' : 'clicF', .8]); let ub = -1; X.sveglio(true); A.zitto(); A.base.vai(ev, dur, t => { if (t < 0 || !el.isConnected) return; const k = Math.floor(t / q + .02), i = Math.floor(k / s.bar) % acc().length; if (k !== ub) { ub = k; $$('.beat i', el).forEach((e, j) => e.classList.toggle('on', j === k % s.bar)); if (i !== qui) mostra(i); } }, s.bar * q, intro); }, 40); }
  function stop() { on = false; A.base.ferma(); A.zitto(); X.sveglio(false); const b = $('.via-b', el); if (b) b.textContent = 'Start it'; $$('.beat i', el).forEach(e => e.classList.remove('on')); mostra(0); }
  disegna(); X.pulisci(() => { if (on) { on = false; A.base.ferma(); } });
}

/* ---------- registratore ---------- */
let prese = [];
function registratore(X, el) {
  let mr = null, st = null, t0 = 0, giro = 0, n = prese.length, misura = null;
  const mmss = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  el.innerHTML = `<p>Record yourself and listen back: it’s the most honest way to find out how you sound. Recordings stay on this device and disappear when you close the page.</p><button class="pr rec" style="width:100%;min-height:84px;font-size:23px">Record</button><div class="vol" style="margin-top:14px"><i></i></div><p class="dire" aria-live="polite" style="min-height:1.4em"></p><div class="prese"></div><div class="ver o"><h3>Listen back and ask yourself</h3><ul><li>Is the beat steady, or do I rush the easy bits?</li><li>Do the notes stay clean until the end?</li><li>What do I already like?</li></ul></div>`;
  const Y = $('.dire', el), R = $('.rec', el), lista = () => { $('.prese', el).innerHTML = prese.map((p, i) => `<div class="presa"><b>Recording ${p.n}<small>${mmss(p.d)}</small></b><audio controls playsinline src="${p.u}"></audio><div class="riga"><button data-l="${i}">Slow motion</button><button data-s="${i}">Save</button><button class="lieve" data-x="${i}">Delete</button></div></div>`).join(''); $$('[data-l]', el).forEach(b => { b.onclick = () => { const a = $$('.presa audio', el)[b.dataset.l], l = a.playbackRate === 1; a.playbackRate = l ? .7 : 1; b.textContent = l ? 'Normal speed' : 'Slow motion'; a.play(); }; }); $$('[data-s]', el).forEach(b => { b.onclick = async () => { const p = prese[b.dataset.s], r = await Dt.scarica(`diesis-${p.n}.${p.e}`, p.b); X.avviso(r ? 'Recording saved to your files.' : r === false ? 'Not saved.' : 'I can’t save files here.'); }; }); $$('[data-x]', el).forEach(b => { b.onclick = () => { URL.revokeObjectURL(prese[b.dataset.x].u); prese.splice(b.dataset.x, 1); lista(); }; }); }; lista();
  const chiudi = () => { clearInterval(giro); if (st) st.getTracks().forEach(t => t.stop()); st = null; if (misura) misura(); misura = null; R.textContent = 'Record'; R.classList.remove('rosso'); $('.vol i', el).style.width = 0; X.sveglio(false); };
  R.onclick = async () => {
    if (mr) { if (mr.state !== 'inactive') mr.stop(); return; } if (!window.MediaRecorder) { Y.textContent = 'This browser can’t record. Try an up-to-date Safari or Chrome.'; return; }
    A.zitto(); $$('audio', el).forEach(a => a.pause()); R.disabled = true;
    try { st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); } catch (e) { Y.textContent = A.erroreMic(e).replace('You can also go on without it.', 'Or use your phone’s voice recorder.'); R.disabled = false; return; } R.disabled = false; if (!el.isConnected) return chiudi();
    const tipo = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg'].find(x => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(x)), pezzi = []; mr = new MediaRecorder(st, tipo ? { mimeType: tipo } : {}); mr.ondataavailable = e => { if (e.data.size) pezzi.push(e.data); };
    mr.onstop = () => { const d = (performance.now() - t0) / 1000, ty = mr.mimeType || tipo || 'audio/mp4'; mr = null; chiudi(); if (!pezzi.length) return; const b = new Blob(pezzi, { type: ty }); prese.unshift({ n: ++n, d, b, u: URL.createObjectURL(b), e: /mp4/.test(ty) ? 'm4a' : /ogg/.test(ty) ? 'ogg' : 'webm' }); if (prese.length > 6) URL.revokeObjectURL(prese.pop().u); if (el.isConnected) { Y.textContent = 'Done. Listen to it below.'; lista(); } };
    const c = A.audio(), src = c.createMediaStreamSource(st), an = c.createAnalyser(), bf = new Float32Array(1024); an.fftSize = 1024; src.connect(an); misura = () => src.disconnect(); t0 = performance.now(); mr.start(500); R.textContent = 'Stop'; R.classList.add('rosso'); X.sveglio(true);
    giro = setInterval(() => { const s = (performance.now() - t0) / 1000; an.getFloatTimeDomainData(bf); let e = 0; for (const x of bf) e += x * x; $('.vol i', el).style.width = A.livello(Math.sqrt(e / bf.length)); Y.textContent = 'Recording… ' + mmss(s); if (s > 300 && mr) mr.stop(); }, 120);
  };
  X.pulisci(() => { if (mr && mr.state !== 'inactive') { mr.onstop = null; mr.stop(); } mr = null; if (st) chiudi(); }); X.pausa(() => { if (mr && mr.state !== 'inactive') mr.stop(); });
}

/* ---------- programma del giorno ---------- */
/* tre tappe: scaldarsi, imparare, suonare. Cambiano ogni giorno e si adattano a dove sei debole */
function programma() {
  const S = Dt.s, g = Dt.giorno(); if (!S.prog || S.prog.g !== g || !C.c[S.prog.c]) {
    const c = C.c[S.corso] ? S.corso : C.ordine()[0], k = Math.floor(Date.now() / 864e5), rip = Dt.daRipassare().length, deb = debole(); let gi = { chitarra: ['manico', 'diagrammi', 'tempo'], piano: ['tasti', 'leggi'], batteria: ['tempo', 'memoria'], canto: ['fine', 'intervalli'], orecchio: ['modo', 'fine', 'intervalli'], ukulele: ['diagrammi', 'tempo'], basso: ['manico', 'tempo'], flauto: ['fori', 'leggi', 'tempo'], basi: ['leggi', 'memoria', 'tempo', 'dettato'], comporre: ['memoria', 'modo'] }[c] || ['leggi', 'memoria']; gi = deb && deb.gioco ? deb.gioco : gi[k % gi.length]; const n = Object.keys(S.les).filter(x => x.startsWith(c + '/')).length, suona = c === 'comporre' ? ['lab'] : c === 'chitarra' && n > 8 ? [['canzone'], ['cambi'], ['brano'], ['cambi']][k % 4] : c === 'piano' && n > 8 ? (k % 3 === 0 ? ['canzone'] : k % 3 === 1 ? ['brano'] : null) : c === 'ukulele' && n > 4 ? (k % 2 ? ['canzone'] : ['cambi']) : c === 'canto' && n > 4 && k % 2 ? ['canzone'] : c === 'basso' && n > 6 || c === 'flauto' && n > 4 ? ['brano'] : null;
    S.prog = { g, c, v: [rip ? ['ripasso'] : ['gioco', gi], ['lezione'], suona || ['gioco', ['memoria', 'tempo', 'intervalli', 'modo', 'leggi'].filter(x => x !== gi)[k % 4]]], f: [] }; Dt.salvaQui(); }
  return S.prog;
}
const segnaProg = (tipo, det) => { const p = programma(), i = p.v.findIndex((v, j) => !p.f.includes(j) && (v[0] === tipo || tipo === 'brano' && v[0] === 'canzone') && (tipo !== 'gioco' || !v[1] || v[1] === det)); if (i >= 0) { p.f.push(i); Dt.salvaQui(); } return i >= 0; };
const tappa = v => { const pr = Dt.prossima(programma().c) || C.tutte(programma().c)[0]; if (v[0] === 'ripasso') return { t: 'Review your mistakes', s: 'The ones due today', h: 'ripassa' }; if (v[0] === 'lezione') return { t: pr.titolo, s: 'Lesson in ' + window.Musica.minuscolo(C.META[pr.corso].nome), h: `lezione-${pr.corso}-${pr.id}` }; if (v[0] === 'brano') return { t: 'Play a piece', s: 'Any one you like, from the Songbook', h: 'canzoniere' }; if (v[0] === 'canzone') return { t: 'Sing and play', s: 'A whole song, with lyrics and chords', h: 'canzoni' }; if (v[0] === 'cambi') return { t: 'One-minute changes', s: 'Two chords, back and forth', h: 'strumento-cambi' }; if (v[0] === 'lab') return { t: 'Write something of your own', s: 'In the Lab, at least two measures', h: 'strumento-laboratorio' }; const g = GI.lista.find(x => x.id === v[1]) || GI.lista[0]; return { t: g.nome, s: 'Game: ' + window.Musica.minuscolo(g.desc[0]) + g.desc.slice(1), h: 'gioco-' + g.id }; };
const prossimaTappa = () => { const p = programma(), i = p.v.findIndex((_, j) => !p.f.includes(j)); return i < 0 ? null : tappa(p.v[i]); };
function cartaProgramma(X) { const p = programma(), fatte = p.f.length, i = p.v.findIndex((_, j) => !p.f.includes(j)); return `<details class="prog"><summary><b>Today’s plan</b><small>${fatte === 3 ? 'Complete' : `${fatte} of 3`}</small><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></summary><p class="pic">Three stops, about fifteen minutes.</p><ol>${p.v.map((v, j) => { const t = tappa(v), f = p.f.includes(j); return `<li class="${f ? 'si' : j === i ? 'ora' : ''}"><i>${f ? X.ico('ok') : j + 1}</i><span><b>${f && v[0] === 'lezione' ? 'Lesson done' : t.t}</b><small>${t.s}</small></span></li>`; }).join('')}</ol>${i >= 0 ? `<a class="btn" href="#${tappa(p.v[i]).h}" style="width:100%">${fatte ? 'Go to the next stop' : 'Start the plan'}</a>` : ''}</details>`; }

/* ---------- test di livello ---------- */
function livello(X, c) {
  const u = C.c[c] ? C.c[c].unita : null; if (!u) return void (location.hash = 'percorso'); X.corso(c); let j = 0, passate = 0;
  const dom = x => X.mischia(x.lezioni.flatMap(l => l.passi).filter(p => C.DOMANDE.has(p.t) && !['ritmo', 'batteria', 'abbina'].includes(p.t) && !p.mostra)).slice(0, 3);
  const fine = () => { Dt.s.corso = c; Dt.segna(5, false); Dt.salva(); const pr = Dt.prossima(c); X.finale({ umore: passate ? 'festa' : 'ok', titolo: passate ? `Start from: ${pr ? pr.unita.titolo : 'end of course'}` : 'Start from the beginning', testo: passate ? `${passate === 1 ? 'The first unit is marked as done' : `The first ${passate} units are marked as done`}. You can still open them whenever you want.` : 'It’s the right spot: the first lessons give you the words to understand everything else.', box: [[passate, passate === 1 ? 'unit skipped' : 'units skipped'], ['+5', 'points'], [u.length, 'units in total']], pulsanti: [...(pr ? [['Start: ' + pr.titolo, `lezione-${c}-${pr.id}`, 'pr']] : []), ['Go to the path', 'percorso', pr ? '' : 'pr']] }); };
  const giro = () => { if (j >= u.length) return fine(); const q = dom(u[j]); if (q.length < 2) return fine(); X.lancia({ tipo: 'verifica', titolo: 'Test', passi: q, torna: 'percorso', sopra: `Test, unit ${j + 1} of ${u.length}: ${u[j].titolo}`, fine(r) { if (r.dom >= 2 && r.giuste >= Math.max(2, q.length - 1)) { Dt.s.ver[c + '/' + u[j].id] = Date.now(); passate++; j++; giro(); } else fine(); } }); };
  X.finale({ umore: 'ok', titolo: 'Placement test', testo: `Three questions for each ${C.META[c].nome} unit. We keep going as long as you answer well, then we stop and you start from there. ${['chitarra', 'ukulele', 'basso', 'flauto', 'piano', 'canto', 'batteria'].includes(c) ? 'The test checks what you know, not how you play.' : ''}`, box: [['2-5', 'minutes'], [u.length, 'units'], ['0', 'grades']], pulsanti: [['Start the test', 'livello-' + c, 'pr'], ['I’d rather start from zero', 'percorso']] });
  $('.fine .btn.pr').onclick = e => { e.preventDefault(); if (!Dt.s.suono) return X.provaAudio(giro); giro(); };
}

/* ---------- statistiche ---------- */
const AB = { teoria: ['Theory', null], lettura: ['Reading notes', 'leggi'], ritmo: ['Rhythm', 'tempo'], orecchio: ['Ear', 'intervalli'], tastiera: ['Keyboard', 'tasti'], manico: ['Guitar neck', 'manico'] };
const punteggi = () => Object.keys(AB).map(k => ({ k, n: AB[k][0], gioco: AB[k][1], v: Dt.s.ab[k] })).filter(x => x.v && x.v[1] >= 8).map(x => ({ ...x, p: Math.round(x.v[0] / x.v[1] * 100) })).sort((a, b) => b.p - a.p);
function debole() { const p = punteggi(); return p.length >= 2 && p.at(-1).p < 85 ? p.at(-1) : null; }
function statistiche(X, el) {
  const S = Dt.s, set = 12, oggi = new Date(), dow = (oggi.getDay() + 6) % 7, tot = set * 7, g0 = tot - (6 - dow) - 1, min = Object.values(S.gg).reduce((a, g) => a + (g.m || 0), 0) / 60, p = punteggi(), cel = [], mesi = []; let um = -1;
  for (let i = 0; i < tot; i++) { const fa = g0 - i, k = fa >= 0 ? Dt.prima(fa) : null, g = k && S.gg[k], pt = g ? g.p : 0, d = new Date(oggi); d.setDate(d.getDate() - fa); if (i % 7 === 0) { const m = d.getMonth(); mesi.push(m !== um && fa >= 0 ? (window.Musica.LINGUA !== 'it' ? new Date(2026, m, 5).toLocaleDateString(window.Musica.LINGUA, { month: 'short' }) : ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'][m]) : ''); um = m; } cel.push(`<i class="${fa < 0 ? 'fut' : ''}" data-v="${pt ? pt < 15 ? 1 : pt < 35 ? 2 : 3 : 0}" title="${k ? `${d.getDate()}/${d.getMonth() + 1}: ${pt} points` : ''}"></i>`); }
  el.innerHTML = `<div class="tre"><div><b>${min < 60 ? Math.round(min) : (min / 60).toFixed(1).replace('.', window.Musica.LINGUA === 'en' ? '.' : ',')}</b>${min < 60 ? (Math.round(min) === 1 ? 'minute of practice' : 'minutes of practice') : 'hours of practice'}</div><div><b>${Object.keys(S.gg).length}</b>${Object.keys(S.gg).length === 1 ? 'active day' : 'active days'}</div><div><b>${Dt.record()}</b>${Dt.record() === 1 ? 'day in a row, your best' : 'days in a row, your best'}</div></div>
  <h2>Last twelve weeks</h2><div class="cal"><div class="mesi">${mesi.map(m => `<span>${m}</span>`).join('')}</div><div class="celle" role="img" aria-label="Calendar of practice days">${cel.join('')}</div></div><p class="pic">The darker the square, the more points you earned that day.</p>
  <h2 style="margin-top:30px">Where you’re strong</h2>${p.length ? `<div class="forze">${p.map(x => `<div><span>${x.n}</span><b>${x.p}%</b><i><u style="width:${x.p}%"></u></i></div>`).join('')}</div><p class="pic">Right answers on the first try. The latest ones count more.</p>${debole() ? `<p>What needs work is <b>${window.Musica.LINGUA === 'de' ? debole().n : debole().n.toLowerCase()}</b>.${debole().gioco ? ` <a href="#gioco-${debole().gioco}">Train it with a game</a>` : ''}</p>` : ''}` : '<p>After a few lessons you’ll see here what you’re surest of and what’s worth reviewing.</p>'}
  <h2 style="margin-top:30px">Courses</h2><div class="forze">${C.ordine().map(c => { const t = C.tutte(c), f = t.filter(l => S.les[c + '/' + l.id] || Dt.unitaFatta(l.unita)).length; return `<div data-corso="${c}"><span>${c === 'piano' ? 'Piano' : C.META[c].nome}</span><b>${f} of ${t.length}</b><i><u style="width:${f / t.length * 100}%"></u></i></div>`; }).join('')}</div>`;
}

/* ---------- cerca ---------- */
/* senza accenti, apostrofi e maiuscole: "perche" trova "Perché", "la minore" trova "La minore" */
const liscio = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’'`´]/g, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
let indice = null;
function voci(X) {
  if (indice) return indice; indice = [];
  for (const k in C.lez) { const l = C.lez[k], int = l.passi.map(p => [p.titolo, p.brano].filter(x => typeof x === 'string').join(' ')).join(' '); indice.push({ g: 'Lessons', t: l.titolo, s: `${C.META[l.corso].nome}, ${l.unita.titolo}`, h: `lezione-${l.corso}-${l.id}`, l, i: C.META[l.corso].icona, a: liscio(l.titolo), b: liscio(l.unita.titolo + ' ' + int) }); }
  for (const b of X.brani()) indice.push({ g: 'Pieces', t: b.tit, s: b.p.brano || '', h: 'brano-' + b.id, i: C.META[b.k.split('/')[0]].icona, a: liscio(b.tit), b: liscio(b.p.brano || '') });
  for (const c of window.Canzoni.lista) indice.push({ g: 'Pieces', t: c.titolo, s: 'Lyrics and chords. ' + c.autore, h: 'canzone-' + c.id, i: C.META.canto.icona, a: liscio(c.titolo), b: liscio(c.autore + ' ' + c.nota + ' song lyrics chords sing') });
  const E1 = window.Disegni.esc; for (const c of window.Mie.lista()) indice.push({ g: 'Pieces', t: E1(c.n), s: 'Added by you', h: 'mia-' + c.id, i: C.META.canto.icona, a: liscio(c.n), b: liscio(c.x.slice(0, 1500)) });
  for (const c of Object.values(Dt.s.lab)) if (c.b) indice.push({ g: 'Pieces', t: E1(c.n), s: 'Written by you in the Lab', h: 'lab-' + c.id, i: C.META.comporre.icona, a: liscio(c.n), b: 'laboratorio' });
  for (const s of X.strumenti()) indice.push({ g: 'Tools and games', t: s[1], s: s[2], h: 'strumento-' + s[0], i: s[3], a: liscio(s[1]), b: liscio(s[2]) });
  for (const g of GI.lista) indice.push({ g: 'Tools and games', t: g.nome, s: 'Game: ' + g.desc.charAt(0).toLowerCase() + g.desc.slice(1), h: 'gioco-' + g.id, i: g.icona, a: liscio(g.nome), b: liscio(g.desc) });
  for (const p of window.Strumenti.PAROLE) indice.push({ g: 'Words', t: p[0], s: p[1], a: liscio(p[0]), b: liscio(p[1]) });
  return indice;
}
function trova(X, q) {
  const w = liscio(q).split(' ').filter(Boolean); if (!w.length) return [];
  return voci(X).map(v => { let n = 0; for (const x of w) { const ini = (' ' + v.a).includes(' ' + x); if (ini) n += v.a.startsWith(x) ? 4 : 3; else if (x.length > 2 && v.a.includes(x)) n += 2; else if ((' ' + v.b).includes(' ' + x)) n += 1; else return null; } return { v, n }; }).filter(Boolean).sort((a, b) => b.n - a.n);
}
function cerca(X, el) {
  indice = null; /* le canzoni tue possono essere cambiate */
  el.innerHTML = `<label class="pic" for="tr">Lessons, pieces, games and words</label><input type="text" id="tr" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" placeholder="for example: chord"><div class="esiti" aria-live="polite"></div>`;
  const I = $('#tr', el), R = $('.esiti', el), fai = () => {
    const r = trova(X, I.value); if (!liscio(I.value)) { R.innerHTML = `<p class="pic" style="margin-top:16px">Try</p><div class="riga">${['Chord', 'Time', 'Staff', 'Arpeggio', 'Beethoven'].map(x => `<button>${x}</button>`).join('')}</div>`; $$('button', R).forEach(b => { b.onclick = () => { I.value = b.textContent; fai(); }; }); return; }
    if (!r.length) { R.innerHTML = '<p style="margin-top:20px">Nothing found. Try a single word or a shorter one.</p>'; return; }
    R.innerHTML = ['Lessons', 'Pieces', 'Tools and games', 'Words'].map(g => { const v = r.filter(x => x.v.g === g).slice(0, 8).map(x => x.v); return !v.length ? '' : `<h2 style="margin-top:26px">${g}</h2>` + (g === 'Parole' ? `<dl>${v.map(p => `<dt>${p.t}</dt><dd>${p.s}</dd>`).join('')}</dl>` : `<ul class="voci">${v.map(x => { const ch = x.l && !Dt.aperta(x.l); return `<li>${ch ? '<div class="spenta">' : `<a href="#${x.h}">`}${X.ico(x.i)}<span>${x.t}<small>${x.s}${ch ? '. Opens later on' : ''}</small></span>${ch ? '</div>' : '</a>'}</li>`; }).join('')}</ul>`); }).join('');
  };
  I.oninput = fai; fai(); if (matchMedia('(hover:hover)').matches) I.focus();
}

/* ---------- riepilogo di un'unità: tutte le spiegazioni, senza domande ---------- */
function guida(X, c, id) {
  const u = C.c[c] && C.c[c].unita.find(x => x.id === id); if (!u) return void (location.hash = 'percorso'); X.corso(c); const Z = window.Passi.pezzi, au = [];
  const carta = p => `<article class="carta-g"><h3>${p.titolo || p.d || ''}</h3>${Z.fig(p.fig)}${p.audio ? `<button data-au="${au.push(p.audio) - 1}">${Z.ICO.suona}Listen</button>` : ''}${Z.par(p.testo && [].concat(p.testo))}${Z.verifiche(p)}</article>`;
  $('#app').innerHTML = `<div class="in" style="padding-top:18px"><a class="btn lieve" href="#percorso" style="margin-left:-12px">Back to the path</a><h1>${u.titolo}</h1><p>The unit summary: all the explanations, no questions. Tap a lesson to open it.</p>${u.lezioni.map(l => { const s = l.passi.filter(p => p.t === 'spiega' || p.t === 'pratica'); return `<details class="gd"><summary>${l.titolo}${Dt.fatta(c + '/' + l.id) ? '<small>lesson done</small>' : ''}</summary>${s.map(carta).join('')}${Dt.aperta(l) ? `<a class="btn" href="#lezione-${c}-${l.id}" style="width:100%;margin-bottom:18px">${Dt.fatta(c + '/' + l.id) ? 'Redo the lesson' : 'Go to the lesson'}</a>` : ''}</details>`; }).join('')}</div>`;
  $$('[data-au]').forEach(b => { b.onclick = () => { $$('[data-au]').forEach(x => x.classList.remove('va')); if (!Dt.s.suono) return X.provaAudio(() => { location.hash = 'percorso'; }); b.classList.add('va'); A.suona(au[b.dataset.au], null, () => b.classList.remove('va')); }; }); const pr = u.lezioni.findIndex(l => !Dt.fatta(c + '/' + l.id)); $$('.gd')[Math.max(0, pr)].open = true;
}

/* ---------- cambi di accordo in un minuto ---------- */
const COPPIE = [['Em', 'Am'], ['Am', 'E'], ['Am', 'C'], ['Em', 'G'], ['C', 'G'], ['G', 'D'], ['D', 'A'], ['Am', 'Dm'], ['C', 'F'], ['Em', 'B7'], ['Am', 'F']].filter(c => c.every(a => M.tuttiAccordi.chitarra[a]));
const COPPIE_U = [['C', 'Am'], ['Am', 'F'], ['C', 'F'], ['C', 'G7'], ['F', 'G7'], ['C7', 'F'], ['C', 'G'], ['Am', 'Dm'], ['Dm', 'G7'], ['G', 'Em'], ['G', 'D7']].filter(c => c.every(a => M.tuttiAccordi.ukulele[a]));
let coppia = -1, coppiaU = -1;
function cambi(X, el) {
  const uke = M.strumento === 'ukulele', LC = uke ? COPPIE_U : COPPIE, chiave = c => 'cambi-' + (uke ? 'u-' : '') + c.join('-'), rec = c => (Dt.s.rec[chiave(c)] || {}).v || 0, primo = uke ? coppiaU : coppia;
  let i = primo >= 0 ? primo : Math.max(0, LC.findIndex(c => !rec(c))), t = null, sec = 60, n = 0, sentiti = -1; const nota = a => { const m = /^([A-G][#b]?)(.*)$/.exec(a); return { r: M.midi(m[1] + '4') % 12, q: m[2] }; };
  const  bravo = v => v >= 60 ? 'Concert level: move on to the next pair.' : v >= 40 ? 'Great, you’re ready to use them in a song.' : v >= 20 ? 'Good. Your fingers are starting to move on their own.' : 'Normal at first. Lift your fingers together, not one at a time.';
  X.pulisci(() => { clearInterval(t); A.mic.stop(); A.zitto(); X.sveglio(false); });
  const ini = () => { clearInterval(t); t = null; A.mic.stop(); if (uke) coppiaU = i; else coppia = i; const c = LC[i];
    el.innerHTML = `<p>One minute of switching back and forth between two chords. Count 1 every time the new chord sounds clean: it’s the most useful exercise for playing songs.</p>
    <div class="campo"><label for="cp">Pair</label><select id="cp">${LC.map((x, k) => `<option value="${k}" ${k === i ? 'selected' : ''}>${M.sigla(x[0])} and ${M.sigla(x[1])}${rec(x) ? ' (' + rec(x) + ')' : ''}</option>`).join('')}</select></div>
    <div class="due-acc">${c.map(a => `<button data-a="${a}" aria-label="Listen to ${M.ACCORDI[a].nome || a}">${D.figura({ k: 'accordo', n: a })}</button>`).join('')}</div>
    <p class="pic">Tap them to hear them. ${rec(c) ? `Your record is ${rec(c)} changes.` : 'You don’t have a record for this pair yet.'}</p><div class="scelta-r"><div id="e-mc">Let the microphone count<small>Experimental. It hears which of the two chords you’re playing, not whether it’s clean: you correct the number.</small></div><button class="leva" role="switch" id="mc" aria-checked="${!!Dt.s.contaMic}" aria-labelledby="e-mc"></button></div><p class="dire" aria-live="polite" style="margin:0"></p><button class="btn pr vai-c" style="width:100%;min-height:66px;margin-top:14px">Start</button>
    <p class="pic">A buzzing chord doesn’t count.</p>`; window.Strumenti.quale(el, () => cambi(X, el)); $('#mc', el).onclick = e => { Dt.s.contaMic = !Dt.s.contaMic; Dt.salvaQui(); e.currentTarget.setAttribute('aria-checked', !!Dt.s.contaMic); };
    $('#cp', el).onchange = e => { i = +e.target.value; ini(); $('#cp', el).focus(); }; $$('[data-a]', el).forEach(b => { b.onclick = () => window.Strumenti.suonaAccordo(b.dataset.a); }); $('.vai-c', el).onclick = () => Dt.s.suono ? via() : X.provaAudio(() => { location.hash = 'strumenti'; setTimeout(() => { location.hash = 'strumento-cambi'; }, 30); }); };
  const via = async () => { const c = LC[i]; sentiti = -1; let corre = false;
    if (Dt.s.contaMic) { let f = null; try { A.zitto(); await A.mic.start((r, q) => { if (!corre || !el.isConnected) return; f = f || window.Udito.contacambi(() => A.mic.ultimi(window.Udito.N), A.mic.sr, c.map(nota), k => { sentiti = k; const o = $('.conta-m', el); if (o) o.textContent = `${k} ${k === 1 ? 'change' : 'changes'}`; }, { m: .08 }); f(r.rms, q); }); sentiti = 0; } catch (e) { const y = $('.dire', el); if (y) { y.textContent = A.erroreMic(e) + ' Or turn off the counting above.'; y.className = 'dire male'; } return; } if (!el.isConnected || !$('.vai-c', el)) return A.mic.stop(); }
    X.sveglio(true); let p = 4; sec = 60;
    el.innerHTML = `<div class="due-acc">${c.map(a => `<div>${D.figura({ k: 'accordo', n: a })}</div>`).join('')}</div><p class="conto" role="timer">${p}</p><p class="ist" style="text-align:center">Put your fingers on ${M.sigla(c[0])}</p>${sentiti >= 0 ? '<p class="conta-m" aria-hidden="true">0 changes</p>' : ''}<button class="stop" style="width:100%">Stop</button>`; $('.stop', el).onclick = ini;
    const clic = f => A.legno(f ? 1 : .55); clic(0);
    const fine = Date.now() + 4000; t = setInterval(() => { if (!el.isConnected) return clearInterval(t); const m = Date.now() - fine, N = $('.conto', el);
      if (m < 0) { const q = Math.ceil(-m / 1000); if (q !== p) { p = q; N.textContent = q; clic(0); } return; }
      const r = Math.max(0, 60 - Math.floor(m / 1000)); if (r !== sec || p) { if (p) { p = 0; corre = true; $('.ist', el).textContent = sentiti >= 0 ? 'Go! I’ll keep count' : 'Go! Count the clean changes'; clic(1); } sec = r; N.textContent = r; if (r <= 3 && r) clic(0); }
      if (!r) { clearInterval(t); corre = false; A.mic.stop(); clic(1); X.sveglio(false); chiedi(); } }, 100); };
  const chiedi = () => { const c = LC[i]; n = sentiti > 0 ? sentiti : rec(c) || 10; el.innerHTML = `<h2>Time! How many clean changes?</h2>${sentiti > 0 ? `<p>I heard ${sentiti}. Remove the ones that didn’t sound good, or correct me if I got it wrong.</p>` : sentiti === 0 ? '<p>I didn’t recognize any changes with the microphone: type in the number yourself.</p>' : ''}<div class="quanti"><button data-d="-5">−5</button><button data-d="-1">−1</button><output class="conto">${n}</output><button data-d="1">+1</button><button data-d="5">+5</button></div><button class="btn pr salva" style="width:100%">Save</button><button class="lieve rifai" style="width:100%">Redo without saving</button>`;
    $$('[data-d]', el).forEach(b => { b.onclick = () => { n = Math.min(150, Math.max(0, n + +b.dataset.d)); $('output', el).textContent = n; }; }); $('.rifai', el).onclick = ini;
    $('.salva', el).onclick = () => { const k = chiave(c), v = rec(c), nuovo = n > v; if (nuovo) Dt.s.rec[k] = { v: n, t: Date.now() }; if (n) { Dt.segna(5, false); Dt.tempo(60); segnaProg('cambi'); } Dt.salva(); X.finale({ umore: nuovo && n ? 'festa' : 'ok', titolo: `${n} ${n === 1 ? 'change' : 'changes'} in one minute`, testo: (nuovo && v ? `New record: it was ${v}. ` : v && !nuovo ? `The record is still ${v}. ` : '') + bravo(n), box: [[n, n === 1 ? 'change' : 'changes'], [n ? '+5' : '0', 'points'], [Math.max(n, v), 'record']], pulsanti: [['Again', 'strumento-cambi', 'pr'], ['Back to tools', 'strumenti']] }); }; };
  ini();
}

/* ---------- promemoria: un evento che si ripete, per il calendario del telefono ---------- */
function promemoria(ora, durata = 15) {
  const p = n => String(n).padStart(2, '0'), d = new Date(), [h, m] = ora.split(':').map(Number); if (d.getHours() * 60 + d.getMinutes() >= h * 60 + m) d.setDate(d.getDate() + 1);
  const g = `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}`, u = new Date().toISOString().replace(/[-:]|\.\d+/g, '');
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Diesis//Promemoria//IT', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT', 'UID:diesis-' + u + '@diesis', 'DTSTAMP:' + u, `DTSTART:${g}T${p(h)}${p(m)}00`, `DURATION:PT${durata}M`, 'RRULE:FREQ=DAILY', 'SUMMARY:Diesis: a little music', 'DESCRIPTION:Three stops\\, about fifteen minutes.', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Diesis: a little music', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
}
window.Extra = { guida, cerca, trova, cambi, promemoria, COPPIE, basi, registratore, programma, segnaProg, prossimaTappa, cartaProgramma, livello, statistiche, costruisci, ACC, GIRI, STILI, TONI };
})();
