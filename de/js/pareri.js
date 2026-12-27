/* Pareri di chi prova l'app. Nessun server: il messaggio parte dal telefono di chi scrive.
   DOVE ARRIVANO: riempi UNA delle due righe (o nessuna: l'utente sceglie a chi mandarlo, per esempio su WhatsApp). */
const Pareri = {
  modulo: '', /* link di un modulo online (per esempio Google Moduli) con una domanda lunga "Incolla qui" */
  email: '',  /* oppure un indirizzo email: sarà visibile a chiunque guardi il sito */
  da: 'percorso',
  mostra(app) {
    const invito = this.modulo ? 'Kopieren, Formular öffnen' : this.email ? 'E-Mail schreiben' : 'Senden';
    app.innerHTML = `<div class="in" style="padding-top:18px"><a class="btn lieve" href="#profilo" style="margin-left:-12px">Zurück</a><h1>Feedback geben</h1>
    <p>Diesis ist in der Testphase: Was du schreibst, hilft, die App besser zu machen. Schon eine Zeile reicht.</p>
    <p><label for="p1">Wo bist du hängen geblieben, oder was funktioniert nicht?</label><textarea id="p1" rows="4"></textarea></p>
    <p><label for="p2">Was hat dir gefallen?</label><textarea id="p2" rows="3"></textarea></p>
    <p><label for="p3">Würdest du sie morgen wieder öffnen?</label><select id="p3"><option value="">Auswählen</option><option>Ja</option><option>Vielleicht</option><option>Nein</option></select></p>
    <button class="pr" id="pman" style="width:100%">${invito}</button>
    <p class="msg" role="status"></p><textarea id="pcod" rows="8" hidden aria-label="Nachricht zum Kopieren"></textarea>
    <p class="pic">${this.modulo || this.email ? '' : 'Es öffnet sich eine Auswahl, wohin du sie schicken willst: Wähle den Chat der Person, die dich zum Testen eingeladen hat. '}Wir ergänzen Kurs, Zahl der geschafften Lektionen und Handy- oder Computertyp, um Probleme zu verstehen. Du kannst die Nachricht vor dem Senden lesen.</p></div>`;
    const q = s => app.querySelector(s), di = t => { q('.msg').textContent = t; };
    const aMano = t => { const c = q('#pcod'); c.hidden = false; c.value = t; c.select(); };
    q('#pman').onclick = async () => {
      const a = q('#p1').value.trim(), b = q('#p2').value.trim(), c = q('#p3').value;
      if (!a && !b && !c) return di('Schreib mindestens eine Zeile oder wähle eine Antwort.');
      const u = navigator.userAgent, tel = /iPhone|iPad/.test(u) ? 'iPhone oder iPad' : /Android/.test(u) ? 'Android' : 'Computer';
      const t = `Feedback zu Diesis

Geht nicht: ${a || '-'}
Gefällt: ${b || '-'}
Morgen wieder: ${c || '-'}

(Kurs: ${Dati.s.corso || '-'}, Lektionen fertig: ${Object.keys(Dati.s.les).length}, Seite: ${this.da}, ${tel}, Bildschirm ${innerWidth}x${innerHeight})`;
      if (this.email) { location.href = `mailto:${this.email}?subject=${encodeURIComponent('Feedback zu Diesis')}&body=${encodeURIComponent(t)}`; aMano(t); return di('Wenn sich die E-Mail nicht öffnet, kopiere den Text unten.'); }
      if (!this.modulo && navigator.share) { try { await navigator.share({ text: t }); return di('Danke!'); } catch (e) { if (e.name === 'AbortError') return di('Nicht gesendet. Der Text ist noch hier.'); } }
      let copiato = false; try { await navigator.clipboard.writeText(t); copiato = true; } catch (e) { aMano(t); }
      if (this.modulo) window.open(this.modulo, '_blank', 'noopener');
      di(copiato ? (this.modulo ? 'Text kopiert: Füge ihn ins Formular ein und sende es ab. Danke!' : 'Text kopiert: Füge ihn in eine Nachricht an die Person ein, die dich eingeladen hat. Danke!') : 'Kopiere den Text unten und schick ihn der Person, die dich eingeladen hat. Danke!');
    };
    scrollTo(0, 0);
  }
};
