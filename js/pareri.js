/* Pareri di chi prova l'app. Nessun server: il messaggio parte dal telefono di chi scrive.
   DOVE ARRIVANO: riempi UNA delle due righe (o nessuna: l'utente sceglie a chi mandarlo, per esempio su WhatsApp). */
const Pareri = {
  modulo: '', /* link di un modulo online (per esempio Google Moduli) con una domanda lunga "Incolla qui" */
  email: '',  /* oppure un indirizzo email: sarà visibile a chiunque guardi il sito */
  da: 'percorso',
  mostra(app) {
    const invito = this.modulo ? 'Copia e apri il modulo' : this.email ? 'Scrivi l’email' : 'Invia';
    app.innerHTML = `<div class="in" style="padding-top:18px"><a class="btn lieve" href="#profilo" style="margin-left:-12px">Indietro</a><h1>Dimmi cosa non va</h1>
    <p>Diesis è in prova: quello che scrivi serve a migliorarla. Basta anche una riga.</p>
    <p><label for="p1">Dove ti sei bloccato, o cosa non funziona?</label><textarea id="p1" rows="4"></textarea></p>
    <p><label for="p2">Cosa ti è piaciuto?</label><textarea id="p2" rows="3"></textarea></p>
    <p><label for="p3">Domani la riapriresti?</label><select id="p3"><option value="">Scegli</option><option>Sì</option><option>Forse</option><option>No</option></select></p>
    <button class="pr" id="pman" style="width:100%">${invito}</button>
    <p class="msg" role="status"></p><textarea id="pcod" rows="8" hidden aria-label="Messaggio da copiare"></textarea>
    <p class="pic">${this.modulo || this.email ? '' : 'Si apre la scelta di dove mandarlo: scegli la chat di chi ti ha invitato a provare. '}Al messaggio aggiungiamo corso, numero di lezioni fatte e tipo di telefono o computer, per capire i problemi. Lo leggi prima di inviarlo.</p></div>`;
    const q = s => app.querySelector(s), di = t => { q('.msg').textContent = t; };
    const aMano = t => { const c = q('#pcod'); c.hidden = false; c.value = t; c.select(); };
    q('#pman').onclick = async () => {
      const a = q('#p1').value.trim(), b = q('#p2').value.trim(), c = q('#p3').value;
      if (!a && !b && !c) return di('Scrivi almeno una riga o scegli una risposta.');
      const u = navigator.userAgent, tel = /iPhone|iPad/.test(u) ? 'iPhone o iPad' : /Android/.test(u) ? 'Android' : 'computer';
      const t = `Parere su Diesis\n\nNon va: ${a || '-'}\nPiace: ${b || '-'}\nDomani la riapro: ${c || '-'}\n\n(corso: ${Dati.s.corso || '-'}, lezioni fatte: ${Object.keys(Dati.s.les).length}, pagina: ${this.da}, ${tel}, schermo ${innerWidth}x${innerHeight})`;
      if (this.email) { location.href = `mailto:${this.email}?subject=${encodeURIComponent('Parere su Diesis')}&body=${encodeURIComponent(t)}`; aMano(t); return di('Se l’email non si apre, copia il testo qui sotto.'); }
      if (!this.modulo && navigator.share) { try { await navigator.share({ text: t }); return di('Grazie!'); } catch (e) { if (e.name === 'AbortError') return di('Non inviato. Il testo è ancora qui.'); } }
      let copiato = false; try { await navigator.clipboard.writeText(t); copiato = true; } catch (e) { aMano(t); }
      if (this.modulo) window.open(this.modulo, '_blank', 'noopener');
      di(copiato ? (this.modulo ? 'Testo copiato: incollalo nel modulo e invia. Grazie!' : 'Testo copiato: incollalo in un messaggio a chi ti ha invitato. Grazie!') : 'Copia il testo qui sotto e mandalo a chi ti ha invitato. Grazie!');
    };
    scrollTo(0, 0);
  }
};
