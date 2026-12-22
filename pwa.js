'use strict';
/* Asennus Koti-valikkoon: linkki, kerran näytettävä ehdotus ja ohje. Osoite #asenna avaa ohjeen suoraan. */
(() => {
  const el = id => document.getElementById(id);
  const ua = navigator.userAgent;
  const ios = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const installed = navigator.standalone === true || ['standalone', 'fullscreen'].some(m => matchMedia(`(display-mode: ${m})`).matches);
  let prompt = null;
  const seen = () => { try { return localStorage.getItem('zamboni-asennus') === 'nahty'; } catch (e) { return false; } };
  const closeOffer = () => { el('offer').hidden = true; try { localStorage.setItem('zamboni-asennus', 'nahty'); } catch (e) { /* ok */ } };
  const steps = ios
    ? ['Paina selaimen <b>Jaa</b>-painiketta. <svg viewBox="0 0 24 28" aria-hidden="true"><path d="M12 18V3M7 8l5-5 5 5M7 12H3v13h18V12h-4"/></svg>',
       'Valitse <b>Lisää Koti-valikkoon</b>. Jos sitä ei näy, vieritä listaa alaspäin.', 'Paina <b>Lisää</b>.']
    : ['Avaa selaimen valikko.', 'Valitse <b>Asenna sovellus</b> tai <b>Lisää aloitusnäytölle</b>.'];
  el('steps').innerHTML = steps.map(s => `<li><span>${s}</span></li>`).join('');

  async function install() {
    closeOffer();
    if (!prompt) { el('guide').hidden = false; el('guideClose').focus(); return; }
    const p = prompt; prompt = null; p.prompt();
    if ((await p.userChoice).outcome === 'accepted') el('install').hidden = true;
  }
  if (!installed) {
    el('install').hidden = false;
    el('offer').hidden = seen();
    if (location.hash === '#asenna') { el('offer').hidden = true; el('guide').hidden = false; }
  }
  el('install').onclick = el('offerYes').onclick = install;
  el('offerNo').onclick = closeOffer;
  el('guideClose').onclick = () => { el('guide').hidden = true; };
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt = e; });
  addEventListener('appinstalled', () => { closeOffer(); el('install').hidden = true; el('guide').hidden = true; });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { /* peli toimii ilmankin */ });
})();
