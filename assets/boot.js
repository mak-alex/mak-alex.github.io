// Run before the first paint so the reader's screen mode never flashes.
(() => {
  const root = document.documentElement;
  const settings = {
    read(key) {
      try { return localStorage.getItem('mak-alex.' + key); } catch { return null; }
    },
    save(key, value) {
      try { localStorage.setItem('mak-alex.' + key, value); } catch { /* Private browsing. */ }
    },
  };
  window.homeSettings = settings;
  if (root.dataset.entry === 'true') {
    const languages = [settings.read('language'), ...(navigator.languages || [navigator.language])];
    const locale = languages.map(id => id?.split('-')[0]).find(id => ['ru', 'kk', 'en'].includes(id));
    if (locale === 'ru' || locale === 'kk') {
      const page = location.protocol === 'file:' ? 'index.html' : '';
      location.replace('./' + locale + '/' + page + location.search + location.hash);
      return;
    }
  }
  root.dataset.mode = settings.read('mode') === 'ink' ? 'ink' : 'crt';
  root.dataset.size = Math.min(2, Math.max(-1, parseInt(settings.read('size'), 10) || 0));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.dataset.motion = reduce ? 'off' : settings.read('motion') || 'on';
  if (root.dataset.mode === 'crt' && root.dataset.motion === 'on') root.classList.add('starting');
})();
