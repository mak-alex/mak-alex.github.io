(() => {
  const root = document.documentElement;
  const { read, save } = window.homeSettings;
  const modeButtons = document.querySelectorAll('button[data-mode]');
  const motion = document.querySelector('#motion');
  const power = document.querySelector('#power');
  const smaller = document.querySelector('#smaller');
  const larger = document.querySelector('#larger');
  const picture = document.querySelector('#scene');
  const picker = document.querySelector('.sky-picker');
  const welcome = document.querySelector('.welcome');
  const description = document.querySelector('#scene-description');
  const refs = document.querySelectorAll('.ref');
  const greetings = new Map();
  for (const option of picker.querySelectorAll('[data-note]')) {
    const text = document.createElement('span');
    text.textContent = option.dataset.note;
    welcome.querySelector('span').append(text);
    greetings.set(option.dataset.sky, text);
  }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let scene, light, syncRoom;
  let preview = 'live';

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
    scene?.update({ ink, motion: animate, light });
    syncRoom?.(light, roomTime());
  }

  function updateTypeControls() {
    smaller.disabled = root.dataset.size === '-1';
    larger.disabled = root.dataset.size === '2';
  }

  function resizeText(step) {
    root.dataset.size = Number(root.dataset.size) + step;
    save('size', root.dataset.size);
    updateTypeControls();
  }
  updateTypeControls();
  smaller.addEventListener('click', () => resizeText(-1));
  larger.addEventListener('click', () => resizeText(1));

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
  // A preview represents a season-specific moment, not the current clock time.
  function roomTime() {
    return preview === 'live' ? clock.textContent : picker.querySelector('[aria-pressed=true]').title;
  }
  const almaty = new Intl.DateTimeFormat(root.lang, {
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Almaty',
  });
  function updateLight(now) {
    if (!window.almatyLight || !window.almatySun) return;
    const previous = light;
    light = window.almatyLight(now, preview);
    if (light.phase !== previous?.phase) {
      const source = picker.querySelector('[data-sky="' + light.phase + '"]');
      for (const [id, text] of greetings) text.style.visibility = id === light.phase ? 'visible' : 'hidden';
      welcome.hidden = false;
      description.textContent = source.dataset.view;
    }
    if (scene) applyDisplay();
  }
  let nextMinute;
  function tick() {
    clearTimeout(nextMinute);
    const now = new Date();
    clock.dateTime = now.toISOString();
    clock.textContent = almaty.format(now);
    if (preview === 'live') updateLight(now);
    nextMinute = setTimeout(tick, 60050 - now.getTime() % 60000);
  }
  tick();
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) tick();
  });
  window.addEventListener('pageshow', event => { if (event.persisted) tick(); });
  document.querySelector('.controls').hidden = false;
  applyDisplay();
  if (light && window.createAlmatyScene && picture.querySelector('canvas').getContext('2d', { willReadFrequently: true })) {
    scene = window.createAlmatyScene(picture.querySelector('canvas'), ...document.querySelectorAll('article canvas'));
    applyDisplay();
    const heart = welcome.querySelector('button');
    heart.addEventListener('click', () => {
      const on = scene.surprise();
      heart.setAttribute('aria-pressed', String(on));
      welcome.classList.toggle('lit', on);
    });
    picker.addEventListener('click', event => {
      const option = event.target.closest('[data-sky]');
      if (!option) return;
      preview = option.dataset.sky;
      for (const button of picker.querySelectorAll('button')) {
        button.setAttribute('aria-pressed', String(button === option));
      }
      updateLight(new Date());
    });
    picker.hidden = false;
    root.classList.add('illustrated');
    picture.hidden = false;
    document.querySelector('.fallback').hidden = true;
    syncRoom = window.connectRoom(picture, light, roomTime());
  }
})();
