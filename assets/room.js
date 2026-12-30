window.connectRoom = function connectRoom(picture, light, timeLabel) {
  const dialog = document.querySelector('#room');
  const stage = dialog.querySelector('.interior');
  const tube = dialog.querySelector('#tube');
  const desktop = dialog.querySelector('.desktop');
  const leave = dialog.querySelector('.leave');
  const approach = dialog.querySelector('.approach');
  const small = picture.querySelector('canvas');
  const interior = window.makeInterior(dialog.querySelector('#furniture'));
  const copy = JSON.parse(document.querySelector('#stories').textContent);
  const projects = document.querySelectorAll('.projects article');
  const shelf = document.querySelector('.bookshelf');
  const stories = [...shelf.querySelectorAll('a')];
  const controls = document.querySelector('.controls');
  const typeSize = controls.querySelector('.type-size');
  let trigger = picture, viaStory = false;
  let lampOn = true;
  const lamp = hotspot(copy.light, () => {
    lampOn = !lampOn;
    lamp.setAttribute('aria-pressed', String(lampOn));
    paint();
  });
  lamp.setAttribute('aria-pressed', 'true');
  const power = hotspot(copy.exit, exit);
  const cat = hotspot(copy.cat, () => {
    const heart = element('span', 'cat-heart', '♥');
    heart.setAttribute('aria-hidden', 'true');
    cat.replaceChildren(heart);
    if (motion()) heart.animate([
      { transform: 'translateY(30%) scale(.5)', opacity: 0 },
      { transform: 'translateY(-25%)', opacity: 1, offset: .2 },
      { transform: 'translateY(-140%)', opacity: 0 },
    ], { duration: 1700, fill: 'both' });
    setTimeout(() => heart.remove(), 1700);
  });
  let glass, destination, zoom, pose = 0, timer, seconds = 0;
  let view = 'home', book = 0, page = 0, fromShelf = false;
  const ink = () => document.documentElement.dataset.mode === 'ink';
  const allowTransitions = () => document.documentElement.dataset.motion === 'on';
  const motion = () => allowTransitions() && !ink();

  function paint() {
    interior.paint(seconds, motion(), lampOn, light, ink());
  }

  const clock = element('span', 'room-clock', timeLabel);
  clock.setAttribute('aria-live', 'off');
  function syncRoom(outside, label) {
    light = outside;
    clock.textContent = label;
    if (dialog.open) paint();
  }

  function element(tag, className, text) {
    const item = document.createElement(tag);
    item.className = className;
    if (text) item.textContent = text;
    return item;
  }

  function button(label, fn, className = '') {
    const item = element('button', className, label);
    item.type = 'button';
    item.addEventListener('click', fn);
    return item;
  }

  function hotspot(label, fn) {
    const node = button('', fn, 'hotspot');
    node.setAttribute('aria-label', label);
    node.title = label;
    stage.append(node);
    return node;
  }

  function shortcut(i, next, subtitle) {
    const item = button('', () => {
      fromShelf = false;
      if (next === 'reader') page = 0;
      show(next);
    }, 'shortcut');
    const icon = element('canvas', '');
    icon.width = icon.height = 26;
    icon.setAttribute('aria-hidden', 'true');
    icon.getContext('2d').drawImage(projects[i].querySelector('canvas'), 0, 0);
    item.append(icon, element('b', '', projects[i].querySelector('a').textContent), element('small', '', subtitle));
    return item;
  }

  function show(next, focus = true) {
    view = next;
    if (next !== 'reader' && !controls.contains(typeSize)) controls.append(typeSize);
    const hash = next === 'reader' ? stories[book].hash : '#1998';
    if (location.hash !== hash) history.replaceState(history.state, '', hash);
    const bar = element('div', 'terminal-bar');
    const content = element('div', 'terminal-content');
    desktop.dataset.view = next;
    desktop.replaceChildren(bar, content);
    desktop.scrollTop = 0;
    if (next === 'home') {
      const title = element('span', '', copy.room + ' · ');
      title.append(clock);
      bar.append(element('span', '', '>_'), title);
      const menu = element('div', 'shortcuts');
      menu.append(shortcut(0, 'library', copy.shelf), shortcut(1, 'reader', copy.reader));
      const greeting = element('div', 'tea', copy.welcome);
      greeting.append(element('p', 'prompt', copy.start));
      content.append(greeting, menu);
    } else {
      const project = projects[next === 'library' ? 0 : 1].querySelector('a');
      const link = element('a', 'project-site', project.textContent + ' ↗');
      link.href = project.href;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.title = copy.project;
      bar.append(button('← ' + copy.back, goBack));
      if (next === 'reader' && ink()) bar.append(typeSize);
      bar.append(link);
      if (next === 'library') {
        content.append(element('p', 'shelf-intro', copy.libraryIntro));
        copy.books.forEach(({ title }, i) => {
          const file = button('', () => {
            book = i;
            page = 0;
            fromShelf = true;
            show('reader');
          }, 'file');
          file.append(element('span', 'number', '0' + (i + 1)), element('b', '', title), element('span', '', '↵'));
          content.append(file);
        });
      } else {
        readStory(content);
      }
    }
    if (focus) desktop.querySelector('button').focus({ preventScroll: true });
  }

  function readStory(content) {
    const story = copy.books[book];
    const paper = element('div', 'paper');
    const lines = element('p', 'story');
    const note = element('p', 'margin-note', '¹ ' + story.note);
    note.id = 'story-note';
    note.hidden = true;
    if (page === 0) {
      const [before, word, after] = story.first.split(/\[([^\]]+)\]/);
      const ref = button(word + '¹', () => {
        note.hidden = !note.hidden;
        ref.setAttribute('aria-expanded', String(!note.hidden));
        if (!note.hidden) note.scrollIntoView({ block: 'nearest' });
      }, 'footnote');
      ref.setAttribute('aria-controls', note.id);
      ref.setAttribute('aria-expanded', 'false');
      ref.title = copy.note;
      lines.append(before, ref, after);
    } else {
      lines.textContent = story.second;
    }
    paper.append(element('h3', '', story.title), lines, note);
    const turn = element('div', 'turn');
    const flip = button(page ? '← ' + copy.prev : copy.next + ' →', flipPage);
    turn.append(button('☰ ' + copy.shelf, () => show('library')), element('span', '', (page + 1) + '/2'), flip);
    if (!page) content.append(element('p', 'ink-intro', copy.inkIntro));
    content.append(paper);
    if (page) content.append(shareLink(stories[book].hash));
    desktop.append(turn);
  }

  function shareLink(hash) {
    const url = new URL(hash, document.querySelector('link[rel=canonical]').href).href;
    const share = button(copy.copyStory, async () => {
      try {
        await navigator.clipboard.writeText(url);
        share.textContent = '✓ ' + copy.copied;
      } catch {
        // Browsers can deny clipboard access. Leave the address selectable.
        const field = element('input', 'story-url');
        field.value = url;
        field.readOnly = true;
        field.setAttribute('aria-label', copy.copyStory);
        field.addEventListener('click', () => field.select());
        share.replaceWith(field);
        field.focus();
        field.select();
      }
    }, 'share-story');
    return share;
  }

  function flipPage() {
    page = 1 - page;
    show('reader', false);
    desktop.querySelector('.turn button:last-child').focus({ preventScroll: true });
  }

  function goBack() {
    show(view === 'reader' && fromShelf ? 'library' : 'home');
  }

  function place(node, left, top, width, height) {
    Object.assign(node.style, {
      left: left + 'px', top: top + 'px', width: width + 'px', height: height + 'px',
    });
  }

  // Match the glass at (49, 56) in the little illustration to the glass of
  // the full-size monitor. Both layers travel along the same optical axis.
  function measure() {
    const width = dialog.clientWidth, height = dialog.clientHeight;
    glass = interior.layout(width, height);
    place(tube, glass.left, glass.top, glass.width, glass.height);
    for (const [node, bounds] of [[power, glass.power], [lamp, glass.lamp], [cat, glass.cat]]) {
      node.hidden = !bounds;
      if (!bounds) continue;
      const [x, y, rx, ry] = bounds;
      const dx = Math.max(18, rx), dy = Math.max(18, ry);
      place(node, x - dx, y - dy, dx * 2, dy * 2);
    }
    const rect = small.getBoundingClientRect();
    const xs = rect.width / small.width, ys = rect.height / small.height;
    const px = glass.width / 56, py = glass.height / 37;
    const cx = glass.left + glass.width / 2, cy = glass.top + glass.height / 2;
    destination = { dx: rect.left + xs * 77 - cx, dy: rect.top + ys * 74.5 - cy, sx: xs / px, sy: ys / py };
    place(approach, cx - 77 * px, cy - 74.5 * py, px * small.width, py * small.height);
    approach.style.transformOrigin = (77 * px) + 'px ' + (74.5 * py) + 'px';
    stage.style.transformOrigin = cx + 'px ' + cy + 'px';
    paint();
  }

  function smooth(value) {
    const t = Math.min(1, Math.max(0, value));
    return t * t * (3 - 2 * t);
  }

  function camera(value) {
    pose = value;
    if (viaStory) {
      dialog.style.opacity = smooth(value);
      stage.style.transform = 'scale(' + (.94 + .06 * smooth(value)) + ')';
      return;
    }
    const { dx, dy, sx, sy } = destination;
    const distance = 1 - smooth(value);
    const move = 'translate(' + distance * dx + 'px,' + distance * dy + 'px) ' +
      'scale(' + Math.pow(sx, distance) + ',' + Math.pow(sy, distance) + ')';
    approach.style.transform = move;
    stage.style.transform = distance ? move + ' perspective(2000px) rotateY(' + (-11 * distance) + 'deg)' : '';
    // The desk recedes from the outside in. Keep the old glowing prompt
    // registered over the glass until the room around it has come into focus.
    const reveal = smooth((value - .12) / .38);
    const vignette = smooth((value - .42) / .54);
    const edge = 44 + 101 * vignette;
    const rim = 88 + 410 * (1 - smooth((value - .03) / .39));
    stage.style.opacity = reveal;
    stage.style.maskImage = value === 1 ? '' :
      'radial-gradient(ellipse 50% 50%, black ' + edge + '%, transparent ' + (edge + 49) + '%)';
    approach.style.maskImage = 'radial-gradient(ellipse 14.6% 12.76% at 40.1% 51.38%, black ' +
      (rim - 26) + '%, transparent ' + (rim + 24) + '%)';
    approach.style.opacity = 1 - smooth((value - .55) / .23);
    desktop.style.opacity = smooth((value - .65) / .31);
    leave.style.opacity = smooth((value - .73) / .27);
    dialog.style.backgroundColor = 'rgba(' + (ink() ? '240,236,223,' : '19,11,17,') + smooth(value / .44) + ')';
  }

  function travel(inward) {
    cancelAnimationFrame(zoom);
    const start = performance.now(), origin = pose;
    const target = inward ? 1 : 0;
    const duration = allowTransitions() ? (viaStory ? 340 : inward ? 1550 : 1100) * Math.abs(target - origin) : 0;
    approach.hidden = viaStory;
    stage.inert = true;
    function animate(now) {
      const p = duration ? Math.min(1, Math.max(0, (now - start) / duration)) : 1;
      camera(origin + (target - origin) * p);
      if (p < 1) {
        zoom = requestAnimationFrame(animate);
      } else if (inward) {
        approach.hidden = true;
        stage.inert = false;
      } else {
        clearInterval(timer);
        if (!controls.contains(typeSize)) controls.append(typeSize);
        dialog.close();
        trigger.focus({ preventScroll: true });
      }
    }
    animate(start);
  }

  function open(index, source) {
    trigger = source || picture;
    viaStory = index >= 0;
    if (viaStory) {
      book = index;
      page = 0;
      fromShelf = true;
    }
    clearInterval(timer);
    document.documentElement.classList.remove('starting', 'restarting');
    approach.getContext('2d').drawImage(small, 0, 0);
    dialog.style.opacity = '';
    if (!dialog.open) dialog.showModal();
    show(viaStory ? 'reader' : 'home', false);
    measure();
    if (viaStory) {
      dialog.style.backgroundColor = 'transparent';
      stage.style.opacity = desktop.style.opacity = leave.style.opacity = 1;
      stage.style.maskImage = '';
      pose = 0;
    }
    travel(true);
    if (motion()) {
      timer = setInterval(() => {
        if (document.hidden || !motion()) return;
        seconds += .125;
        paint();
      }, 125);
    }
  }

  function exit() {
    if (history.state?.almatyRoom) history.back();
    else {
      history.replaceState(null, '', location.pathname + location.search);
      travel(false);
    }
  }
  function visit(event) {
    const source = event.currentTarget;
    const index = stories.indexOf(source);
    if (index >= 0 && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)) return;
    event.preventDefault();
    history.pushState({ almatyRoom: true }, '', source.hash || '#1998');
    open(index, source);
  }
  stories.forEach(link => link.addEventListener('click', visit));
  shelf.hidden = false;
  picture.addEventListener('click', visit);
  const door = document.querySelector('.enter-room');
  door.addEventListener('click', visit);
  door.hidden = false;
  leave.addEventListener('click', exit);
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    exit();
  });
  dialog.addEventListener('keydown', event => {
    if (view === 'reader' && event.target.tagName !== 'INPUT' &&
        event.key === (page ? 'ArrowLeft' : 'ArrowRight')) flipPage();
  });
  window.addEventListener('resize', () => {
    if (dialog.open) measure();
  });
  function route() {
    const index = stories.findIndex(link => link.hash === location.hash);
    if (index >= 0 || location.hash === '#1998') open(index);
    else if (dialog.open) travel(false);
  }
  window.addEventListener('popstate', route);
  route();
  return syncRoom;
};
