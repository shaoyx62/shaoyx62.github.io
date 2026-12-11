/* SHAO Portfolio: consent-first Google Analytics 4. */
(() => {
  'use strict';
  const ID = 'G-YRYEDLRWNQ';
  const KEY = 'shao_portfolio_analytics_v1';
  const page = document.currentScript.dataset.page;
  const project = document.currentScript.dataset.project || '';
  let choice = null, started = false, completed = false;
  try { choice = localStorage.getItem(KEY); } catch (_) {}
  const privacySignal = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1';
  if (privacySignal) choice = 'declined';
  const style = document.createElement('style');
  style.textContent = `#shao-privacy{position:fixed;right:16px;bottom:16px;z-index:90;font:400 12px/1.5 Inter,Arial,sans-serif;color:#171717;max-width:calc(100vw - 32px)}#shao-privacy *{box-sizing:border-box}#shao-privacy [hidden]{display:none!important}#shao-privacy .privacy-panel{width:320px;max-width:100%;background:white;border:1px solid #dedede;padding:16px;box-shadow:0 4px 18px #00000012}#shao-privacy p{margin:0 0 12px}#shao-privacy a{color:#2548B8;text-decoration:underline}#shao-privacy button{font:inherit;cursor:pointer;background:#fff;border:1px solid #171717;color:#171717;padding:6px 10px;border-radius:0}#shao-privacy button:focus-visible{outline:2px solid #2548B8;outline-offset:2px}#shao-privacy .privacy-actions{display:flex;gap:8px;flex-wrap:wrap}#shao-privacy .privacy-toggle{background:#fff;border:0;padding:3px 6px;color:#626262;font-size:10px;text-decoration:underline;text-underline-offset:2px;display:block;margin-left:auto}#shao-privacy .privacy-status{font-size:11px;color:#555;margin-top:10px;margin-bottom:0}@media(max-width:700px){#shao-privacy{right:10px;bottom:10px;max-width:calc(100vw - 20px)}#shao-privacy .privacy-panel{padding:12px;width:300px}}`;
  document.head.appendChild(style);
  const ui = document.createElement('div');
  ui.id = 'shao-privacy';
  ui.innerHTML = `<button type="button" class="privacy-toggle" aria-expanded="false" aria-controls="shao-privacy-panel">Privacy settings</button><section id="shao-privacy-panel" class="privacy-panel" aria-label="Optional website analytics" hidden><p><strong>Optional analytics</strong></p><p>With your permission, this portfolio uses Google Analytics cookies to understand visits, approximate location, device type and interactions. No advertising or personal identity tracking is intended. <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Google privacy policy</a>.</p><div class="privacy-actions"><button type="button" data-choice="granted">Allow analytics</button><button type="button" data-choice="declined">Decline</button></div><p class="privacy-status" aria-live="polite"></p></section>`;
  document.body.appendChild(ui);
  const panel = ui.querySelector('section'), toggle = ui.querySelector('.privacy-toggle'), status = ui.querySelector('.privacy-status');
  function openPanel(open) { panel.hidden = !open; toggle.setAttribute('aria-expanded', String(open)); toggle.hidden = open; }
  function event(name, params = {}) {
    if (!started || choice !== 'granted' || privacySignal) return;
    window.gtag('event', name, {send_to: ID, ...(project ? {project_name: project} : {}), ...params});
  }
  function start() {
    if (started || choice !== 'granted' || privacySignal) return;
    started = true;
    window['ga-disable-' + ID] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function(){ window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {analytics_storage:'denied', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'});
    window.gtag('consent', 'update', {analytics_storage:'granted'});
    window.gtag('js', new Date());
    window.gtag('config', ID, {allow_google_signals:false, allow_ad_personalization_signals:false});
    const tag = document.createElement('script');
    tag.async = true; tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(tag);
    if (project) event('project_open');
    if (page === 'cv') event('cv_view');
    checkProgress();
  }
  function checkProgress() {
    if (!project || completed || !started || choice !== 'granted') return;
    const max = document.documentElement.scrollHeight - innerHeight;
    if (max > 100 && scrollY > 0 && scrollY / max >= .95) {
      completed = true; event('project_complete', {percent_scrolled: 95});
    }
  }
  function forgetCookies() {
    const names = document.cookie.split(';').map(v => v.split('=')[0].trim()).filter(n => n === '_ga' || n === '_ga_' + ID.slice(2));
    names.forEach(n => { for (const domain of ['', location.hostname, '.' + location.hostname]) { document.cookie = n + '=; Max-Age=0; path=/' + (domain ? '; domain=' + domain : ''); } });
  }
  toggle.addEventListener('click', () => openPanel(true));
  ui.querySelectorAll('[data-choice]').forEach(button => button.addEventListener('click', () => {
    const next = button.dataset.choice;
    if (privacySignal && next === 'granted') { status.textContent = 'Your browser privacy preference is respected.'; return; }
    choice = next;
    try { localStorage.setItem(KEY, next); } catch (_) {}
    if (next === 'granted') start();
    else { window['ga-disable-' + ID] = true; if (started) { window.gtag('consent','update',{analytics_storage:'denied'}); forgetCookies(); } }
    openPanel(false);
    if (next === 'declined' && started) location.reload();
  }));
  if (privacySignal) { ui.querySelector('[data-choice="granted"]').disabled = true; status.textContent = 'Your browser privacy preference is respected.'; }
  if (choice === 'granted') start();
  else if (choice !== 'declined') openPanel(true);
  document.addEventListener('click', e => {
    const target = e.target.closest?.('button, a');
    if (!target) return;
    if (target.matches('.page-button')) {
      const n = Number(target.closest('.spread')?.dataset.page);
      if (project && Number.isInteger(n) && n > 0) event('image_zoom', {spread_number:n});
    } else if (target.matches('a[href^="mailto:"]')) event('contact_click', {contact_method:'email'});
  });
  let ticking = false;
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; checkProgress(); }); } }, {passive:true});
})();
