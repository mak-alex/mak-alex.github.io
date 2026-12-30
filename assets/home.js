(() => {
  const root = document.documentElement;
  const { read, save } = window.homeSettings;
  const modeButtons = document.querySelectorAll('button[data-mode]');
  const motion = document.querySelector('#motion');
  const power = document.querySelector('#power');
  const picture = document.querySelector('#scene');
  const refs = document.querySelectorAll('.ref');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let scene;

  for (const link of document.querySelectorAll('nav a')) {
    if (location.protocol === 'file:') link.href += 'index.html';
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      save('language', link.lang);
      if (link.lang === root.lang) event.preventDefault();
    });
  }

  // In static HTML the notes are always readable and have direct anchors.
  function toggleNote(id) {
    for (const link of refs) {
      const open = link.hash === id;
      link.setAttribute('aria-expanded', String(open));
      document.getElementById(link.hash.slice(1)).hidden = !open;
    }
  }
  for (const link of refs) {
    link.setAttribute('aria-controls', link.hash.slice(1));
    link.addEventListener('click', event => {
      event.preventDefault();
      toggleNote(link.getAttribute('aria-expanded') === 'true' ? '' : link.hash);
    });
  }
  toggleNote(location.hash);
  window.addEventListener('hashchange', () => toggleNote(location.hash));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') toggleNote('');
  });

  function applyDisplay() {
    const ink = root.dataset.mode === 'ink';
    const animate = root.dataset.motion === 'on';
    for (const button of modeButtons) {
      button.setAttribute('aria-pressed', String(button.dataset.mode === root.dataset.mode));
    }
    motion.title = animate ? motion.dataset.stop : motion.dataset.start;
    motion.setAttribute('aria-label', motion.title);
    power.disabled = !animate;
    if (!animate || ink) root.classList.remove('starting', 'restarting');
    document.querySelector('meta[name=theme-color]').content = ink ? '#f0ecdf' : '#181512';
    scene?.update({ ink, motion: animate });
  }

  function startup(replay) {
    if (root.dataset.motion !== 'on') return;
    root.classList.remove('starting', 'restarting');
    const screen = document.querySelector('.screen');
    const center = innerHeight / 2 - screen.getBoundingClientRect().top;
    screen.style.setProperty('--axis', center + 'px');
    root.classList.add(replay ? 'restarting' : 'starting');
  }
  document.querySelector('.beam').addEventListener('animationend', () => {
    root.classList.remove('starting', 'restarting');
  });
  power.addEventListener('click', () => startup(true));
  for (const button of modeButtons) {
    button.addEventListener('click', () => {
      if (button.dataset.mode === root.dataset.mode) return;
      root.dataset.mode = button.dataset.mode;
      save('mode', root.dataset.mode);
      applyDisplay();
      if (root.dataset.mode === 'crt') startup(false);
    });
  }
  motion.addEventListener('click', () => {
    root.dataset.motion = root.dataset.motion === 'on' ? 'off' : 'on';
    save('motion', root.dataset.motion);
    applyDisplay();
  });
  reduce.addEventListener('change', event => {
    if (event.matches) {
      root.dataset.motion = 'off';
    } else {
      root.dataset.motion = read('motion') || 'on';
    }
    applyDisplay();
  });

  const clock = document.querySelector('time');
  const almaty = new Intl.DateTimeFormat(root.lang, {
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Almaty',
  });
  function tick() {
    const now = new Date();
    clock.dateTime = now.toISOString();
    clock.textContent = almaty.format(now);
    setTimeout(tick, 60050 - now.getTime() % 60000);
  }
  tick();
  document.querySelector('.controls').hidden = false;
  applyDisplay();
  if (window.createAlmatyScene && picture.querySelector('canvas').getContext('2d', { willReadFrequently: true })) {
    scene = window.createAlmatyScene(picture.querySelector('canvas'), ...document.querySelectorAll('article canvas'));
    applyDisplay();
    picture.addEventListener('click', () => {
      picture.setAttribute('aria-pressed', String(scene.surprise()));
    });
    root.classList.add('illustrated');
    picture.hidden = false;
    document.querySelector('.fallback').hidden = true;
  }
})();
