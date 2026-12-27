/* Pareri di chi prova l'app. Nessun server: il messaggio parte dal telefono di chi scrive.
   DOVE ARRIVANO: riempi UNA delle due righe (o nessuna: l'utente sceglie a chi mandarlo, per esempio su WhatsApp). */
const Pareri = {
  modulo: '', /* link di un modulo online (per esempio Google Moduli) con una domanda lunga "Incolla qui" */
  email: '',  /* oppure un indirizzo email: sarà visibile a chiunque guardi il sito */
  da: 'percorso',
  mostra(app) {
    const invito = this.modulo ? 'Copier et ouvrir le formulaire' : this.email ? 'Écrire l’e-mail' : 'Envoyer';
    app.innerHTML = `<div class="in" style="padding-top:18px"><a class="btn lieve" href="#profilo" style="margin-left:-12px">Retour</a><h1>Dis-moi ce qui ne va pas</h1>
    <p>Diesis est en test : ce que tu écris sert à l’améliorer. Une ligne suffit.</p>
    <p><label for="p1">Où est-ce que ça a bloqué, ou qu’est-ce qui ne marche pas ?</label><textarea id="p1" rows="4"></textarea></p>
    <p><label for="p2">Qu’est-ce qui t’a plu ?</label><textarea id="p2" rows="3"></textarea></p>
    <p><label for="p3">Tu la rouvrirais demain ?</label><select id="p3"><option value="">Choisis</option><option>Oui</option><option>Peut-être</option><option>Non</option></select></p>
    <button class="pr" id="pman" style="width:100%">${invito}</button>
    <p class="msg" role="status"></p><textarea id="pcod" rows="8" hidden aria-label="Message à copier"></textarea>
    <p class="pic">${this.modulo || this.email ? '' : 'Tu vas choisir où l’envoyer : prends la discussion avec la personne qui t’a proposé d’essayer. '}Au message, nous ajoutons le cours, le nombre de leçons faites et le type de téléphone ou d’ordinateur, pour comprendre les problèmes. Tu le lis avant de l’envoyer.</p></div>`;
    const q = s => app.querySelector(s), di = t => { q('.msg').textContent = t; };
    const aMano = t => { const c = q('#pcod'); c.hidden = false; c.value = t; c.select(); };
    q('#pman').onclick = async () => {
      const a = q('#p1').value.trim(), b = q('#p2').value.trim(), c = q('#p3').value;
      if (!a && !b && !c) return di('Écris au moins une ligne ou choisis une réponse.');
      const u = navigator.userAgent, tel = /iPhone|iPad/.test(u) ? 'iPhone ou iPad' : /Android/.test(u) ? 'Android' : 'ordinateur';
      const t = `Avis sur Diesis

Ne va pas : ${a || '-'}
Plaît : ${b || '-'}
Demain je la rouvre : ${c || '-'}

(cours : ${Dati.s.corso || '-'}, leçons faites : ${Object.keys(Dati.s.les).length}, page : ${this.da}, ${tel}, écran ${innerWidth}x${innerHeight})`;
      if (this.email) { location.href = `mailto:${this.email}?subject=${encodeURIComponent('Avis sur Diesis')}&body=${encodeURIComponent(t)}`; aMano(t); return di('Si l’e-mail ne s’ouvre pas, copie le texte ci-dessous.'); }
      if (!this.modulo && navigator.share) { try { await navigator.share({ text: t }); return di('Merci !'); } catch (e) { if (e.name === 'AbortError') return di('Non envoyé. Le texte est toujours là.'); } }
      let copiato = false; try { await navigator.clipboard.writeText(t); copiato = true; } catch (e) { aMano(t); }
      if (this.modulo) window.open(this.modulo, '_blank', 'noopener');
      di(copiato ? (this.modulo ? 'Texte copié : colle-le dans le formulaire et envoie. Merci !' : 'Texte copié : colle-le dans un message à la personne qui t’a envoyé l’invitation. Merci !') : 'Copie le texte ci-dessous et envoie-le à la personne qui t’a envoyé l’invitation. Merci !');
    };
    scrollTo(0, 0);
  }
};
