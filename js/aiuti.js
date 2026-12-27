/* Aiuti: lettura ad alta voce, tasti del computer e pedali voltapagina, tastiere MIDI. */
(function () {
'use strict';
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], M = window.Musica, A = window.Suono, Dt = window.Dati;

/* ---------- lettura ad alta voce: usa la voce italiana del dispositivo ---------- */
const syn = window.speechSynthesis; let voceIt = null, leggendo = false;
const cercaVoce = () => { try { const v = syn.getVoices().filter(v => v.lang.slice(0, 2).toLowerCase() === M.LINGUA); voceIt = v.find(x => x.localService && /alice|federica|emma|luca/i.test(x.name)) || v.find(x => x.localService) || v[0] || null; } catch (e) { voceIt = null; } $$('.leggi').forEach(b => { b.hidden = !voceIt; }); };
if (syn) { cercaVoce(); try { syn.addEventListener('voiceschanged', cercaVoce); } catch (e) { syn.onvoiceschanged = cercaVoce; } }
const NUM = ['zero', 'uno', 'due', 'tre', 'quattro', 'cinque', 'sei', 'sette', 'otto', 'nove', 'dieci', 'undici', 'dodici'];
/* i segni che una voce leggerebbe male */
const dicibile = t => t.replace(/\b(Do|Re|Mi|Fa|Sol|La|Si)([♯♭]?)m7\b/g, '$1$2 minore settima').replace(M.LINGUA === 'de' ? /\b([CDEFGAH]|Cis|Fis|Gis|Es|B)()m\b(?! [A-ZÄÖÜ][a-zäöüß])/g : /\b(Do|Re|Mi|Fa|Sol|La|Si)([♯♭]?)m\b/g, '$1$2 minore').replace(/\b(Do|Re|Mi|Fa|Sol|La|Si)([♯♭]?)7\b/g, '$1$2 settima').replace(/♯/g, ' diesis').replace(/♭/g, ' bemolle').replace(/\b(\d{1,2})\/([48])\b/g, (m, a, b) => (NUM[a] || a) + (b === '4' ? ' quarti' : ' ottavi')).replace(/[“”«»]/g, '').replace(/\s+/g, ' ').trim();
function testoDi(el) {
  const p = []; $$('h1,h2,h3,p,li,.opz button,.scorta button', el).forEach(e => { if (e.closest('[hidden],svg,.fig .dire') || e.offsetParent === null || e.closest('.opz button') && e.tagName !== 'BUTTON') return; const t = e.textContent.trim(); if (t) p.push([e.tagName === 'BUTTON', /[.!?:…]$/.test(t) ? t : t + '.']); });
  const i = p.findIndex(x => x[0]); if (i >= 0) p.splice(i, 0, [false, p.filter(x => x[0]).length > 1 ? 'Le risposte:' : '']); return dicibile(p.map(x => x[1]).join(' '));
}
function taci() { if (syn && leggendo) { leggendo = false; try { syn.cancel(); } catch (e) {} } $$('.leggi').forEach(b => b.classList.remove('va')); }
function leggi(el) {
  if (!syn || !voceIt || !el) return; taci(); A.zitto(); const pezzi = testoDi(el).match(/[^.!?…]+[.!?…]*/g) || []; let i = 0; leggendo = true; $$('.leggi').forEach(b => b.classList.add('va'));
  /* una frase alla volta: su alcuni telefoni i testi lunghi si interrompono a metà */
  const poi = () => { if (!leggendo || i >= pezzi.length || !el.isConnected) { if (leggendo) { leggendo = false; $$('.leggi').forEach(b => b.classList.remove('va')); } return; } const u = new SpeechSynthesisUtterance(pezzi[i++]); u.voice = voceIt; u.lang = voceIt.lang; u.rate = .95; u.onend = poi; u.onerror = () => { leggendo = false; $$('.leggi').forEach(b => b.classList.remove('va')); }; syn.speak(u); }; try { syn.cancel(); } catch (e) {} poi();
}
/* chiamata a ogni passo nuovo; con l'audio che parte da solo la voce sta zitta */
function passo(el, p) { const suona = p.audio || (p.opz || []).some(o => o.audio) || p.t === 'ritmo'; if (Dt.s.leggi && voceIt && !suona) setTimeout(() => { if (el.isConnected) leggi(el); }, 260); }
const bottone = () => syn ? `<button class="leggi" aria-label="Leggi ad alta voce" ${voceIt ? '' : 'hidden'}><svg class="i" viewBox="0 0 24 24"><path d="M4 5h16v11H11l-5 4v-4H4zM8 9h8M8 12h5"/></svg></button>` : '';
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button'); if (!b) return; if (b.classList.contains('leggi')) { leggendo ? taci() : leggi($('.passo') || $('#app')); return; } if (leggendo) taci(); }, true);

/* ---------- tasti del computer e pedali (i pedali voltapagina mandano frecce o Pag) ---------- */
const PIANO = { KeyA: 0, KeyW: 1, KeyS: 2, KeyE: 3, KeyD: 4, KeyF: 5, KeyT: 6, KeyG: 7, KeyY: 8, KeyH: 9, KeyU: 10, KeyJ: 11, KeyK: 12, KeyO: 13, KeyL: 14, KeyP: 15 };
const premi = b => { if (b && !b.disabled && b.offsetParent !== null) { b.click(); return true; } return false; }, tocco = g => { for (const k of ['pointerdown', 'pointerup']) g.dispatchEvent(new PointerEvent(k, { bubbles: true, pointerId: 91, isPrimary: true, button: 0 })); };
addEventListener('keydown', e => {
  if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.repeat || $('.scuro')) return; const t = e.target, k = e.key; if (/^(INPUT|TEXTAREA|SELECT|SUMMARY)$/.test(t.tagName) || t.isContentEditable) return;
  const lez = $('.lez'), av = $('.piede .pr:not(.au)'), canz = $('.coma:not([hidden]) .av') || $('.coma .p'), su = t.tagName === 'BUTTON' || t.tagName === 'A'; let ok = false;
  const tasti = $$('#app svg.piano [data-m]'); if (tasti.length && e.code in PIANO && !$('.passo [data-t="cassa"]')) { const ms = tasti.map(x => +x.dataset.m), da = Math.min(...ms.filter(m => m % 12 === 0), 999), g = tasti.find(x => +x.dataset.m === (da === 999 ? Math.min(...ms) : da) + PIANO[e.code]); if (g) { tocco(g); e.preventDefault(); } return; }
  if (/^[1-9]$/.test(k)) ok = premi($$('#app .opz button,#app .scorta button,#app .tess button').filter(b => b.offsetParent !== null)[k - 1]);
  else if (lez && k === 'Enter') { if (su && !t.closest('.passo .opz,.passo .scorta,.passo .tess')) return; ok = premi(av); }
  else if (lez && (k === 'ArrowRight' || k === 'PageDown')) ok = premi(av);
  else if (lez && (k === 'ArrowLeft' || k === 'PageUp')) ok = premi($('.passo .au'));
  else if (lez && k === ' ' && !su) ok = premi($('.passo .au'));
  else if (lez && k === 'Escape') ok = premi($('.cima button'));
  else if (canz && !su && (k === ' ' || k === 'PageDown' || k === 'PageUp')) ok = premi(canz);
  if (ok) e.preventDefault();
});

