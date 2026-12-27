/* Pareri di chi prova l'app. Nessun server: il messaggio parte dal telefono di chi scrive.
   DOVE ARRIVANO: riempi UNA delle due righe (o nessuna: l'utente sceglie a chi mandarlo, per esempio su WhatsApp). */
const Pareri = {
  modulo: '', /* link di un modulo online (per esempio Google Moduli) con una domanda lunga "Incolla qui" */
  email: '',  /* oppure un indirizzo email: sarà visibile a chiunque guardi il sito */
  da: 'percorso',
  mostra(app) {
    const invito = this.modulo ? 'Copiar y abrir el formulario' : this.email ? 'Escribir el correo' : 'Enviar';
    app.innerHTML = `<div class="in" style="padding-top:18px"><a class="btn lieve" href="#profilo" style="margin-left:-12px">Atrás</a><h1>Dime qué falla</h1>
    <p>Diesis está en pruebas: lo que escribas sirve para mejorarla. Basta incluso con una línea.</p>
    <p><label for="p1">¿Dónde te atascaste, o qué no funciona?</label><textarea id="p1" rows="4"></textarea></p>
    <p><label for="p2">¿Qué te ha gustado?</label><textarea id="p2" rows="3"></textarea></p>
    <p><label for="p3">¿Volverías a abrirla mañana?</label><select id="p3"><option value="">Elige</option><option>Sí</option><option>Quizás</option><option>No</option></select></p>
    <button class="pr" id="pman" style="width:100%">${invito}</button>
    <p class="msg" role="status"></p><textarea id="pcod" rows="8" hidden aria-label="Mensaje para copiar"></textarea>
    <p class="pic">${this.modulo || this.email ? '' : 'Se abrirá la lista de sitios adonde mandarlo: elige el chat de quien te invitó a probarla. '}Al mensaje le añadimos el curso, el número de lecciones hechas y el tipo de dispositivo, para entender los problemas. Lo lees antes de enviarlo.</p></div>`;
    const q = s => app.querySelector(s), di = t => { q('.msg').textContent = t; };
    const aMano = t => { const c = q('#pcod'); c.hidden = false; c.value = t; c.select(); };
    q('#pman').onclick = async () => {
      const a = q('#p1').value.trim(), b = q('#p2').value.trim(), c = q('#p3').value;
      if (!a && !b && !c) return di('Escribe al menos una línea o elige una respuesta.');
      const u = navigator.userAgent, tel = /iPhone|iPad/.test(u) ? 'iPhone o iPad' : /Android/.test(u) ? 'Android' : 'PC o Mac';
      const t = `Opinión sobre Diesis

Falla: ${a || '-'}
Gusta: ${b || '-'}
Mañana la abro otra vez: ${c || '-'}

(curso: ${Dati.s.corso || '-'}, lecciones hechas: ${Object.keys(Dati.s.les).length}, página: ${this.da}, ${tel}, pantalla ${innerWidth}x${innerHeight})`;
      if (this.email) { location.href = `mailto:${this.email}?subject=${encodeURIComponent('Opinión sobre Diesis')}&body=${encodeURIComponent(t)}`; aMano(t); return di('Si el correo no se abre, copia el texto de abajo.'); }
      if (!this.modulo && navigator.share) { try { await navigator.share({ text: t }); return di('¡Gracias!'); } catch (e) { if (e.name === 'AbortError') return di('No enviado. El texto sigue aquí.'); } }
      let copiato = false; try { await navigator.clipboard.writeText(t); copiato = true; } catch (e) { aMano(t); }
      if (this.modulo) window.open(this.modulo, '_blank', 'noopener');
      di(copiato ? (this.modulo ? 'Texto copiado: pégalo en el formulario y envíalo. ¡Gracias!' : 'Texto copiado: pégalo en un mensaje a quien te invitó. ¡Gracias!') : 'Copia el texto de abajo y mándaselo a quien te invitó. ¡Gracias!');
    };
    scrollTo(0, 0);
  }
};
