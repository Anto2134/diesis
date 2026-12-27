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
  { id: 'pop', nome: 'Pop', desc: 'Die Akkordfolge von Hunderten Liedern', modo: 'dur', gradi: [1, 5, 6, 4] },
  { id: 'doo', nome: 'Doo-Wop', desc: 'Die aus den Liedern der Fünfziger und Sechziger', modo: 'dur', gradi: [1, 6, 2, 57] },
  { id: 'tre', nome: 'Drei Akkorde', desc: 'Das Minimum, um fast alles zu begleiten', modo: 'dur', gradi: [1, 4, 57, 1] },
  { id: 'min', nome: 'Melancholisch', desc: 'Moll, geht abwärts und wieder hoch', modo: 'min', gradi: [1, 6, 3, 7] },
  { id: 'jazz', nome: 'Zwei, fünf, eins', desc: 'Die häufigste Formel im Jazz', modo: 'dur', gradi: [2, 57, 1, 1] },
  { id: 'blues', nome: 'Zwölftaktiger Blues', desc: 'Zwölf Takte, drei Septakkorde', modo: 'dur', blues: 1, gradi: [17, 17, 17, 17, 47, 47, 17, 17, 57, 47, 17, 57] },
  { id: 'uno', nome: 'Nur ein Akkord', desc: 'Zum Erfinden ohne Nachdenken', modo: 'min', gradi: [1, 1, 1, 1] }];
const ACC = (t, g) => { const m = MIN(t) ? 'min' : 'dur', s7 = g > 9, k = s7 ? Math.floor(g / 10) : g, r = nomeClasse(TONI[t] + SCALA[m][k - 1], t), q = s7 ? '7' : QUAL[m][k - 1]; return { r, q, n: r + q, pc: M.midi(r + '4') % 12, int: q === 'm' ? [0, 3, 7] : q === '7' ? [0, 4, 7, 10] : q === 'dim' ? [0, 3, 6] : [0, 4, 7] }; };
const STILI = [
  { id: 'pop', nome: 'Pop', bar: 4, bpm: 84 }, { id: 'rock', nome: 'Rock', bar: 4, bpm: 104 }, { id: 'ballata', nome: 'Ballade', bar: 4, bpm: 66 }, { id: 'disco', nome: 'Disco', bar: 4, bpm: 112 }, { id: 'shuffle', nome: 'Shuffle', bar: 4, bpm: 88 }, { id: 'valzer', nome: 'Walzer', bar: 3, bpm: 92 }, { id: 'bossa', nome: 'Bossa', bar: 4, bpm: 116 }];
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
    el.innerHTML = `<p>Ein <b>Backing-Track</b> ist die Begleitung: Schlagzeug, Bass und Akkorde, die sich wiederholen, während du dazu spielst oder singst.</p>
    <div class="base-ora${B.vista === 'basso' ? ' larga' : ''}"><div class="fig grande"></div><div class="poi-b"><small>poi</small><b class="pross"></b></div></div><div class="beat">${'<i></i>'.repeat(st().bar)}</div>
    <div class="giro-b">${ac.map((a, i) => `<span data-k="${i}">${M.sigla(a.n)}</span>`).join('')}</div><button class="pr via-b" style="width:100%;min-height:72px;font-size:22px;margin:14px 0">Starten</button>
    <div class="riga"><button class="mn">−5</button><b class="vel"></b><button class="pl">+5</button></div>${B.vista === 'basso' ? '<p class="pic" style="margin:10px 0 0">1 ist der Grundton des Akkords, 5 die Quinte, 8 die Oktave. Schalte unten den Bass aus und spiele ihn selbst.</p>' : ''}
    <div class="campo"><label for="b-vi">Akkorde zeigen für</label><select id="b-vi">${[['chitarra', 'Gitarre'], ['ukulele', 'Ukulele'], ['basso', 'Bass'], ['piano', 'Klavier']].map(x => `<option value="${x[0]}" ${x[0] === B.vista ? 'selected' : ''}>${x[1]}</option>`).join('')}</select></div>
    <div class="campo"><label for="b-st">Stil</label><select id="b-st">${STILI.map(x => `<option value="${x.id}" ${x.id === B.stile ? 'selected' : ''}>${x.nome}</option>`).join('')}</select></div>
    <div class="campo"><label for="b-gi">Akkordfolge<small>${g().desc}</small></label><select id="b-gi">${GIRI.map(x => `<option value="${x.id}" ${x.id === B.giro ? 'selected' : ''}>${x.nome}</option>`).join('')}</select></div>
    <div class="campo"><label for="b-to">Tonart<small>Der Grundton der Akkordfolge</small></label><select id="b-to">${toni().map(t => `<option value="${t}" ${t === B.tono ? 'selected' : ''}>${M.nome(t[0] + '4')} ${MIN(t) ? 'Moll' : 'Dur'}</option>`).join('')}</select></div>
    <div class="riga parti">${[['b', 'Schlagzeug'], ['s', 'Bass'], ['a', 'Akkorde']].map(x => `<button data-p="${x[0]}" aria-pressed="${B[x[0]]}" class="${B[x[0]] ? 'pr' : ''}">${x[1]}</button>`).join('')}</div>
    <h2 style="margin-top:28px">Erfinde etwas</h2><p>Diese fünf Töne passen zur ganzen Akkordfolge. Zusammen heißen sie <b>pentatonische Tonleiter</b>: Spiele sie in beliebiger Reihenfolge, ohne Eile.</p><div class="giro-b note">${pentatonica(B.tono, g().blues).map(n => `<span>${M.nome(n + '4')}</span>`).join('')}</div>
    <p class="pic">Nimm eine Stimme weg und spiele sie selbst: Schalte zum Beispiel die Akkorde aus und übernimm die Rhythmusgitarre.</p>`;
    $('.vel', el).textContent = B.bpm + ' pro Minute'; mostra(0); if (on) $('.via-b', el).textContent = 'Stopp';
    $('.via-b', el).onclick = () => on ? stop() : parti(); $('.mn', el).onclick = () => { B.bpm = Math.max(50, B.bpm - 5); cambia(); }; $('.pl', el).onclick = () => { B.bpm = Math.min(160, B.bpm + 5); cambia(); }; $('#b-vi', el).onchange = e => { B.vista = e.target.value; salva(); disegna(); };
    $('#b-st', el).onchange = e => { B.stile = e.target.value; B.bpm = st().bpm; cambia(); }; $('#b-gi', el).onchange = e => { B.giro = e.target.value; cambia(); }; $('#b-to', el).onchange = e => { B.tono = e.target.value; cambia(); }; $$('[data-p]', el).forEach(b => { b.onclick = () => { B[b.dataset.p] = !B[b.dataset.p]; if (!B.b && !B.s && !B.a) B[b.dataset.p] = true; cambia(); }; });
  }
  function mostra(i) { const ac = acc(); qui = i; $('.grande', el).innerHTML = fig(ac[i % ac.length]); $('.pross', el).textContent = M.sigla(ac[(i + 1) % ac.length].n); $$('[data-k]', el).forEach(x => x.classList.toggle('ora', +x.dataset.k === i)); }
  const cambia = () => { salva(); const era = on; if (on) stop(); disegna(); if (era) parti(); };
  function parti() { const b = $('.via-b', el); b.textContent = 'Moment …'; b.disabled = true; setTimeout(() => { if (!el.isConnected) return; b.disabled = false; b.textContent = 'Stopp'; on = true; const s = st(), q = 60 / B.bpm, { ev, dur } = costruisci(s, acc(), B.bpm, B), intro = [...Array(s.bar)].map((_, i) => [i * q, i ? 'clicD' : 'clicF', .8]); let ub = -1; X.sveglio(true); A.zitto(); A.base.vai(ev, dur, t => { if (t < 0 || !el.isConnected) return; const k = Math.floor(t / q + .02), i = Math.floor(k / s.bar) % acc().length; if (k !== ub) { ub = k; $$('.beat i', el).forEach((e, j) => e.classList.toggle('on', j === k % s.bar)); if (i !== qui) mostra(i); } }, s.bar * q, intro); }, 40); }
  function stop() { on = false; A.base.ferma(); A.zitto(); X.sveglio(false); const b = $('.via-b', el); if (b) b.textContent = 'Starten'; $$('.beat i', el).forEach(e => e.classList.remove('on')); mostra(0); }
  disegna(); X.pulisci(() => { if (on) { on = false; A.base.ferma(); } });
}

