/* Pareri di chi prova l'app. Nessun server: il messaggio parte dal telefono di chi scrive.
   DOVE ARRIVANO: riempi UNA delle due righe (o nessuna: l'utente sceglie a chi mandarlo, per esempio su WhatsApp). */
const Pareri = {
  modulo: '', /* link di un modulo online (per esempio Google Moduli) con una domanda lunga "Incolla qui" */
  email: '',  /* oppure un indirizzo email: sarà visibile a chiunque guardi il sito */
  da: 'percorso',
  mostra(app) {
    const invito = this.modulo ? 'Copy and open the form' : this.email ? 'Write the email' : 'Send';
    app.innerHTML = `<div class="in" style="padding-top:18px"><a class="btn lieve" href="#profilo" style="margin-left:-12px">Back</a><h1>Tell me what’s wrong</h1>
    <p>Diesis is being tested: what you write helps make it better. Even one line is enough.</p>
    <p><label for="p1">Where did you get stuck, or what doesn’t work?</label><textarea id="p1" rows="4"></textarea></p>
    <p><label for="p2">What did you like?</label><textarea id="p2" rows="3"></textarea></p>
    <p><label for="p3">Would you open it again tomorrow?</label><select id="p3"><option value="">Choose</option><option>Yes</option><option>Maybe</option><option>No</option></select></p>
    <button class="pr" id="pman" style="width:100%">${invito}</button>
    <p class="msg" role="status"></p><textarea id="pcod" rows="8" hidden aria-label="Message to copy"></textarea>
    <p class="pic">${this.modulo || this.email ? '' : 'You’ll be asked where to send it: pick the chat with whoever invited you to try the app. '}We add your course, the number of lessons done and the type of phone or computer to the message, to understand problems. You can read it before sending.</p></div>`;
    const q = s => app.querySelector(s), di = t => { q('.msg').textContent = t; };
    const aMano = t => { const c = q('#pcod'); c.hidden = false; c.value = t; c.select(); };
    q('#pman').onclick = async () => {
      const a = q('#p1').value.trim(), b = q('#p2').value.trim(), c = q('#p3').value;
      if (!a && !b && !c) return di('Write at least one line or choose an answer.');
      const u = navigator.userAgent, tel = /iPhone|iPad/.test(u) ? 'iPhone or iPad' : /Android/.test(u) ? 'Android' : 'computer';
      const t = `Feedback on Diesis

Not working: ${a || '-'}
Liked: ${b || '-'}
Open it tomorrow: ${c || '-'}

(course: ${Dati.s.corso || '-'}, lessons done: ${Object.keys(Dati.s.les).length}, page: ${this.da}, ${tel}, screen ${innerWidth}x${innerHeight})`;
      if (this.email) { location.href = `mailto:${this.email}?subject=${encodeURIComponent('Feedback on Diesis')}&body=${encodeURIComponent(t)}`; aMano(t); return di('If the email doesn’t open, copy the text below.'); }
      if (!this.modulo && navigator.share) { try { await navigator.share({ text: t }); return di('Thank you!'); } catch (e) { if (e.name === 'AbortError') return di('Not sent. The text is still here.'); } }
      let copiato = false; try { await navigator.clipboard.writeText(t); copiato = true; } catch (e) { aMano(t); }
      if (this.modulo) window.open(this.modulo, '_blank', 'noopener');
      di(copiato ? (this.modulo ? 'Text copied: paste it into the form and send. Thank you!' : 'Text copied: paste it into a message to whoever invited you. Thank you!') : 'Copy the text below and send it to whoever invited you. Thank you!');
    };
    scrollTo(0, 0);
  }
};
