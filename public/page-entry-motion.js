/* FORMA OPUS | ENTRY LAB bridge to the real Astro routes.
 * This layer is intentionally presentation-only: it does not mutate existing artwork,
 * session state, route handlers, PARVUS internal hashes or accessibility landmarks.
 */
(() => {
  'use strict';
  const families = new Set(['ROOT','GREA','PARVUS','MACHINA','HISTORY','CAD','UTILITY']);
  const reduced = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const classify = (pathname) => {
    const route = String(pathname || '/').replace(/\/+$/, '') || '/';
    if (route === '/') return 'ROOT';
    if (route === '/academia/cad') return 'CAD';
    if (route === '/academia/history' || route.startsWith('/academia/history/')) return 'HISTORY';
    if (route === '/grea' || route.startsWith('/grea/')) return 'GREA';
    if (route === '/parvus' || route.startsWith('/parvus/')) return 'PARVUS';
    if (route === '/machina' || route.startsWith('/machina/')) return 'MACHINA';
    // The original lab explicitly maps /project/:slug to UTILITY.
    return 'UTILITY';
  };
  const start = () => {
    const screen = document.getElementById('fo-page-motion');
    if (!screen) return;
    const body = document.body;
    const pathFamily = classify(location.pathname);
    const requested = screen.getAttribute('data-fo-family') || body.dataset.foMotionFamily || '';
    const family = families.has(requested) && requested === pathFamily ? requested : pathFamily;
    screen.dataset.foFamily = family;
    body.dataset.foMotionFamily = family;
    let leaving = false;
    let leaveTimer;
    const idle = () => {
      if (leaving) return;
      screen.classList.remove('is-entering');
      screen.classList.add('is-idle');
      screen.hidden = true;
    };
    const enterDelay = reduced() ? 30 : 890;
    const introTimer = window.setTimeout(idle, enterDelay);
    const reset = () => {
      leaving = false;
      clearTimeout(leaveTimer);
      clearTimeout(introTimer);
      screen.classList.remove('is-leaving', 'is-entering');
      screen.classList.add('is-idle');
      screen.hidden = true;
    };
    // A browser back/forward cache can restore this same document with a stale exit veil.
    window.addEventListener('pageshow', (event) => { if (event.persisted) reset(); });
    function navigate(href) {
      let to;
      try { to = new URL(href, location.href); } catch { return false; }
      if (!['http:','https:'].includes(to.protocol) || to.origin !== location.origin) return false;
      if (leaving) return true;
      if (to.pathname === location.pathname && to.search === location.search && to.hash === location.hash) return false;
      // Do not replay page transitions on same-document fragment navigation.
      if (to.pathname === location.pathname && to.search === location.search && to.hash) return false;
      leaving = true;
      clearTimeout(introTimer);
      clearTimeout(leaveTimer);
      screen.hidden = false;
      screen.dataset.foFamily = family;
      screen.classList.remove('is-entering', 'is-idle');
      // Force the original ENTRY LAB keyframes to stop before showing exit.
      void screen.offsetWidth;
      screen.classList.add('is-leaving');
      const target = to.href;
      const commit = () => location.assign(target);
      leaveTimer = window.setTimeout(commit, reduced() ? 25 : 290);
      return true;
    }
    document.addEventListener('click', (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
          event.altKey || event.shiftKey) return;
      const el = event.target instanceof Element ? event.target : null;
      const link = el?.closest('a[href]');
      if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
      const url = new URL(link.href, location.href);
      if (!['http:','https:'].includes(url.protocol) || url.origin !== location.origin) return;
      if (url.pathname === location.pathname && url.search === location.search &&
          (url.hash || url.hash === location.hash)) return;
      if (navigate(url.href)) event.preventDefault();
    });
    // Only explicitly opted-in pages call the API; never force cross-origin iframes.
    window.FORMA_OPUS_PAGE_MOTION = Object.freeze({
      navigate,
      getFamily: () => family,
      classify,
      cancel: reset,
    });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, {once:true});
  else start();
})();
