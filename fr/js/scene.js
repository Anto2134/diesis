/* Scene. La banda (un personaggio per corso), l'introduzione, le copertine delle unità, le medaglie e i festeggiamenti.
   Tutto disegnato qui: nessuna immagine da scaricare. */
(function () {
'use strict';
const A = window.Suono, Dt = window.Dati, D = window.Disegni, INK = '#241a20', CREMA = '#fff4e6';
const calmo = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const suono = (n, k) => { if (Dt.s.effetti) A.effetto(n, k); };

/* ---------- la banda ---------- */
const occhio = (x, y, r, giu) => `<circle class="occ" cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle class="pup" cx="${x + r * .16}" cy="${y + (giu ? r * .35 : 0)}" r="${r * .52}" fill="${INK}"/>`;
const bocca = (x, y, w, u, c) => u === 'festa' ? `<path d="M${x - w} ${y - 2}q${w} ${w * 1.7} ${w * 2} 0z" fill="${c}" stroke="${c}" stroke-width="4" stroke-linejoin="round"/>` : `<path d="M${x - w} ${y}q${w} ${u === 'no' ? -w * .8 : w * .9} ${w * 2} 0" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`;
const faccia = (x, y, u, { d = 17, r = 10, c = '#fff', w = 11 } = {}) => occhio(x - d, y, r, u === 'no') + occhio(x + d, y - 1, r, u === 'no') + bocca(x, y + r + 11, w, u, c);
/* strumenti a corda: cassa a otto, foro, manico, paletta */
const corde = (n, f) => [...Array(n)].map((_, i) => f(i)).join('');
const BANDA = {
  basi: u => D.didi(u).replace(/^<svg[^>]*>|<\/svg>$/g, ''),
  chitarra: u => `<g transform="rotate(14 100 120)"><path d="M91 34h18v76H91z" fill="#5a3320"/><path d="M86 6h28l4 32H82z" fill="${INK}"/>${corde(3, i => `<circle cx="78" cy="${13 + i * 9}" r="4" fill="#d23a22"/><circle cx="122" cy="${13 + i * 9}" r="4" fill="#d23a22"/>`)}${corde(3, i => `<path d="M91 ${50 + i * 15}h18" stroke="${CREMA}" stroke-width="2.500"/>`)}<path d="M100 86c30 0 44 14 42 33c-1 11 2 15 9 23c20 26 4 66-51 66s-71-40-51-66c7-8 10-12 9-23c-2-19 12-33 42-33z" fill="#f3b130"/><path d="M60 178a42 24 0 0 0 80 0" fill="none" stroke="#c78812" stroke-width="5" stroke-linecap="round"/></g>${`<g transform="rotate(6 96 140)">${faccia(94, 134, u, { d: 18, r: 11, c: INK, w: 13 })}</g>`}`,
  ukulele: u => `<g transform="rotate(-14 100 124)"><path d="M92 56h16v56H92z" fill="#0d3247"/><path d="M85 28h30l-3 32H88z" fill="${INK}"/>${corde(2, i => `<circle cx="80" cy="${36 + i * 13}" r="4.500" fill="#f3b130"/><circle cx="120" cy="${36 + i * 13}" r="4.500" fill="#f3b130"/>`)}${corde(2, i => `<path d="M92 ${72 + i * 13}h16" stroke="${CREMA}" stroke-width="2.500"/>`)}<path d="M100 98c24 0 36 11 34 27c-1 9 2 13 8 20c15 21 2 53-42 53s-57-32-42-53c6-7 9-11 8-20c-2-16 10-27 34-27z" fill="#1f86b8"/><path d="M68 174a34 18 0 0 0 64 0" fill="none" stroke="#0d4560" stroke-width="5" stroke-linecap="round"/></g><g transform="rotate(-5 104 140)">${faccia(104, 136, u, { d: 16 })}</g>`,
  basso: u => `<g transform="rotate(10 100 120)"><path d="M92 20h16v86H92z" fill="#e8c9a0"/><path d="M90 0h22l6 24q-10 6-28 4z" fill="${INK}"/>${corde(4, i => `<circle cx="122" cy="${4 + i * 7}" r="3.500" fill="#f3b130"/>`)}${corde(4, i => `<path d="M92 ${36 + i * 13}h16" stroke="#8c5a4a" stroke-width="2.500"/>`)}<path d="M84 92C66 70 48 78 52 98c3 14 8 20 2 34c-10 18-16 30-8 48c10 24 34 28 54 28s46-4 54-30c6-18-2-28-10-42c-6-12 0-20 6-30c8-16-8-26-22-12c-6 6-8 12-14 14H92z" fill="#7a58cf"/><path d="M76 184h50" stroke="#3c2773" stroke-width="9" stroke-linecap="round"/></g>${faccia(97, 134, u, { d: 18, r: 11, w: 12 })}`,
  flauto: u => `<g transform="rotate(24 100 110)"><path d="M84 40h32l-3 128H87z" fill="#2a9a5f"/><path d="M88 12h24q8 14 6 34H82q-2-20 6-34z" fill="#175c38"/><path d="M80 44h40v10H80zM82 152h36v12H82z" fill="#f3b130"/><path d="M85 164h30l8 40H77z" fill="#175c38"/>${corde(4, i => `<circle cx="100" cy="${112 + i * 12}" r="4" fill="${INK}"/>`)}</g><g transform="rotate(12 112 80)">${faccia(111, 82, u, { d: 13, r: 9, w: 8 })}</g>`,
  piano: u => `<path d="M26 190h22v20H26zM152 190h22v20h-22z" fill="${INK}"/><path d="M34 44h132a10 10 0 0 1 10 10v140H24V54a10 10 0 0 1 10-10z" fill="#3d63e0"/><path d="M18 34h164v16H18z" rx="4" fill="#1d3690"/>${faccia(100, 86, u, { d: 26, r: 14, w: 14 })}<path d="M14 134h172v50H14z" fill="#1d3690"/><path d="M22 140h156v38H22z" fill="#fff"/>${corde(7, i => `<path d="M${41.500 + i * 19.500} 140v38" stroke="#b9c3e6" stroke-width="2"/>`)}${[0, 1, 3, 4, 5].map(i => `<path d="M${35.500 + i * 19.500} 140h12v23h-12z" fill="${INK}"/>`).join('')}`,
  batteria: u => `<g class="bacch"><path d="M26 36L92 86" stroke="#e8c9a0" stroke-width="8" stroke-linecap="round"/><circle cx="24" cy="34" r="8" fill="#f3b130"/><path d="M174 36L108 86" stroke="#e8c9a0" stroke-width="8" stroke-linecap="round"/><circle cx="176" cy="34" r="8" fill="#f3b130"/></g><path d="M24 98v78c0 18 34 32 76 32s76-14 76-32V98z" fill="#b23a88"/><path d="M24 168v8c0 18 34 32 76 32s76-14 76-32v-8c0 18-34 32-76 32s-76-14-76-32z" fill="#f3b130"/><ellipse cx="100" cy="98" rx="76" ry="26" fill="#f3b130"/><ellipse cx="100" cy="96" rx="66" ry="20" fill="${CREMA}"/>${faccia(100, 146, u, { d: 22, r: 12, w: 13 })}`,
  canto: u => `<g transform="rotate(12 100 120)"><path d="M82 128h36l-7 78q-11 6-22 0z" fill="${INK}"/><path d="M74 118h52v16q-26 10-52 0z" fill="#f3b130"/><circle cx="100" cy="70" r="56" fill="#7fa52c"/><path d="M50 46q50 18 100 0M46 88q54 22 108 0" stroke="#55751a" stroke-width="4" fill="none" stroke-linecap="round" opacity=".55"/><path d="M96 160h8" stroke="#d23a22" stroke-width="8" stroke-linecap="round"/></g>${faccia(110, 66, u, { d: 21, r: 13, w: 15 })}`,
  orecchio: u => `<path d="M36 120a64 70 0 0 1 128 0" fill="none" stroke="${INK}" stroke-width="13"/><circle cx="100" cy="124" r="62" fill="#17a096"/><rect x="20" y="98" width="30" height="58" rx="14" fill="${INK}"/><rect x="150" y="98" width="30" height="58" rx="14" fill="${INK}"/><path d="M32 112v30M168 112v30" stroke="#f3b130" stroke-width="6" stroke-linecap="round"/>${u === 'no' ? faccia(100, 116, u, { d: 22, r: 12, w: 13 }) : `<path d="M66 118q12-13 24 0M110 116q12-13 24 0" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>${bocca(100, 140, 14, u, '#fff')}`}<path d="M66 194v-22l26-5v22" fill="none" stroke="${INK}" stroke-width="5" opacity="0"/>`,
  comporre: u => `<g transform="rotate(18 100 110)"><path d="M72 40h56v114H72z" fill="#b8722f"/><path d="M72 40h18v114H72z" fill="#965717"/><path d="M72 154h56l-28 50z" fill="#f2d5ae"/><path d="M90 186h20l-10 18z" fill="${INK}"/><path d="M72 24h56v18H72z" fill="#f3b130"/><path d="M76 4h48q4 10 4 20H72q0-10 4-20z" fill="#d23a22"/></g><g transform="rotate(8 104 96)">${faccia(106, 92, u, { d: 14, r: 10, w: 10 })}</g>`
};
/* un personaggio; con piedistallo si legge su qualunque colore */
function amico(c, umore = 'ok', cls = '') { return `<svg viewBox="-6 -8 212 226" class="amico a-${c} ${cls}" aria-hidden="true">${(BANDA[c] || BANDA.basi)(umore)}</svg>`; }
const NOTINA = '<path d="M9 18V5l9-2v12" fill="none" stroke="currentColor" stroke-width="2.500"/><ellipse cx="6.500" cy="18" rx="3" ry="2.300" fill="currentColor"/><ellipse cx="15.500" cy="15" rx="3" ry="2.300" fill="currentColor"/>';
const COL = ['#d23a22', '#f3b130', '#17a096', '#3d63e0', '#b23a88', '#7fa52c'];

/* il pentagramma che ondeggia sullo sfondo, con qualche nota */
function onda(cls = '', note = [[70, 0], [150, 2], [235, -1], [318, 1]]) {
  const y = x => 60 + 22 * Math.sin(x / 400 * Math.PI * 2), riga = k => { let d = ''; for (let x = -10; x <= 410; x += 10) d += (d ? 'L' : 'M') + x + ' ' + (y(x) + k * 13).toFixed(1); return d; };
  return `<svg class="onda ${cls}" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true">${[-2, -1, 0, 1, 2].map(k => `<path d="${riga(k)}" fill="none" stroke="currentColor" stroke-width="2.500" vector-effect="non-scaling-stroke"/>`).join('')}</svg><div class="onda-n ${cls}" aria-hidden="true">${note.map(([x, k], i) => `<svg viewBox="0 0 24 24" style="left:${x / 4}%;top:${(y(x) + k * 13) / 1.2}%;animation-delay:${i * 180}ms">${NOTINA}</svg>`).join('')}</div>`;
}

/* ---------- note che schizzano via ---------- */
function schizzo(el, n = 9) {
  if (calmo() || !el || !el.getBoundingClientRect) return; const r = el.getBoundingClientRect(), s = document.createElement('div'); s.className = 'schizzo'; s.setAttribute('aria-hidden', 'true'); s.style.left = r.left + r.width / 2 + 'px'; s.style.top = Math.min(innerHeight - 90, Math.max(60, r.top + r.height / 2)) + 'px';
  s.innerHTML = [...Array(n)].map((_, i) => { const a = Math.PI * (1.08 + .84 * i / (n - 1)), l = 90 + (i * 53) % 70; return `<svg viewBox="0 0 24 24" style="--x:${Math.round(Math.cos(a) * l * 1.35)}px;--y:${Math.round(Math.sin(a) * l)}px;--g:${(i * 47) % 80 - 40}deg;color:${COL[i % 6]}">${NOTINA}</svg>`; }).join(''); document.body.append(s); setTimeout(() => s.remove(), 1000);
}
/* ogni cinque risposte giuste: il personaggio attraversa lo schermo. Non blocca i tocchi e sparisce da solo */
function serie(c, n, punti) {
  document.querySelectorAll('.festa-s').forEach(x => x.remove()); const s = document.createElement('div'); s.className = 'festa-s'; s.setAttribute('role', 'status');
  s.innerHTML = `<div class="nastro">${amico(c, 'festa')}<p><b>${n} d’affilée !</b>+${punti} points</p></div>${calmo() ? '' : [...Array(10)].map((_, i) => `<svg class="sc-n" viewBox="0 0 24 24" aria-hidden="true" style="left:${(i * 31 + 6) % 96}%;animation-delay:${i * 47 % 380}ms;color:${COL[i % 6]}">${NOTINA}</svg>`).join('')}`; document.body.append(s); setTimeout(() => s.remove(), 1900);
}
const pioggia = (n = 26) => `<div class="coriandoli" aria-hidden="true">${[...Array(n)].map((_, i) => `<svg viewBox="0 0 24 24" style="left:${(i * 37 + 9) % 98}%;animation-delay:${i * 83 % 900}ms;animation-duration:${2200 + i * 131 % 1300}ms;color:${COL[i % 6]}">${NOTINA}</svg>`).join('')}</div>`;

/* ---------- numeri che salgono ---------- */
function conta(els) {
  if (calmo()) return; els.forEach((el, j) => { const t = el.textContent, m = /^(\+?)(\d+)(%?)$/.exec(t); if (!m || +m[2] < 2) return; const fine = +m[2]; el.setAttribute('aria-label', t); let t0 = 0, ult = -1; el.textContent = m[1] + 0 + m[3];
    const g = ora => { if (!el.isConnected) return; t0 = t0 || ora + 350 + j * 160; const f = Math.min(1, Math.max(0, (ora - t0) / 600)), v = Math.round(fine * (1 - (1 - f) ** 3)); if (v !== ult) { ult = v; el.textContent = m[1] + v + m[3]; } if (f < 1) requestAnimationFrame(g); }; requestAnimationFrame(g); setTimeout(() => { el.textContent = t; }, 1400 + j * 160); });
}

/* ---------- medaglie dei traguardi ---------- */
/* forma, colore e segno: numeri dove il traguardo è un numero, altrimenti un personaggio */
const MED = { prima: ['1', 0], dieci: ['10', 1], cinquanta: ['50', 2], cento: ['100', 4], 'tre-giorni': ['3', 1], settimana: ['7', 0], mese: ['30', 3], verifica: ['bandiera', 2], tutto: ['basi', 5], brano: ['chitarra', 0], repertorio: ['5', 3], lettore: ['20', 5], memoria: ['orecchio', 1], orologio: ['batteria', 2], mille: ['1000', 1], autore: ['comporre', 5], cantastorie: ['canto', 3], dettato: ['10', 4], 'fila-dieci': ['basi', 1], 'fila-trenta': ['batteria', 0] };
function medaglia(id, presa = true) {
  const [s, k] = MED[id] || ['1', 0], c = presa ? COL[k] : 'var(--linea)', d = presa ? (k === 1 ? INK : '#fff') : 'var(--tenue)', giro = [...Array(96)].map((_, i) => { const a = i / 96 * Math.PI * 2, r = 44 + 2.6 * Math.cos(a * 14); return (i ? 'L' : 'M') + (50 + r * Math.cos(a)).toFixed(1) + ' ' + (50 + r * Math.sin(a)).toFixed(1); }).join('') + 'z';
  const dentro = /^\d/.test(s) ? `<text x="50" y="${s.length > 3 ? 59 : s.length > 2 ? 61 : 64}" text-anchor="middle" style="fill:${d};font-size:${s.length > 3 ? 25 : s.length > 2 ? 32 : 40}px;font-weight:800">${s}</text>` : s === 'bandiera' ? `<path d="M38 74V28h28l-6 11 6 11H38" fill="none" stroke="${d}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>` : presa ? `<circle cx="50" cy="50" r="33" fill="${CREMA}"/><svg x="21" y="19" width="58" height="62" viewBox="-6 -8 212 226">${BANDA[s]('festa')}</svg>` : `<path d="M36 48h28v22H36zM41 48v-8a9 9 0 0 1 18 0v8" fill="none" stroke="${d}" stroke-width="5" stroke-linejoin="round"/>`;
  return `<svg viewBox="0 0 100 100" class="med ${presa ? 'presa-m' : ''}" aria-hidden="true"><path d="${giro}" fill="${c}"/>${s in BANDA && presa ? '' : `<circle cx="50" cy="50" r="35" fill="none" stroke="${d}" stroke-width="2" opacity=".45"/>`}${dentro}</svg>`;
}

/* ---------- introduzione: tre schermate, si può saltare ---------- */
/* che cosa suona ogni personaggio quando lo tocchi: tutti nella stessa scala, così stanno bene insieme */
const VOCI = { basi: [['G4', .5], ['C5', 1]], chitarra: [['C3', .25, .9], ['G3', .25, .9], ['C4', .25, .9], ['E4', 1, .9]], piano: [[['C4', 'E4', 'G4'], .5], [['C4', 'F4', 'A4'], 1]], batteria: [['cassa', .5], ['rullante', .25], ['rullante', .25], ['piatto', .5]], flauto: [['E5', .25], ['G5', .25], ['A5', 1]], canto: [['G4', .5], ['E4', 1]], orecchio: [['C5', .5], ['G4', 1]] }, TIMBRO = { chitarra: 'chitarra', piano: 'piano', flauto: 'flauto', canto: 'voce', basi: 'piano', orecchio: 'puro' };
function intro(app, { lingua, fine }) {
  let n = 0, x0 = null; const PAG = [
    ['Apprends la musique, quelques minutes par jour', 'Des leçons courtes, des premières notes aux morceaux entiers. Gratuit, sans compte.', () => `<div class="sc sc1">${onda('sopra')}<button class="pers grande-p" data-p="basi" aria-label="Diesis : touche-le pour l’entendre">${amico('basi', 'festa')}</button></div>`],
    ['Voici le groupe', 'Touche un personnage pour l’entendre jouer.', () => `<div class="sc sc2"><i class="palco"></i>${['canto', 'flauto', 'piano', 'chitarra', 'batteria'].map((c, i) => `<button class="pers p${i}" data-p="${c}" aria-label="${window.Corsi.META[c].nome}">${amico(c)}</button>`).join('')}</div>`],
    ['Un pas à la fois', 'Tu écoutes, tu essaies, tu te trompes, tu réessaies. Ce qui coince revient au bon moment.', () => `<div class="sc sc3">${onda('via-i', [])}<div class="tappe" aria-hidden="true">${[[12, 60], [30, 67], [48, 51], [65, 39]].map(([x, y], i) => `<i style="left:${x}%;top:${y}%;animation-delay:${200 + i * 260}ms"><svg class="i" viewBox="0 0 24 24"><path d="M5 13l5 5L20 7"/></svg></i>`).join('')}</div><button class="pers in-cima" data-p="basi" aria-label="Diesis : touche-le pour l’entendre">${amico('basi', 'festa')}</button></div>`]];
  app.innerHTML = `<section class="intro" data-n="0"><div class="intro-su">${lingua}<button class="lieve salta">Passer</button></div><div class="intro-c"></div><div class="intro-g"><div class="pallini" aria-hidden="true">${PAG.map(() => '<i></i>').join('')}</div><button class="pr vai">Suivant</button></div></section>`;
  const q = s => app.querySelector(s), sez = q('.intro'), vai = v => { if (v < 0) return; if (v >= PAG.length) { A.zitto(); return fine(); } const ind = v < n; n = v; sez.dataset.n = n; sez.classList.toggle('indietro', ind); const p = PAG[n]; q('.intro-c').innerHTML = `<div class="scena">${p[2]()}</div><h1 tabindex="-1">${p[0]}</h1><p>${p[1]}</p>`; app.querySelectorAll('.pallini i').forEach((e, i) => e.classList.toggle('si', i === n)); q('.vai').textContent = n === PAG.length - 1 ? 'C’est parti' : 'Suivant'; const L = q('.lingua'); if (L) L.style.visibility = n ? 'hidden' : '';
    app.querySelectorAll('.pers').forEach(b => { b.onclick = () => { const c = b.dataset.p; A.suona({ seq: VOCI[c], bpm: 132, strum: TIMBRO[c] }); b.classList.remove('salta-p'); void b.offsetWidth; b.classList.add('salta-p'); schizzo(b, 5); }; }); };
  q('.vai').onclick = () => { suono('tocco'); vai(n + 1); if (q('.intro-c h1')) q('.intro-c h1').focus({ preventScroll: true }); }; q('.salta').onclick = () => { A.zitto(); fine(); };
  sez.addEventListener('pointerdown', e => { x0 = e.target.closest('button') || e.target.closest('select') ? null : e.clientX; }); sez.addEventListener('pointerup', e => { if (x0 === null) return; const d = e.clientX - x0; x0 = null; if (Math.abs(d) > 50) { if (d < 0 && n < PAG.length - 1) vai(n + 1); else if (d > 0) vai(n - 1); } });
  vai(0); scrollTo(0, 0);
}

/* ---------- copertina di un'unità: prima della sua prima lezione ---------- */
function copertina(app, { corso, nome, numero, unita, vai }) {
  const n = unita.lezioni.length;
  app.innerHTML = `<section class="cop"><div class="cop-su"><a class="btn lieve" href="#percorso" aria-label="Retour au parcours"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></a></div><div class="cop-c"><div class="disco">${onda('dietro', [[40, 1], [360, -1]])}${amico(corso, 'festa')}</div><p class="cop-n">${nome}, unité ${numero}</p><h1>${unita.titolo}</h1><p class="cop-d">${unita.desc}.</p><ul>${unita.lezioni.map(l => `<li>${l.titolo}</li>`).join('')}</ul></div><div class="cop-g"><button class="pr">Commencer</button></div></section>`;
  suono('apri'); app.querySelector('.cop-g .pr').onclick = () => { suono('tocco'); vai(); }; scrollTo(0, 0);
}
/* ---------- cartolina: un'immagine da condividere, disegnata sul telefono ---------- */
async function cartolina({ corso, titolo, riga, serie }) {
  const L = 1080, H = 1350, k = document.createElement('canvas'), g = k.getContext('2d'), st = getComputedStyle(document.body), fondo = st.getPropertyValue('--corso').trim() || '#d23a22', chiaro = st.getPropertyValue('--corso-i').trim() || '#fff'; k.width = L; k.height = H;
  try { await Promise.all([document.fonts.load('700 80px Rubik'), document.fonts.load('500 40px Rubik')]); } catch (e) {}
  g.fillStyle = fondo; g.fillRect(0, 0, L, H); g.strokeStyle = chiaro; g.globalAlpha = .5; g.lineWidth = 6; for (let r = -2; r <= 2; r++) { g.beginPath(); for (let x = -10; x <= L + 10; x += 10) g.lineTo(x, 500 + r * 46 + 80 * Math.sin(x / L * Math.PI * 2)); g.stroke(); } g.globalAlpha = 1;
  g.fillStyle = '#ffe9cf'; g.beginPath(); g.arc(L / 2, 490, 330, 0, 7); g.fill();
  const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(amico(corso, 'festa').replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="848" height="904" ').replace(/var\(--did\)/g, '#d23a22')); await im.decode(); g.drawImage(im, L / 2 - 255, 218, 510, 544);
  g.fillStyle = chiaro; g.textAlign = 'center'; const scrivi = (t, y, z, peso, max = 2) => { g.font = `${peso} ${z}px Rubik, sans-serif`; const r = []; let a = ''; for (const w of t.split(' ')) { if (a && g.measureText(a + ' ' + w).width > 920) { r.push(a); a = w; } else a = a ? a + ' ' + w : w; } r.push(a); r.slice(0, max).forEach((x, i) => g.fillText(x, L / 2, y + i * z * 1.15, 940)); return y + Math.min(max, r.length) * z * 1.15; };
  let y = scrivi(titolo, 950, 84, 700); y = scrivi(riga, y + 4, 50, 500); if (serie) scrivi(serie, y + 14, 50, 700, 1); g.font = '700 46px Rubik, sans-serif'; g.fillText('Diesis', L / 2, H - 56);
  return new Promise(r => k.toBlob(r, 'image/png'));
}
window.Scene = { serie, cartolina, amico, onda, schizzo, pioggia, conta, medaglia, intro, copertina, suono, calmo };
})();