/* ---------- tastiere MIDI: note esatte, anche più d'una insieme ---------- */
const giu = new Set(); let accesso = null, vivi = 0, avvisa = null;
const TIPI = [['maggiore', [0, 4, 7]], ['minore', [0, 3, 7]], ['settima', [0, 4, 7, 10]], ['settima maggiore', [0, 4, 7, 11]], ['minore settima', [0, 3, 7, 10]], ['diminuito', [0, 3, 6]], ['aumentato', [0, 4, 8]], ['con la quarta', [0, 5, 7]], ['con la seconda', [0, 2, 7]]];
/* nome dell'accordo formato dalle note date, o '' */
function nomeAccordo(ms) {
  const s = [...new Set(ms.map(m => m % 12))]; if (s.length < 3) return ''; const bas = Math.min(...ms) % 12, r = [bas, ...s.filter(x => x !== bas)];
  for (const f of r) for (const [n, t] of TIPI) if (t.length === s.length && t.every(x => s.includes((f + x) % 12))) { const bem = [1, 3, 8, 10].includes(f) ? 1 : 0; return `${M.nome(M.daMidi(60 + f, bem))} ${n}` + (f === bas ? '' : `, con il ${M.nome(M.daMidi(60 + bas, bem))} al basso`); } return '';
}
function nota(m, on) {
  if (on) giu.add(m); else giu.delete(m); if (avvisa) avvisa([...giu].sort((a, b) => a - b), m, on); if (!on) return;
  const g = $(`#app svg.piano [data-m="${m}"]`); if (g) tocco(g);
}
const messaggio = e => { const [s, m, v] = e.data, c = s & 0xf0; if (c === 0x90 && v > 0) nota(m, true); else if (c === 0x80 || c === 0x90) nota(m, false); };
const lega = () => { vivi = 0; accesso.inputs.forEach(i => { if (i.state !== 'disconnected') { vivi++; i.onmidimessage = messaggio; } }); };
const midi = {
  puo: () => !!navigator.requestMIDIAccess, get collegate() { return vivi; }, get nomi() { return accesso ? [...accesso.inputs.values()].filter(i => i.state !== 'disconnected').map(i => i.name) : []; },
  async collega() { try { accesso = await navigator.requestMIDIAccess(); accesso.onstatechange = () => { lega(); dispatchEvent(new Event('midi-cambia')); }; lega(); Dt.s.midi = 1; Dt.salvaQui(); return vivi; } catch (e) { return -1; } },
  ascolta: f => { avvisa = f; }, nota, nomeAccordo
};
if (Dt.s.midi && midi.puo() && navigator.permissions) navigator.permissions.query({ name: 'midi' }).then(p => { if (p.state === 'granted') midi.collega(); }).catch(() => {});
window.Aiuti = { leggi, taci, passo, bottone, dicibile, testoDi, midi, get voce() { return !!voceIt; } };
})();