/* ---------- registratore ---------- */
let prese = [];
function registratore(X, el) {
  let mr = null, st = null, t0 = 0, giro = 0, n = prese.length, misura = null;
  const mmss = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  el.innerHTML = `<p>Nimm dich auf und hör dich an: Ehrlicher erfährst du nicht, wie du klingst. Die Aufnahmen bleiben auf diesem Gerät und verschwinden, wenn du die Seite schließt.</p><button class="pr rec" style="width:100%;min-height:84px;font-size:23px">Aufnehmen</button><div class="vol" style="margin-top:14px"><i></i></div><p class="dire" aria-live="polite" style="min-height:1.4em"></p><div class="prese"></div><div class="ver o"><h3>Frag dich beim Anhören</h3><ul><li>Ist das Tempo gleichmäßig, oder werde ich an leichten Stellen schneller?</li><li>Klingen die Töne bis zum Ende sauber?</li><li>Was gefällt mir schon?</li></ul></div>`;
  const Y = $('.dire', el), R = $('.rec', el), lista = () => { $('.prese', el).innerHTML = prese.map((p, i) => `<div class="presa"><b>Aufnahme ${p.n}<small>${mmss(p.d)}</small></b><audio controls playsinline src="${p.u}"></audio><div class="riga"><button data-l="${i}">In Zeitlupe</button><button data-s="${i}">Speichern</button><button class="lieve" data-x="${i}">Löschen</button></div></div>`).join(''); $$('[data-l]', el).forEach(b => { b.onclick = () => { const a = $$('.presa audio', el)[b.dataset.l], l = a.playbackRate === 1; a.playbackRate = l ? .7 : 1; b.textContent = l ? 'Normales Tempo' : 'In Zeitlupe'; a.play(); }; }); $$('[data-s]', el).forEach(b => { b.onclick = async () => { const p = prese[b.dataset.s], r = await Dt.scarica(`diesis-${p.n}.${p.e}`, p.b); X.avviso(r ? 'Aufnahme unter den Dateien gespeichert.' : r === false ? 'Nicht gespeichert.' : 'Hier kann ich keine Dateien speichern.'); }; }); $$('[data-x]', el).forEach(b => { b.onclick = () => { URL.revokeObjectURL(prese[b.dataset.x].u); prese.splice(b.dataset.x, 1); lista(); }; }); }; lista();
  const chiudi = () => { clearInterval(giro); if (st) st.getTracks().forEach(t => t.stop()); st = null; if (misura) misura(); misura = null; R.textContent = 'Aufnehmen'; R.classList.remove('rosso'); $('.vol i', el).style.width = 0; X.sveglio(false); };
  R.onclick = async () => {
    if (mr) { if (mr.state !== 'inactive') mr.stop(); return; } if (!window.MediaRecorder) { Y.textContent = 'Dieser Browser kann nicht aufnehmen. Versuch es mit einem aktuellen Safari oder Chrome.'; return; }
    A.zitto(); $$('audio', el).forEach(a => a.pause()); R.disabled = true;
    try { st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); } catch (e) { Y.textContent = A.erroreMic(e).replace('Du kannst auch ohne weitermachen.', 'Nimm sonst einfach den Rekorder deines Handys.'); R.disabled = false; return; } R.disabled = false; if (!el.isConnected) return chiudi();
    const tipo = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg'].find(x => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(x)), pezzi = []; mr = new MediaRecorder(st, tipo ? { mimeType: tipo } : {}); mr.ondataavailable = e => { if (e.data.size) pezzi.push(e.data); };
    mr.onstop = () => { const d = (performance.now() - t0) / 1000, ty = mr.mimeType || tipo || 'audio/mp4'; mr = null; chiudi(); if (!pezzi.length) return; const b = new Blob(pezzi, { type: ty }); prese.unshift({ n: ++n, d, b, u: URL.createObjectURL(b), e: /mp4/.test(ty) ? 'm4a' : /ogg/.test(ty) ? 'ogg' : 'webm' }); if (prese.length > 6) URL.revokeObjectURL(prese.pop().u); if (el.isConnected) { Y.textContent = 'Fertig. Hör dir die Aufnahme unten an.'; lista(); } };
    const c = A.audio(), src = c.createMediaStreamSource(st), an = c.createAnalyser(), bf = new Float32Array(1024); an.fftSize = 1024; src.connect(an); misura = () => src.disconnect(); t0 = performance.now(); mr.start(500); R.textContent = 'Stopp'; R.classList.add('rosso'); X.sveglio(true);
    giro = setInterval(() => { const s = (performance.now() - t0) / 1000; an.getFloatTimeDomainData(bf); let e = 0; for (const x of bf) e += x * x; $('.vol i', el).style.width = A.livello(Math.sqrt(e / bf.length)); Y.textContent = 'Aufnahme … ' + mmss(s); if (s > 300 && mr) mr.stop(); }, 120);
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
const tappa = v => { const pr = Dt.prossima(programma().c) || C.tutte(programma().c)[0]; if (v[0] === 'ripasso') return { t: 'Fehler wiederholen', s: 'Die von heute', h: 'ripassa' }; if (v[0] === 'lezione') return { t: pr.titolo, s: 'Lektion: ' + window.Musica.minuscolo(C.META[pr.corso].nome), h: `lezione-${pr.corso}-${pr.id}` }; if (v[0] === 'brano') return { t: 'Spiele ein Stück', s: 'Welches du willst, aus dem Liederbuch', h: 'canzoniere' }; if (v[0] === 'canzone') return { t: 'Singen und begleiten', s: 'Ein ganzes Lied mit Text und Akkorden', h: 'canzoni' }; if (v[0] === 'cambi') return { t: 'Wechsel pro Minute', s: 'Zwei Akkorde, hin und her', h: 'strumento-cambi' }; if (v[0] === 'lab') return { t: 'Schreibe etwas Eigenes', s: 'In der Werkstatt, mindestens zwei Takte', h: 'strumento-laboratorio' }; const g = GI.lista.find(x => x.id === v[1]) || GI.lista[0]; return { t: g.nome, s: 'Spiel: ' + window.Musica.minuscolo(g.desc[0]) + g.desc.slice(1), h: 'gioco-' + g.id }; };
const prossimaTappa = () => { const p = programma(), i = p.v.findIndex((_, j) => !p.f.includes(j)); return i < 0 ? null : tappa(p.v[i]); };
function cartaProgramma(X) { const p = programma(), fatte = p.f.length, i = p.v.findIndex((_, j) => !p.f.includes(j)); return `<details class="prog"><summary><b>Programm für heute</b><small>${fatte === 3 ? 'Geschafft' : `${fatte} von 3`}</small><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></summary><p class="pic">Drei Etappen, etwa eine Viertelstunde.</p><ol>${p.v.map((v, j) => { const t = tappa(v), f = p.f.includes(j); return `<li class="${f ? 'si' : j === i ? 'ora' : ''}"><i>${f ? X.ico('ok') : j + 1}</i><span><b>${f && v[0] === 'lezione' ? 'Lektion erledigt' : t.t}</b><small>${t.s}</small></span></li>`; }).join('')}</ol>${i >= 0 ? `<a class="btn" href="#${tappa(p.v[i]).h}" style="width:100%">${fatte ? 'Zur nächsten Etappe' : 'Programm starten'}</a>` : ''}</details>`; }

/* ---------- test di livello ---------- */
function livello(X, c) {
  const u = C.c[c] ? C.c[c].unita : null; if (!u) return void (location.hash = 'percorso'); X.corso(c); let j = 0, passate = 0;
  const dom = x => X.mischia(x.lezioni.flatMap(l => l.passi).filter(p => C.DOMANDE.has(p.t) && !['ritmo', 'batteria', 'abbina'].includes(p.t) && !p.mostra)).slice(0, 3);
  const fine = () => { Dt.s.corso = c; Dt.segna(5, false); Dt.salva(); const pr = Dt.prossima(c); X.finale({ umore: passate ? 'festa' : 'ok', titolo: passate ? `Dein Einstieg: ${pr ? pr.unita.titolo : 'Kursende'}` : 'Du beginnst am Anfang', testo: passate ? `${passate === 1 ? 'Das erste Kapitel ist als erledigt markiert' : `Die ersten ${passate} Kapitel sind als erledigt markiert`}. Du kannst sie trotzdem jederzeit öffnen.` : 'Das ist genau richtig: Die ersten Lektionen geben dir die Wörter, um alles andere zu verstehen.', box: [[passate, passate === 1 ? 'Kapitel übersprungen' : 'Kapitel übersprungen'], ['+5', 'Punkte'], [u.length, 'Kapitel insgesamt']], pulsanti: [...(pr ? [['Starten: ' + pr.titolo, `lezione-${c}-${pr.id}`, 'pr']] : []), ['Zum Lernweg', 'percorso', pr ? '' : 'pr']] }); };
  const giro = () => { if (j >= u.length) return fine(); const q = dom(u[j]); if (q.length < 2) return fine(); X.lancia({ tipo: 'verifica', titolo: 'Test', passi: q, torna: 'percorso', sopra: `Test, Kapitel ${j + 1} von ${u.length}: ${u[j].titolo}`, fine(r) { if (r.dom >= 2 && r.giuste >= Math.max(2, q.length - 1)) { Dt.s.ver[c + '/' + u[j].id] = Date.now(); passate++; j++; giro(); } else fine(); } }); };
  X.finale({ umore: 'ok', titolo: 'Einstufungstest', testo: `Drei Fragen zu jedem Kapitel von ${C.META[c].nome}. Es geht weiter, solange du richtig antwortest, dann hören wir auf und du beginnst dort. ${['chitarra', 'ukulele', 'basso', 'flauto', 'piano', 'canto', 'batteria'].includes(c) ? 'Der Test prüft, was du weißt, nicht, wie du spielst.' : ''}`, box: [['2-5', 'Minuten'], [u.length, 'Kapitel'], ['0', 'Zensuren']], pulsanti: [['Test starten', 'livello-' + c, 'pr'], ['Lieber bei null anfangen', 'percorso']] });
  $('.fine .btn.pr').onclick = e => { e.preventDefault(); if (!Dt.s.suono) return X.provaAudio(giro); giro(); };
}

/* ---------- statistiche ---------- */
const AB = { teoria: ['Theorie', null], lettura: ['Noten lesen', 'leggi'], ritmo: ['Rhythmus', 'tempo'], orecchio: ['Gehör', 'intervalli'], tastiera: ['Klaviatur', 'tasti'], manico: ['Griffbrett der Gitarre', 'manico'] };
const punteggi = () => Object.keys(AB).map(k => ({ k, n: AB[k][0], gioco: AB[k][1], v: Dt.s.ab[k] })).filter(x => x.v && x.v[1] >= 8).map(x => ({ ...x, p: Math.round(x.v[0] / x.v[1] * 100) })).sort((a, b) => b.p - a.p);
function debole() { const p = punteggi(); return p.length >= 2 && p.at(-1).p < 85 ? p.at(-1) : null; }
function statistiche(X, el) {
  const S = Dt.s, set = 12, oggi = new Date(), dow = (oggi.getDay() + 6) % 7, tot = set * 7, g0 = tot - (6 - dow) - 1, min = Object.values(S.gg).reduce((a, g) => a + (g.m || 0), 0) / 60, p = punteggi(), cel = [], mesi = []; let um = -1;
  for (let i = 0; i < tot; i++) { const fa = g0 - i, k = fa >= 0 ? Dt.prima(fa) : null, g = k && S.gg[k], pt = g ? g.p : 0, d = new Date(oggi); d.setDate(d.getDate() - fa); if (i % 7 === 0) { const m = d.getMonth(); mesi.push(m !== um && fa >= 0 ? (window.Musica.LINGUA !== 'it' ? new Date(2026, m, 5).toLocaleDateString(window.Musica.LINGUA, { month: 'short' }) : ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'][m]) : ''); um = m; } cel.push(`<i class="${fa < 0 ? 'fut' : ''}" data-v="${pt ? pt < 15 ? 1 : pt < 35 ? 2 : 3 : 0}" title="${k ? `${d.getDate()}.${d.getMonth() + 1}.: ${pt} Punkte` : ''}"></i>`); }
  el.innerHTML = `<div class="tre"><div><b>${min < 60 ? Math.round(min) : (min / 60).toFixed(1).replace('.', window.Musica.LINGUA === 'en' ? '.' : ',')}</b>${min < 60 ? (Math.round(min) === 1 ? 'Minute geübt' : 'Minuten geübt') : 'Stunden geübt'}</div><div><b>${Object.keys(S.gg).length}</b>${Object.keys(S.gg).length === 1 ? 'aktiver Tag' : 'aktive Tage'}</div><div><b>${Dt.record()}</b>${Dt.record() === 1 ? 'Tag in Folge, der Rekord' : 'Tage in Folge, der Rekord'}</div></div>
  <h2>Die letzten zwölf Wochen</h2><div class="cal"><div class="mesi">${mesi.map(m => `<span>${m}</span>`).join('')}</div><div class="celle" role="img" aria-label="Kalender der Übungstage">${cel.join('')}</div></div><p class="pic">Je voller das Kästchen, desto mehr Punkte hast du an dem Tag gemacht.</p>
  <h2 style="margin-top:30px">Deine Stärken</h2>${p.length ? `<div class="forze">${p.map(x => `<div><span>${x.n}</span><b>${x.p}%</b><i><u style="width:${x.p}%"></u></i></div>`).join('')}</div><p class="pic">Antworten, die auf Anhieb richtig waren. Die letzten zählen mehr.</p>${debole() ? `<p>Das kannst du noch stärken: <b>${window.Musica.LINGUA === 'de' ? debole().n : debole().n.toLowerCase()}</b>.${debole().gioco ? ` <a href="#gioco-${debole().gioco}">Mit einem Spiel üben</a>` : ''}</p>` : ''}` : '<p>Nach ein paar Lektionen siehst du hier, was du schon sicher kannst und was du besser wiederholst.</p>'}
  <h2 style="margin-top:30px">Kurse</h2><div class="forze">${C.ordine().map(c => { const t = C.tutte(c), f = t.filter(l => S.les[c + '/' + l.id] || Dt.unitaFatta(l.unita)).length; return `<div data-corso="${c}"><span>${c === 'piano' ? 'Klavier' : C.META[c].nome}</span><b>${f} von ${t.length}</b><i><u style="width:${f / t.length * 100}%"></u></i></div>`; }).join('')}</div>`;
}

/* ---------- cerca ---------- */
/* senza accenti, apostrofi e maiuscole: "perche" trova "Perché", "la minore" trova "La minore" */
const liscio = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’'`´]/g, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
let indice = null;
function voci(X) {
  if (indice) return indice; indice = [];
  for (const k in C.lez) { const l = C.lez[k], int = l.passi.map(p => [p.titolo, p.brano].filter(x => typeof x === 'string').join(' ')).join(' '); indice.push({ g: 'Lektionen', t: l.titolo, s: `${C.META[l.corso].nome}, ${l.unita.titolo}`, h: `lezione-${l.corso}-${l.id}`, l, i: C.META[l.corso].icona, a: liscio(l.titolo), b: liscio(l.unita.titolo + ' ' + int) }); }
  for (const b of X.brani()) indice.push({ g: 'Stücke', t: b.tit, s: b.p.brano || '', h: 'brano-' + b.id, i: C.META[b.k.split('/')[0]].icona, a: liscio(b.tit), b: liscio(b.p.brano || '') });
  for (const c of window.Canzoni.lista) indice.push({ g: 'Stücke', t: c.titolo, s: 'Text und Akkorde. ' + c.autore, h: 'canzone-' + c.id, i: C.META.canto.icona, a: liscio(c.titolo), b: liscio(c.autore + ' ' + c.nota + ' lied songtext text akkorde singen') });
  const E1 = window.Disegni.esc; for (const c of window.Mie.lista()) indice.push({ g: 'Stücke', t: E1(c.n), s: 'Von dir hinzugefügt', h: 'mia-' + c.id, i: C.META.canto.icona, a: liscio(c.n), b: liscio(c.x.slice(0, 1500)) });
  for (const c of Object.values(Dt.s.lab)) if (c.b) indice.push({ g: 'Stücke', t: E1(c.n), s: 'Von dir in der Werkstatt geschrieben', h: 'lab-' + c.id, i: C.META.comporre.icona, a: liscio(c.n), b: 'laboratorio' });
  for (const s of X.strumenti()) indice.push({ g: 'Werkzeuge und Spiele', t: s[1], s: s[2], h: 'strumento-' + s[0], i: s[3], a: liscio(s[1]), b: liscio(s[2]) });
  for (const g of GI.lista) indice.push({ g: 'Werkzeuge und Spiele', t: g.nome, s: 'Spiel: ' + g.desc.charAt(0).toLowerCase() + g.desc.slice(1), h: 'gioco-' + g.id, i: g.icona, a: liscio(g.nome), b: liscio(g.desc) });
  for (const p of window.Strumenti.PAROLE) indice.push({ g: 'Begriffe', t: p[0], s: p[1], a: liscio(p[0]), b: liscio(p[1]) });
  return indice;
}
function trova(X, q) {
  const w = liscio(q).split(' ').filter(Boolean); if (!w.length) return [];
  return voci(X).map(v => { let n = 0; for (const x of w) { const ini = (' ' + v.a).includes(' ' + x); if (ini) n += v.a.startsWith(x) ? 4 : 3; else if (x.length > 2 && v.a.includes(x)) n += 2; else if ((' ' + v.b).includes(' ' + x)) n += 1; else return null; } return { v, n }; }).filter(Boolean).sort((a, b) => b.n - a.n);
}
function cerca(X, el) {
  indice = null; /* le canzoni tue possono essere cambiate */
  el.innerHTML = `<label class="pic" for="tr">Lektionen, Stücke, Spiele und Begriffe</label><input type="text" id="tr" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" placeholder="zum Beispiel: Akkord"><div class="esiti" aria-live="polite"></div>`;
  const I = $('#tr', el), R = $('.esiti', el), fai = () => {
    const r = trova(X, I.value); if (!liscio(I.value)) { R.innerHTML = `<p class="pic" style="margin-top:16px">Probier es mit</p><div class="riga">${['Akkord', 'Tempo', 'Notensystem', 'Arpeggio', 'Beethoven'].map(x => `<button>${x}</button>`).join('')}</div>`; $$('button', R).forEach(b => { b.onclick = () => { I.value = b.textContent; fai(); }; }); return; }
    if (!r.length) { R.innerHTML = '<p style="margin-top:20px">Ich habe nichts gefunden. Versuch es mit nur einem oder einem kürzeren Wort.</p>'; return; }
    R.innerHTML = ['Lektionen', 'Stücke', 'Werkzeuge und Spiele', 'Begriffe'].map(g => { const v = r.filter(x => x.v.g === g).slice(0, 8).map(x => x.v); return !v.length ? '' : `<h2 style="margin-top:26px">${g}</h2>` + (g === 'Parole' ? `<dl>${v.map(p => `<dt>${p.t}</dt><dd>${p.s}</dd>`).join('')}</dl>` : `<ul class="voci">${v.map(x => { const ch = x.l && !Dt.aperta(x.l); return `<li>${ch ? '<div class="spenta">' : `<a href="#${x.h}">`}${X.ico(x.i)}<span>${x.t}<small>${x.s}${ch ? '. Öffnet sich später' : ''}</small></span>${ch ? '</div>' : '</a>'}</li>`; }).join('')}</ul>`); }).join('');
  };
  I.oninput = fai; fai(); if (matchMedia('(hover:hover)').matches) I.focus();
}

/* ---------- riepilogo di un'unità: tutte le spiegazioni, senza domande ---------- */
function guida(X, c, id) {
  const u = C.c[c] && C.c[c].unita.find(x => x.id === id); if (!u) return void (location.hash = 'percorso'); X.corso(c); const Z = window.Passi.pezzi, au = [];
  const carta = p => `<article class="carta-g"><h3>${p.titolo || p.d || ''}</h3>${Z.fig(p.fig)}${p.audio ? `<button data-au="${au.push(p.audio) - 1}">${Z.ICO.suona}Anhören</button>` : ''}${Z.par(p.testo && [].concat(p.testo))}${Z.verifiche(p)}</article>`;
  $('#app').innerHTML = `<div class="in" style="padding-top:18px"><a class="btn lieve" href="#percorso" style="margin-left:-12px">Zum Lernweg</a><h1>${u.titolo}</h1><p>Der Überblick über das Kapitel: alle Erklärungen, ohne Fragen. Tippe auf eine Lektion, um sie zu öffnen.</p>${u.lezioni.map(l => { const s = l.passi.filter(p => p.t === 'spiega' || p.t === 'pratica'); return `<details class="gd"><summary>${l.titolo}${Dt.fatta(c + '/' + l.id) ? '<small>Lektion fertig</small>' : ''}</summary>${s.map(carta).join('')}${Dt.aperta(l) ? `<a class="btn" href="#lezione-${c}-${l.id}" style="width:100%;margin-bottom:18px">${Dt.fatta(c + '/' + l.id) ? 'Lektion wiederholen' : 'Zur Lektion'}</a>` : ''}</details>`; }).join('')}</div>`;
  $$('[data-au]').forEach(b => { b.onclick = () => { $$('[data-au]').forEach(x => x.classList.remove('va')); if (!Dt.s.suono) return X.provaAudio(() => { location.hash = 'percorso'; }); b.classList.add('va'); A.suona(au[b.dataset.au], null, () => b.classList.remove('va')); }; }); const pr = u.lezioni.findIndex(l => !Dt.fatta(c + '/' + l.id)); $$('.gd')[Math.max(0, pr)].open = true;
}

/* ---------- cambi di accordo in un minuto ---------- */
const COPPIE = [['Em', 'Am'], ['Am', 'E'], ['Am', 'C'], ['Em', 'G'], ['C', 'G'], ['G', 'D'], ['D', 'A'], ['Am', 'Dm'], ['C', 'F'], ['Em', 'B7'], ['Am', 'F']].filter(c => c.every(a => M.tuttiAccordi.chitarra[a]));
const COPPIE_U = [['C', 'Am'], ['Am', 'F'], ['C', 'F'], ['C', 'G7'], ['F', 'G7'], ['C7', 'F'], ['C', 'G'], ['Am', 'Dm'], ['Dm', 'G7'], ['G', 'Em'], ['G', 'D7']].filter(c => c.every(a => M.tuttiAccordi.ukulele[a]));
let coppia = -1, coppiaU = -1;
function cambi(X, el) {
  const uke = M.strumento === 'ukulele', LC = uke ? COPPIE_U : COPPIE, chiave = c => 'cambi-' + (uke ? 'u-' : '') + c.join('-'), rec = c => (Dt.s.rec[chiave(c)] || {}).v || 0, primo = uke ? coppiaU : coppia;
  let i = primo >= 0 ? primo : Math.max(0, LC.findIndex(c => !rec(c))), t = null, sec = 60, n = 0, sentiti = -1; const nota = a => { const m = /^([A-G][#b]?)(.*)$/.exec(a); return { r: M.midi(m[1] + '4') % 12, q: m[2] }; };
  const  bravo = v => v >= 60 ? 'Konzertreif: Weiter zum nächsten Paar.' : v >= 40 ? 'Sehr gut, du bist bereit, sie in einem Lied zu benutzen.' : v >= 20 ? 'Gut. Die Finger finden langsam von selbst ihren Platz.' : 'Anfangs normal. Heb die Finger gemeinsam ab, nicht einzeln.';
  X.pulisci(() => { clearInterval(t); A.mic.stop(); A.zitto(); X.sveglio(false); });
  const ini = () => { clearInterval(t); t = null; A.mic.stop(); if (uke) coppiaU = i; else coppia = i; const c = LC[i];
    el.innerHTML = `<p>Eine Minute lang zwischen zwei Akkorden hin und her. Zähl jedes Mal 1, wenn der neue Akkord sauber klingt: Das ist die nützlichste Übung, um Lieder zu spielen.</p>
    <div class="campo"><label for="cp">Paar</label><select id="cp">${LC.map((x, k) => `<option value="${k}" ${k === i ? 'selected' : ''}>${M.sigla(x[0])} und ${M.sigla(x[1])}${rec(x) ? ' (' + rec(x) + ')' : ''}</option>`).join('')}</select></div>
    <div class="due-acc">${c.map(a => `<button data-a="${a}" aria-label="${M.ACCORDI[a].nome || a} anhören">${D.figura({ k: 'accordo', n: a })}</button>`).join('')}</div>
    <p class="pic">Tippe sie an, um sie zu hören. ${rec(c) ? `Dein Rekord: ${rec(c)} Wechsel.` : 'Für dieses Paar hast du noch keinen Rekord.'}</p><div class="scelta-r"><div id="e-mc">Das Mikrofon zählt mit<small>Experimentell. Es hört, welchen der beiden Akkorde du spielst, nicht, ob er sauber ist: Die Zahl korrigierst du selbst.</small></div><button class="leva" role="switch" id="mc" aria-checked="${!!Dt.s.contaMic}" aria-labelledby="e-mc"></button></div><p class="dire" aria-live="polite" style="margin:0"></p><button class="btn pr vai-c" style="width:100%;min-height:66px;margin-top:14px">Starten</button>
    <p class="pic">Ein Akkord, der schnarrt, zählt nicht.</p>`; window.Strumenti.quale(el, () => cambi(X, el)); $('#mc', el).onclick = e => { Dt.s.contaMic = !Dt.s.contaMic; Dt.salvaQui(); e.currentTarget.setAttribute('aria-checked', !!Dt.s.contaMic); };
    $('#cp', el).onchange = e => { i = +e.target.value; ini(); $('#cp', el).focus(); }; $$('[data-a]', el).forEach(b => { b.onclick = () => window.Strumenti.suonaAccordo(b.dataset.a); }); $('.vai-c', el).onclick = () => Dt.s.suono ? via() : X.provaAudio(() => { location.hash = 'strumenti'; setTimeout(() => { location.hash = 'strumento-cambi'; }, 30); }); };
  const via = async () => { const c = LC[i]; sentiti = -1; let corre = false;
    if (Dt.s.contaMic) { let f = null; try { A.zitto(); await A.mic.start((r, q) => { if (!corre || !el.isConnected) return; f = f || window.Udito.contacambi(() => A.mic.ultimi(window.Udito.N), A.mic.sr, c.map(nota), k => { sentiti = k; const o = $('.conta-m', el); if (o) o.textContent = `${k} ${k === 1 ? 'Wechsel' : 'Wechsel'}`; }, { m: .08 }); f(r.rms, q); }); sentiti = 0; } catch (e) { const y = $('.dire', el); if (y) { y.textContent = A.erroreMic(e) + ' Oder schalte oben das Mitzählen aus.'; y.className = 'dire male'; } return; } if (!el.isConnected || !$('.vai-c', el)) return A.mic.stop(); }
    X.sveglio(true); let p = 4; sec = 60;
    el.innerHTML = `<div class="due-acc">${c.map(a => `<div>${D.figura({ k: 'accordo', n: a })}</div>`).join('')}</div><p class="conto" role="timer">${p}</p><p class="ist" style="text-align:center">Leg die Finger auf ${M.sigla(c[0])}</p>${sentiti >= 0 ? '<p class="conta-m" aria-hidden="true">0 Wechsel</p>' : ''}<button class="stop" style="width:100%">Stopp</button>`; $('.stop', el).onclick = ini;
    const clic = f => A.legno(f ? 1 : .55); clic(0);
    const fine = Date.now() + 4000; t = setInterval(() => { if (!el.isConnected) return clearInterval(t); const m = Date.now() - fine, N = $('.conto', el);
      if (m < 0) { const q = Math.ceil(-m / 1000); if (q !== p) { p = q; N.textContent = q; clic(0); } return; }
      const r = Math.max(0, 60 - Math.floor(m / 1000)); if (r !== sec || p) { if (p) { p = 0; corre = true; $('.ist', el).textContent = sentiti >= 0 ? 'Los! Ich zähle mit' : 'Los! Zähl die sauberen Wechsel'; clic(1); } sec = r; N.textContent = r; if (r <= 3 && r) clic(0); }
      if (!r) { clearInterval(t); corre = false; A.mic.stop(); clic(1); X.sveglio(false); chiedi(); } }, 100); };
  const chiedi = () => { const c = LC[i]; n = sentiti > 0 ? sentiti : rec(c) || 10; el.innerHTML = `<h2>Zeit um! Wie viele saubere Wechsel?</h2>${sentiti > 0 ? `<p>Ich habe ${sentiti} gehört. Zieh die ab, die nicht gut klangen, oder korrigiere mich, wenn ich mich verzählt habe.</p>` : sentiti === 0 ? '<p>Mit dem Mikrofon habe ich keine Wechsel erkannt: Gib die Zahl selbst ein.</p>' : ''}<div class="quanti"><button data-d="-5">−5</button><button data-d="-1">−1</button><output class="conto">${n}</output><button data-d="1">+1</button><button data-d="5">+5</button></div><button class="btn pr salva" style="width:100%">Speichern</button><button class="lieve rifai" style="width:100%">Neu, ohne zu speichern</button>`;
    $$('[data-d]', el).forEach(b => { b.onclick = () => { n = Math.min(150, Math.max(0, n + +b.dataset.d)); $('output', el).textContent = n; }; }); $('.rifai', el).onclick = ini;
    $('.salva', el).onclick = () => { const k = chiave(c), v = rec(c), nuovo = n > v; if (nuovo) Dt.s.rec[k] = { v: n, t: Date.now() }; if (n) { Dt.segna(5, false); Dt.tempo(60); segnaProg('cambi'); } Dt.salva(); X.finale({ umore: nuovo && n ? 'festa' : 'ok', titolo: `${n} ${n === 1 ? 'Wechsel' : 'Wechsel'} in einer Minute`, testo: (nuovo && v ? `Neuer Rekord: Vorher waren es ${v}. ` : v && !nuovo ? `Der Rekord bleibt bei ${v}. ` : '') + bravo(n), box: [[n, n === 1 ? 'Wechsel' : 'Wechsel'], [n ? '+5' : '0', 'Punkte'], [Math.max(n, v), 'Rekord']], pulsanti: [['Nochmal', 'strumento-cambi', 'pr'], ['Zu den Werkzeugen', 'strumenti']] }); }; };
  ini();
}

/* ---------- promemoria: un evento che si ripete, per il calendario del telefono ---------- */
function promemoria(ora, durata = 15) {
  const p = n => String(n).padStart(2, '0'), d = new Date(), [h, m] = ora.split(':').map(Number); if (d.getHours() * 60 + d.getMinutes() >= h * 60 + m) d.setDate(d.getDate() + 1);
  const g = `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}`, u = new Date().toISOString().replace(/[-:]|\.\d+/g, '');
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Diesis//Promemoria//IT', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT', 'UID:diesis-' + u + '@diesis', 'DTSTAMP:' + u, `DTSTART:${g}T${p(h)}${p(m)}00`, `DURATION:PT${durata}M`, 'RRULE:FREQ=DAILY', 'SUMMARY:Diesis: ein bisschen Musik', 'DESCRIPTION:Drei Etappen\\, etwa eine Viertelstunde.', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Diesis: ein bisschen Musik', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
}
window.Extra = { guida, cerca, trova, cambi, promemoria, COPPIE, basi, registratore, programma, segnaProg, prossimaTappa, cartaProgramma, livello, statistiche, costruisci, ACC, GIRI, STILI, TONI };
})();
