// Front view of the computer on the home page. All dimensions are in the
// virtual pixels shared by the furniture and the cabinet around the real UI.
window.makeInterior = function makeInterior(canvas) {
  const ctx = canvas.getContext('2d');
  let w, h, x, half, desk, top, glass, seed, lit, portrait;
  const black = '#190f19', umber = '#41232a', rust = '#9d5032', honey = '#ee9b55';
  const cream = '#ffdf9b', gold = '#ffc46e';
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function rect(X, Y, width, height, fill) {
    ctx.fillStyle = fill;
    ctx.fillRect(Math.round(X), Math.round(Y), Math.round(width), Math.round(height));
  }
  function line(x1, y1, x2, y2, color, size = 1) {
    const n = Math.max(1, Math.abs(x2 - x1), Math.abs(y2 - y1));
    for (let i = 0; i <= n; i++) rect(x1 + i * (x2 - x1) / n, y1 + i * (y2 - y1) / n, size, size, color);
  }
  function round(X, Y, width, height, r, fill) {
    rect(X, Y + r, width, height - r * 2, fill);
    for (let j = 0; j < r; j++) {
      const inset = r - Math.floor(Math.sqrt(r * r - (r - j - .5) ** 2));
      rect(X + inset, Y + j, width - inset * 2, 1, fill);
      rect(X + inset, Y + height - 1 - j, width - inset * 2, 1, fill);
    }
  }
  function wash(X, Y, r, fill) {
    const g = ctx.createRadialGradient(X, Y, 0, X, Y, r);
    g.addColorStop(0, fill);
    g.addColorStop(1, fill.slice(0, 7) + '00');
    rect(X - r, Y - r, 2 * r, 2 * r, g);
  }
  function gradient(a, b, colors) {
    const g = ctx.createLinearGradient(...a, ...b);
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    return g;
  }

  function layout(width, height) {
    const short = height < 550;
    const scale = Math.min(width / 318, height / (short ? 241 : 302));
    w = canvas.width = Math.round(width / scale);
    h = canvas.height = Math.round(height / scale);
    x = Math.floor(w / 2);
    half = w < 380 ? 148 : 128;
    desk = h - (short ? 51 : 100);
    top = Math.max(short ? 6 : 17, Math.round((h - 302) * .34 + (short ? 7 : 21)), desk - 410);
    const inset = half === 148 ? 13 : 19;
    glass = { x: x - half + inset, y: top + 15, width: half * 2 - 2 * inset, height: desk - top - 28 };
    portrait = top > 35 && w < 380;
    const left = x - (portrait ? 10 : half);
    const lamp = left - Math.max(35, Math.min(67, Math.round(left * .5)));
    const lampY = (portrait ? top + 35 : desk) - 89;
    function target(cx, cy, rx, ry) {
      return [cx * width / w, cy * height / h, rx * width / w, ry * height / h];
    }
    return {
      left: glass.x * width / w, top: glass.y * height / h,
      width: glass.width * width / w, height: glass.height * height / h,
      lamp: lamp > 0 && lampY > 0 && target(lamp, lampY, 35, 30),
      cat: !portrait && left > 46 && target(left - 52, desk + Math.min(48, h - desk - 20), 49, 22),
      power: target(x + half - 23, desk + 2, 9, 7),
    };
  }

  function room() {
    rect(0, 0, w, desk, gradient([0, 0], [0, desk], ['#28182a', '#713a36', '#3b2026']));
    for (let i = x % 10; i < w; i += 10) {
      rect(i, 0, 2, desk, '#ed8c4521');
      rect(i + 3, 0, 1, desk, '#25152d43');
    }
    rect(0, desk - 8, w, 8, black);
    rect(0, desk - 7, w, 1, rust);
    rect(0, desk, w, h - desk, gradient([0, desk], [0, h], ['#67302b', '#a24f2b', '#884027', '#4c2222']));
    if (lit) wash(x - half - 32, desk + 8, 138, '#ff9329cf');
    wash(x + half + 42, desk + 19, 104, '#ff794765');
    for (let j = desk; j < h; j += 22) {
      rect(0, j, w, 1, '#41171bba');
      rect(0, j + 1, w, 1, '#ffae5f58');
    }
    for (let j = 0; j < w * 2; j++) {
      rect(random() * w, desk + random() * 100, 1 + random() * 31, 1, random() < .5 ? '#4213274a' : '#ffc3602a');
    }
  }

  function cabinet() {
    const l = x - half, r = x + half, y = desk + 12, width = 2 * half;
    round(l - 11, y - 3, width + 23, 25, 10, '#2a1020ac');
    round(l + 4, y + 7, width - 5, 13, 5, black);
    round(l + 28, y + 7, width - 56, 15, 4, '#7a3a2b');
    rect(l + 32, y + 17, width - 64, 2, '#ad592e');
    rect(l + 34, y + 13, width - 68, 2, umber);
    round(l - 1, top - 2, width + 3, y - top + 15, 10, black);
    round(l, top, width, y - top + 11, 9, '#773829');
    round(l, top, width, y - top + 6, 9, gradient([l, top], [r, y], [cream, honey, '#b8653a', '#663238']));
    round(l + 2, top, width - 4, y - top + 3, 8, gradient([l, top], [r, y], ['#ffda8c', '#edab68', '#d49059', '#915039']));
    round(l + 5, top + 4, width - 11, y - top - 4, 5, gradient([l, 0], [r, 0], ['#ffcf7b', '#eab076', '#d79661', '#c27d52']));
    rect(l + 9, top, width - 18, 1, '#ffedb1');
    rect(l + 3, top + 8, 1, y - top - 14, cream);
    rect(r - 3, top + 6, 1, y - top - 9, '#e6a563');
    rect(l + 6, y, width - 12, 1, '#673132');
    for (let i = 0; i < 430; i++) {
      rect(l + 6 + random() * (width - 12), top + 3 + random() * (y - top - 4), 1, 1, random() < .6 ? '#793c261c' : '#fff19228');
    }
    for (const [offset, color] of [[8, '#ffe192'], [7, '#a75c37'], [6, '#78402e'], [4, umber], [2, black], [0, '#231414']]) {
      round(glass.x - offset, glass.y - offset, glass.width + offset * 2, glass.height + offset * 2, 9 + offset, color);
    }
    // Lower rail, recessed brightness wheels, power lamp and Spectrum badge.
    const row = desk + 3;
    round(l + 13, row - 4, 33, 9, 1, '#fff0af');
    rect(l + 13, row - 4, 33, 8, umber);
    ['#fb553d', '#ffca34', '#8aca6b', '#72ccdb'].forEach((color, i) => {
      for (let n = 0; n < 6; n++) rect(l + 19 + i * 6 - Math.floor(n / 2), row - 3 + n, 5, 1, color);
    });
    for (let i = 0; i < 14; i++) {
      rect(x - 27 + i * 4, row - 4, 2, 9, '#f3b875');
      rect(x - 28 + i * 4, row - 4, 2, 8, '#67372c');
    }
    for (const wheel of [r - 73, r - 58]) {
      round(wheel, row - 3, 12, 7, 2, '#e2a063');
      round(wheel - 1, row - 4, 12, 7, 2, umber);
      for (let j = 0; j < 4; j++) rect(wheel + 1 + 2 * j, row - 3, 1, 4, rust);
    }
    round(r - 31, row - 6, 17, 11, 2, umber);
    round(r - 30, row - 5, 14, 8, 2, '#a56045');
    rect(r - 29, row - 5, 12, 1, gold);
    rect(r - 25, row - 3, 4, 3, '#fff6a5');
    wash(r - 23, row - 1, 10, '#ffb432ac');
  }

  function keyboard() {
    const y = desk + 39;
    round(x - 107, y + 9, 199, 47, 6, '#301420b0');
    for (let i = 0; i < 51; i++) {
      const edge = Math.round(Math.min(46, i) / 4);
      const c = i === 0 ? cream : i < 3 ? gold : i < 44 ? '#ac6947' : i < 46 ? gold : i < 50 ? rust : black;
      rect(x - 91 - edge, y + i, 166 + 2 * edge, 1, c);
    }
    for (let j = 0; j < 5; j++) {
      let pos = x - 88 - j * 2;
      const keys = j === 4 ? [2, 2, 8, 2, 2, 1, 1, 1, 1] : Array(20).fill(1);
      const step = 8 + j * .2;
      let advance = 0;
      for (const [i, spaces] of keys.entries()) {
        const col = Math.round(pos + advance * step), len = Math.round((advance + spaces) * step) - Math.round(advance * step);
        const row = y + 4 + j * 8;
        const accent = (j === 0 && !i) || (j === 2 && i === 14);
        const pale = j !== 0 && (i < 14 || i > 16);
        rect(col, row, len, 8, umber);
        rect(col, row, len - 1, 7, accent ? '#b64828' : '#985338');
        rect(col, row, len - 1, 5, accent ? '#ef7131' : pale ? '#efb571' : '#ce8559');
        rect(col, row, len - 1, 1, pale ? cream : honey);
        if (spaces < 4) rect(col + 2, row + 2, spaces === 1 ? 2 : 5, 1, '#6b3727');
        advance += spaces;
      }
    }
    // Cable curves into a two-button mouse.
    for (let j = 0; j < 31; j++) {
      const f = j / 30;
      rect(x + 109 - 8 * Math.cos(f * Math.PI) + 4 * Math.sin(f * 5), desk + 21 + j, 2, 2, black);
    }
    round(x + 101, y + 15, 34, 35, 10, '#421828bd');
    round(x + 102, y + 13, 29, 35, 10, black);
    round(x + 103, y + 12, 27, 33, 10, '#b86b4a');
    round(x + 103, y + 12, 25, 30, 9, '#f1b46f');
    round(x + 105, y + 14, 13, 23, 5, '#ffcd81');
    rect(x + 115, y + 12, 1, 12, umber);
    rect(x + 103, y + 24, 25, 1, umber);
    rect(x + 104, y + 25, 23, 1, cream);
  }

  function tea(t) {
    const pos = x + half + 35, y = desk + 7;
    round(pos - 22, y + 22, 53, 12, 6, '#401421ae');
    round(pos + 10, y + 3, 18, 20, 6, umber);
    round(pos + 11, y + 4, 16, 18, 5, gold);
    round(pos + 12, y + 7, 12, 12, 4, '#76322a');
    round(pos - 18, y - 5, 36, 35, 7, black);
    round(pos - 17, y - 5, 34, 33, 7, gradient([pos - 17, 0], [pos + 17, 0], [gold, '#ef8532', '#ca5524', '#893624']));
    round(pos - 17, y - 6, 34, 10, 5, cream);
    round(pos - 15, y - 5, 30, 8, 4, honey);
    round(pos - 14, y - 3, 28, 6, 3, umber);
    rect(pos - 11, y + 1, 12, 1, '#bd6141');
    for (let i = 0; i < 6; i++) {
      rect(pos - 6 + i, y + 12 + i, 12 - 2 * i, 1, cream);
    }
    round(pos - 6, y + 9, 5, 4, 1, cream);
    round(pos + 1, y + 9, 5, 4, 1, cream);
    for (let j = 0; j < 26; j++) {
      ctx.globalAlpha = (1 - j / 26) * .72;
      rect(pos - 4 + 2 * Math.sin(j * .33 - t * 1.9), y - 9 - j, 2, 1, cream);
      rect(pos + 4 + 2 * Math.cos(j * .46 - t * 2), y - 8 - j, 1, 1, cream);
    }
    ctx.globalAlpha = 1;
  }

  function paint(time, motion, lightOn, light, ink) {
    lit = lightOn;
    seed = 275;
    room();
    if (portrait) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, w, desk);
      ctx.clip();
      ctx.translate(0, Math.min(0, top - 119));
      window.paintRoomSides(ctx, w, h, x, 10, Math.max(154, top + 35), time, motion, lit, light);
      ctx.restore();
    } else {
      window.paintRoomSides(ctx, w, h, x, half, desk, time, motion, lit, light);
    }
    cabinet();
    keyboard();
    tea(time);
    if (!lit) {
      rect(0, 0, w, h, gradient([0, 0], [w, 0], ['#110e2eba', '#180f2b91', '#200e2020']));
      wash(x, desk + 46, 85, '#f5993729');
    }
    const shade = ctx.createRadialGradient(x, h / 2, h * .33, x, h / 2, Math.hypot(x, h / 2));
    shade.addColorStop(0, '#180d1700');
    shade.addColorStop(1, '#10091886');
    rect(0, 0, w, h, shade);
    if (ink) window.printOnPaper(ctx, true);
  }
  return { layout, paint };
};
