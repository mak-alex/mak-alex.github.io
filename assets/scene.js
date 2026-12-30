// Dither the finished colour layers together, so there are no seams between
// the sky, furniture and computer.
window.printOnPaper = function printOnPaper(brush, interior = false) {
  const { width, height } = brush.canvas;
  const pixels = brush.getImageData(0, 0, width, height);
  const p = pixels.data;
  // Keep extra midtones in the darker full-size room.
  const levels = interior ? 7 : 4;
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  for (let i = 0; i < p.length; i += 4) {
    const x = (i / 4) % width;
    const y = Math.floor(i / 4 / width);
    const luminance = (p[i] * 0.3 + p[i + 1] * 0.59 + p[i + 2] * 0.11) / 242;
    const level = Math.floor(levels * (interior ? Math.pow(luminance, .81) : luminance) + bayer[(x % 4) + 4 * (y % 4)] / 16);
    const v = Math.min(1, level / levels);
    p[i] = 34 + 206 * v;
    p[i + 1] = 33 + 203 * v;
    p[i + 2] = 29 + 194 * v;
  }
  brush.putImageData(pixels, 0, 0);
};

// Original pixel art for the home page. Only the live details change between frames.
window.createAlmatyScene = function createAlmatyScene(scene, booksCanvas, readerCanvas) {
  "use strict";

  let ink;
  let motion = false;
  let heart = false;
  let visible = true;
  let timer = null;
  let time = 0;
  let destroyed = false;
  let lightState;
  let palette;
  const landscapeMask = windowMask();
  let houseLights = [];

  // Keep the original desk coordinates and give the skyline extra headroom.
  const headroom = 14;
  const background = document.createElement("canvas");
  const landscape = document.createElement("canvas");
  const desk = document.createElement("canvas");
  for (const layer of [background, landscape, desk, scene]) {
    layer.width = 192;
    layer.height = 131 + headroom;
  }
  const screen = scene.getContext("2d", { willReadFrequently: true });
  screen.translate(0, headroom);

  // The seed keeps stars, lights and wood grain in place when the theme changes.
  let brush;
  let seed = 91;
  function noise() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  // These primitives snap to the physical pixels of the 192 × 131 artwork.
  function box(x, y, w, h, col) {
    brush.fillStyle = col;
    brush.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function dot(x, y, color) {
    box(x, y, 1, 1, color);
  }

  function stroke(x, y, X, Y, color, bold = 1) {
    const n = Math.max(1, Math.abs(x - X), Math.abs(y - Y));
    for (let i = 0; i <= n; i++) box(x + ((X - x) * i) / n, y + ((Y - y) * i) / n, bold, bold, color);
  }

  // Fill one scan line at a time to keep mountain ridges free of anti-aliasing.
  function poly(color, ...points) {
    let lower = 200,
      upper = 0;
    for (let i = 1; i < points.length; i += 2) {
      lower = Math.min(lower, points[i]);
      upper = Math.max(upper, points[i]);
    }
    for (let y = lower; y < upper; y++) {
      const cuts = [];
      for (let i = 0, j = points.length - 2; i < points.length; j = i, i += 2) {
        const a = points[i + 1],
          b = points[j + 1];
        if ((a <= y && b > y) || (a > y && b <= y)) cuts.push(Math.round(points[i] + ((points[j] - points[i]) * (y - a)) / (b - a)));
      }
      cuts.sort((a, b) => a - b);
      for (let i = 0; i < cuts.length; i += 2) box(cuts[i], y, cuts[i + 1] - cuts[i], 1, color);
    }
  }

  function bevel(x, y, w, h, r, color) {
    box(x + r, y, w - 2 * r, h, color);
    box(x, y + r, w, h - 2 * r, color);
    if (r > 1) box(x + 1, y + 1, w - 2, h - 2, color);
    if (r > 3) {
      box(x + 2, y, w - 4, h, color);
      box(x, y + 2, w, h - 4, color);
    }
  }

  function aura(x, y, r, col) {
    const g = brush.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(1, col.slice(0, 7) + "00");
    box(x - r, y - r, r * 2, r * 2, g);
  }
  const black = "#120f14",
    plum = "#3b2730",
    wood = "#995032",
    ochre = "#d77a3b",
    light = "#ffd693",
    cream = "#fff2c2";

  const stars = [
    [42, 19],
    [75, 23],
    [103, 9],
    [151, 25],
    [168, 9]
  ];
  const wisps = [
    [29, 17, 24], [63, 5, 22], [98, 26, 20], [118, 33, 14], [147, 18, 15],
    [159, 36, 25], [136, 41, 22], [112, 47, 22], [26, 52, 32], [10, 57, 27]
  ];

  function sky() {
    const { night, day, sunX, sunY } = lightState;
    const gradient = brush.createLinearGradient(0, -14, 0, 70);
    gradient.addColorStop(0, palette.zenith);
    gradient.addColorStop(.44, palette.middle);
    gradient.addColorStop(.76, palette.horizon);
    gradient.addColorStop(1, palette.low);
    box(0, -14, 192, 111, gradient);

    brush.globalAlpha = night;
    aura(125, 12, 27, "#96c0f533");
    for (let i = 0; i < 146; i++) {
      const x = 9 + noise() * 171,
        y = -9 + noise() * 56;
      const bright = noise() < 0.22;
      if ((x - 125) ** 2 + (y - 11) ** 2 > 116) dot(x, y, bright ? "#ffe1ad" : "#cee5ff73");
    }
    for (const [x, y] of stars) {
      box(x - 1, y, 3, 1, "#ffc681");
      box(x, y - 2, 1, 5, "#fbd091");
      dot(x, y, cream);
    }
    aura(125, 11, 26, "#ffb76150");
    for (let j = -10; j <= 10; j++) {
      for (let i = -10; i <= 10; i++) {
        if (i * i + j * j <= 99 && (i - 4) ** 2 + (j + 4) ** 2 > 83) {
          dot(125 + i, 11 + j, j > 6 ? "#ffbd63" : light);
        }
      }
    }
    if (night < 1) {
      brush.globalAlpha = 1 - night;
      aura(sunX, sunY, 55, "#ffb147ad");
      aura(sunX, sunY, 25, "#ffee89dc");
      const radius = Math.round(11 - 4 * day);
      for (let y = -radius; y <= radius; y++) {
        const dx = Math.round(Math.sqrt(radius * radius - y * y));
        box(sunX - dx, sunY + y, 2 * dx + 1, 1, y > radius * .42 ? "#ffe488" : "#fffbc7");
      }
    }
    brush.globalAlpha = 1;
  }

  function clouds() {
    for (const [x, y, w] of wisps) {
      const shift = (x + time * (y < 24 ? .64 : .34) + 40) % 244 - 40;
      const h = Math.round((3 + (x % 4)) * lightState.day);
      brush.globalAlpha = .82 - .58 * lightState.night;
      box(shift, y, w, 1, palette.cloudBase);
      box(shift + 4, y - 1 - h, w * .62, 1 + h, palette.cloud);
      box(shift + 6, y - 2 - h, w * .3, 2 + h, palette.cloud);
      box(shift - 4, y + 2, w * .26, 1, palette.cloud);
      if (h) {
        box(shift + 2, y - 2, w * .84, 2, palette.cloud);
        box(shift + 8, y - 3 - h, w * .15, 2, palette.cloud);
      }
    }
    brush.globalAlpha = 1;
  }

  function flight() {
    const { night } = lightState;
    if (night > 0) {
      for (const [x, y] of stars) {
        const twinkle = Math.sin(time * 1.9 + x);
        if (twinkle > 0.5) {
          brush.globalAlpha = (twinkle - .5) * night;
          box(x - 2, y, 5, 1, light);
          box(x, y - 3, 1, 7, light);
        }
      }
      // A brief streak, with long quiet intervals between appearances.
      const progress = (time + 18) % 27;
      if (motion && progress < 1.4) {
        const x = 99 - progress * 41, y = 1 + progress * 16;
        for (let i = 0; i < 16; i++) {
          brush.globalAlpha = night * (1 - i / 16) * Math.sin(progress / 1.4 * Math.PI);
          dot(x + i, y - i * .4, "#fff8d5");
        }
      }
    }
    brush.globalAlpha = 1 - night;
    for (const [dx, dy] of [[0, 0], [-9, -4], [-17, 1]]) {
      const x = (time * 3.6 + 154 + dx) % 232 - 13;
      const y = 13 + dy + Math.round(Math.sin(time * .65 + dy) * 2);
      const wing = Math.round(Math.sin(time * 5 + dx));
      dot(x, y, palette.hill);
      for (const s of [-1, 1]) {
        dot(x + s, y - 1, palette.hill);
        dot(x + 2 * s, y - 1 - wing, palette.hill);
      }
    }
    brush.globalAlpha = 1;
  }

  function mountains() {
    // Snow and shadow alternate across the mountain ridges.
    poly(palette.far,
      0, 63, 27, 45, 42, 54, 64, 31, 82, 44, 98, 30, 124, 55, 135, 47,
      144, 52, 170, 41, 191, 57, 192, 96, 0, 95
    );
    poly(palette.crag, 80, 45, 98, 30, 94, 37, 96, 37, 90, 42, 90, 39, 87, 42, 85, 41);
    poly(palette.ridge,
      0, 63, 15, 52, 23, 55, 37, 40, 60, 65, 66, 63, 88, 43, 97, 47,
      107, 37, 114, 44, 118, 43, 124, 50, 128, 49, 138, 60, 153, 43, 163, 51,
      173, 47, 192, 67, 192, 100, 0, 99
    );
    poly(palette.snow,
      81, 53, 88, 43, 92, 45, 97, 47, 107, 37, 114, 44, 117, 44, 113, 47,
      110, 44, 109, 47, 106, 42, 104, 47, 100, 52, 100, 48, 96, 50, 94, 49,
      92, 53, 93, 48
    );
    poly(palette.snowcap, 96, 47, 107, 37, 105, 42, 104, 41, 101, 46, 101, 44);
    poly(palette.crag, 109, 47, 117, 43, 125, 51, 126, 53, 118, 47, 116, 50, 114, 48, 109, 56);
    poly(palette.rock,
      93, 76, 116, 52, 120, 53, 128, 43, 133, 47, 146, 32, 150, 38, 152, 37,
      158, 45, 161, 46, 169, 57, 176, 54, 192, 69, 192, 100, 93, 99
    );
    poly(palette.shadow,
      99, 73, 116, 52, 120, 53, 128, 43, 132, 47, 145, 33, 139, 47, 131, 54,
      132, 50, 127, 54, 123, 52, 119, 59, 117, 56, 110, 68
    );
    poly(palette.snow,
      112, 57, 116, 51, 120, 53, 128, 43, 132, 47, 146, 32, 145, 39, 142, 41,
      139, 48, 136, 50, 138, 45, 134, 47, 130, 50, 128, 46, 126, 51, 125, 50,
      121, 55, 118, 54
    );
    poly(palette.snowcap, 133, 46, 146, 32, 144, 38, 142, 38, 142, 40, 139, 41, 139, 43, 137, 43);
    poly(palette.shadow,
      146, 33, 149, 39, 152, 37, 154, 43, 157, 45, 158, 50, 152, 44, 154, 52,
      147, 40, 144, 43
    );
    poly(palette.crag,
      116, 68, 137, 53, 140, 52, 146, 45, 143, 54, 139, 56, 137, 59, 136, 56,
      130, 62, 126, 62
    );
    poly(palette.slope,
      96, 75, 116, 63, 122, 66, 130, 60, 133, 61, 141, 58, 154, 63, 166, 55,
      192, 76, 192, 95, 92, 97
    );
    poly(palette.hill,
      0, 74, 15, 64, 29, 69, 64, 58, 82, 72, 115, 68, 134, 72, 148, 66,
      162, 60, 172, 57, 185, 63, 192, 67, 192, 100, 0, 100
    );

    // The television tower on Kok Tobe and the lit windows below.
    box(168, 24, 1, 36, plum);
    box(167, 40, 3, 18, "#34212b");
    box(166, 36, 5, 7, "#2d2029");
    box(165, 38, 7, 1, black);
    box(165, 41, 7, 1, plum);
    box(166, 37, 3, 1, ochre);
    box(166, 40, 2, 1, ochre);
    box(168, 30, 1, 2, light);
    dot(168, 24, "#ff906a");
    dot(169, 48, light);
    poly("#251d2c", 165, 61, 168, 45, 172, 61);
    stroke(166, 56, 167, 47, "#b16e67");
    houseLights = [];
    brush.globalAlpha = .25 + lightState.lamps * .75;
    for (let i = 0; i < 93; i++) dot(100 + noise() * 82, 68 + noise() * 12, noise() < 0.43 ? palette.glass : light);
    brush.globalAlpha = 1;
    for (let j = 0; j < 3; j++) {
      for (let x = 0; x < 192; ) {
        const y = Math.floor(71 + j * 7 + noise() * 9),
          w = Math.floor(noise() * 8) + 3;
        box(x, y, w, 98 - y, [palette.houses, palette.roofs, palette.street][j]);
        if (noise() > 0.5) box(x + 2, y - 2, 1, 2, palette.hill);
        for (let a = x + 1; a < x + w - 1; a += 2) {
          for (let b = y + 1; b < 98; b += 3) {
            const threshold = noise();
            if (threshold < .48) continue;
            const warm = noise() < .46;
            dot(a, b, palette.glass + "72");
            brush.globalAlpha = Math.min(1, Math.max(0, (lightState.lamps - (1 - threshold) * 1.55) * 7));
            dot(a, b, warm ? ochre : light);
            brush.globalAlpha = 1;
            if (a > 119 && a < 171 && b < 83 && noise() > .62) houseLights.push([a, b]);
          }
        }
        x += w + 1;
      }
    }
    for (const [x, y, r] of [
      [10, 74, 4],
      [17, 65, 6],
      [180, 65, 5],
      [186, 82, 3],
      [174, 76, 4],
      [118, 67, 4]
    ]) {
      box(x, y, 1, 101 - y, palette.pine);
      for (let a = 1; a < 6; a++) {
        const n = Math.round(a * r * 0.21);
        poly(palette.pine, x - n, y + a * 4 + 3, x, y + (a - 1) * 4, x + n + 1, y + a * 4 + 3);
      }
    }
    stroke(102, 72, 166, 51, "#211c27a0");
    stroke(166, 50, 166, 57, palette.hill);
    bevel(161, 54, 10, 4, 1, palette.hill);
    box(163, 55, 4, 1, light);
  }

  function cableCar() {
    const x = Math.round(136 + Math.sin(time * .105) * 27);
    const y = Math.round(72 - (x - 102) * 21 / 64);
    box(x, y, 1, 4, black);
    box(x - 1, y, 3, 1, black);
    bevel(x - 5, y + 3, 11, 8, 2, black);
    bevel(x - 4, y + 4, 9, 6, 1, "#e05533");
    box(x - 3, y + 5, 3, 2, light);
    box(x + 1, y + 5, 3, 2, light);
    box(x - 3, y + 9, 6, 1, "#8b3432");
  }

  // A soft edge around the window, kept off the desk and CRT.
  function windowMask() {
    const mask = document.createElement("canvas");
    mask.width = 192;
    mask.height = 145;
    const ctx = mask.getContext("2d");
    const haze = ctx.createLinearGradient(0, 0, 192, 0);
    for (const [p, alpha] of [[0, 0], [.06, .01], [.15, .68], [.27, 1], [.78, 1], [.88, .94], [.97, .08], [1, 0]]) {
      haze.addColorStop(p, "rgba(0,0,0," + alpha + ")");
    }
    ctx.fillStyle = haze;
    ctx.fillRect(0, 0, 192, 145);
    ctx.globalCompositeOperation = "destination-in";
    const top = ctx.createLinearGradient(0, 0, 0, 145);
    for (const [p, alpha] of [[0, 0], [.06, .38], [.15, .98], [.32, 1], [.71, 1], [.79, 0]]) {
      top.addColorStop(p, "rgba(0,0,0," + alpha + ")");
    }
    ctx.fillStyle = top;
    ctx.fillRect(0, 0, 192, 145);
    return mask;
  }

  function table() {
    poly("#472425",
      0, 111, 14, 101, 20, 96, 174, 96, 192, 113, 181, 119, 160, 120, 151, 124,
      82, 127, 45, 124, 12, 119
    );
    poly("#86412c", 4, 111, 24, 96, 170, 96, 184, 110, 165, 116, 109, 121, 39, 120);
    for (let i = 0; i < 192; i++) {
      const y = 96 + Math.floor(noise() * 27),
        q = Math.abs(108 - y) * 2;
      box(q + 6 + noise() * (150 - q * 2), y, 2 + noise() * 24, 1, ["#f39e4c6b", "#492427bb", "#cd672e88", "#2c172744"][i % 4]);
    }
    box(34, 124, 131, 1, plum);
    box(78, 126, 27, 1, wood);
    box(67, 128, 41, 1, plum);
    box(140, 122, 27, 1, wood);
    aura(96, 100, 48, "#ff974348");
    bevel(20, 96, 128, 10, 3, "#291822");
    bevel(102, 101, 70, 6, 3, "#38202a");
    stroke(59, 108, 31, 108, black, 2);
    stroke(31, 108, 22, 103, black, 2);
    stroke(22, 103, 20, 99, black, 2);
    stroke(20, 99, 30, 94, black, 2);
  }

  function crt() {
    const shell = "#e39b5f",
      side = "#7c4131",
      rim = "#ffc880";
    poly(black,
      21, 39, 34, 29, 97, 29, 114, 33, 116, 36, 116, 94, 113, 97, 102, 97,
      102, 101, 42, 101, 28, 97, 28, 89, 21, 86
    );
    poly("#9d5436", 22, 40, 34, 30, 94, 30, 112, 34, 41, 36, 41, 94, 22, 85);
    poly("#713831", 22, 42, 40, 36, 41, 94, 22, 84);
    poly("#512d2b", 23, 66, 33, 66, 33, 49, 37, 49, 37, 91, 22, 84);
    poly("#f2994f", 22, 40, 34, 30, 96, 30, 109, 33, 41, 34);
    poly("#ffc173", 37, 31, 96, 30, 103, 32, 42, 33);
    stroke(23, 39, 38, 34, light);
    stroke(23, 42, 38, 37, ochre);
    for (let i = 0; i < 7; i++) {
      stroke(39 + i * 3, 32, 41 + i * 3, 31, side);
    }
    for (let i = 0; i < 5; i++) {
      box(24 + i * 2, 46 - i, 1, 13, plum);
      box(24 + i * 2, 59 - i, 1, 1, ochre);
    }
    for (let i = 0; i < 6; i++) stroke(24, 71 + i * 2, 32, 73 + i * 2, black);
    box(35, 38, 1, 52, plum);
    box(36, 38, 1, 53, ochre);
    bevel(39, 33, 76, 63, 2, side);
    bevel(39, 33, 76, 60, 2, shell);
    bevel(40, 33, 74, 58, 2, rim);
    box(41, 33, 71, 1, cream);
    box(40, 35, 1, 50, light);
    box(112, 35, 2, 56, ochre);
    box(42, 85, 70, 8, shell);
    bevel(43, 37, 67, 47, 3, "#ec9951");
    bevel(44, 37, 65, 46, 3, side);
    bevel(45, 38, 64, 45, 3, plum);
    bevel(46, 40, 62, 42, 3, black);
    bevel(48, 41, 58, 39, 4, "#633120");
    bevel(49, 42, 56, 37, 4, "#29171b");
    const glass = brush.createRadialGradient(76, 61, 1, 76, 61, 31);
    glass.addColorStop(0, "#653317");
    glass.addColorStop(0.7, "#432012");
    glass.addColorStop(1, "#191419");
    bevel(50, 43, 54, 35, 3, glass);
    box(54, 44, 22, 1, "#b9612d77");
    box(52, 45, 5, 1, "#9c512a");
    box(51, 47, 1, 11, "#b9612d61");
    for (let y = 45; y < 78; y += 2) box(50, y, 54, 1, "#130c173f");
    aura(74, 61, 19, "#ff911c42");
    box(47, 85, 11, 4, side);
    box(48, 86, 9, 2, plum);
    box(48, 86, 3, 1, light);
    for (let i = 0; i < 5; i++) box(78 + i * 2, 86, 1, 4, side);
    box(92, 86, 5, 3, wood);
    box(93, 87, 3, 1, black);
    bevel(101, 85, 7, 5, 1, wood);
    box(102, 86, 4, 2, cream);
    aura(103, 86, 7, "#ffb23396");
    box(42, 94, 69, 1, ochre);
    box(50, 96, 50, 2, plum);
    box(50, 98, 50, 1, wood);
    box(48, 99, 55, 2, black);

    // Keyboard with the four-colour Spectrum stripe.
    poly("#20141d", 39, 104, 107, 103, 125, 117, 125, 121, 43, 121, 34, 117);
    poly("#67312a", 37, 105, 111, 104, 122, 116, 122, 119, 42, 119, 34, 116);
    poly("#d27b49", 41, 103, 108, 103, 122, 116, 42, 116);
    poly("#31212a", 42, 103, 107, 103, 119, 115, 43, 115);
    box(44, 117, 76, 1, "#ffc475");
    for (let j = 0; j < 4; j++) {
      for (let i = 0; i < 13; i++) {
        const x = 45 + i * 5 + j,
          y = 104 + j * 3;
        if (j === 3 && i > 1 && i < 9) continue;
        box(x, y, 4, 2, i === 12 ? "#d85834" : "#b37650");
        box(x, y, 3, 1, i === 12 ? "#fa8254" : "#ffce83");
      }
    }
    box(58, 113, 34, 2, wood);
    box(58, 113, 34, 1, light);
    for (let i = 0; i < 4; i++) stroke(110 + i * 2, 117, 109 + i * 2, 118, ["#ef5930", "#ffcf42", "#86be79", "#59bfc3"][i], 2);
  }

  function book(x, y, w, h, cover, binding, reverse) {
    bevel(x - 1, y - 1, w + 2, h + 2, 1, black);
    bevel(x, y, w, h, 1, binding);
    box(x + 1, y, w - 2, 1, cover);
    box(x + 1, y + h - 1, w - 2, 1, cover);
    const left = reverse ? x + 1 : x + 3;
    box(left, y + 1, w - 4, h - 2, "#b67851");
    box(left, y + 1, w - 5, h - 3, light);
    box(left + 1, y + 1, w - 7, 1, cream);
    box(left + 3, y + h - 3, w * 0.48, 1, "#bd784f");
    box(reverse ? x + w - 2 : x, y + 1, 1, h - 2, cover);
  }

  function stillLife() {
    book(112, 96, 42, 8, "#bf683e", "#873624", true);
    book(115, 87, 39, 8, "#79a498", "#305359", false);
    book(111, 78, 39, 8, "#e0643d", "#8e3827", false);
    box(120, 82, 3, 7, "#b6382a");
    box(120, 82, 1, 6, "#ff9563");
    box(128, 91, 2, 4, plum);
    box(143, 105, 23, 3, black);
    bevel(159, 88, 14, 14, 3, black);
    bevel(160, 89, 12, 12, 2, ochre);
    bevel(161, 90, 10, 10, 2, light);
    bevel(161, 92, 8, 7, 2, plum);
    bevel(141, 84, 24, 23, 3, black);
    bevel(142, 85, 22, 20, 3, "#a75029");
    bevel(142, 85, 20, 19, 2, "#eb803d");
    box(143, 87, 4, 14, "#ffb558");
    box(143, 89, 1, 9, light);
    bevel(142, 84, 22, 6, 2, light);
    bevel(144, 85, 18, 4, 2, wood);
    box(146, 86, 14, 3, plum);
    box(147, 88, 6, 1, "#c46a2a");
    for (let i = 0; i < 3; i++) box(150 + i * 2, 92 + (i === 1 ? 1 : 0), 2, 3, cream);
    box(151, 95, 4, 1, cream);
    box(152, 96, 2, 1, cream);
  }

  function shelf() {
    book(1, 17, 23, 6, "#fe9750", "#94381f", false);
    book(3, 10, 22, 6, "#77bbaa", "#3f746d", true);
    book(1, 3, 21, 6, "#f46b43", "#a73526", false);
    box(16, 6, 3, 6, "#ef5639");
    box(16, 6, 1, 5, "#ffaf62");
    dot(17, 11, black);
    box(7, 20, 2, 5, "#64ada4");
    box(8, 20, 1, 5, "#316260");
  }

  function reader() {
    bevel(4, 1, 18, 24, 2, "#76412c");
    bevel(3, 0, 18, 24, 2, "#ffbd65");
    bevel(4, 1, 16, 22, 1, "#95502e");
    box(5, 2, 14, 18, plum);
    box(6, 3, 12, 16, "#ffdf9b");
    box(8, 6, 8, 1, wood);
    box(8, 8, 6, 1, wood);
    box(8, 10, 8, 1, wood);
    box(8, 12, 8, 1, wood);
    box(8, 14, 5, 1, wood);
    box(10, 21, 4, 1, light);
    box(14, 1, 3, 6, "#dc5030");
    dot(15, 6, light);
    box(19, 11, 7, 1, cream);
    box(22, 8, 1, 7, cream);
    box(18, 17, 3, 1, light);
    box(19, 16, 1, 3, light);
  }

  function layer(canvas) {
    brush = canvas.getContext("2d");
    brush.setTransform(1, 0, 0, 1, 0, headroom);
    brush.clearRect(0, -headroom, canvas.width, canvas.height);
  }

  function paintBackdrop() {
    seed = 91;
    layer(background);
    sky();
    layer(landscape);
    mountains();
    layer(desk);
    seed = 427;
    table();
    crt();
    stillLife();
    // Reflected daylight on the case and the spine of the top book.
    brush.globalCompositeOperation = "source-atop";
    brush.globalAlpha = 1 - lightState.night;
    aura(lightState.sunX, 28, 58, palette.snowcap + "77");
    aura(146, 77, 26, palette.middle + "4a");
    brush.globalAlpha = 1;
    brush.globalCompositeOperation = "source-over";
  }

  function paintIcons() {
    for (const [canvas, draw] of [
      [booksCanvas, shelf],
      [readerCanvas, reader]
    ]) {
      canvas.width = canvas.height = 26;
      brush = canvas.getContext("2d", { willReadFrequently: true });
      draw();
      if (ink) window.printOnPaper(brush);
    }
  }

  function cityLights() {
    for (const [x, y] of houseLights) {
      const warmth = heart ? .88 : lightState.lamps;
      brush.globalAlpha = warmth * (.54 + .42 * Math.sin(time * .67 + x * y));
      aura(x, y, heart ? 5 : 3, "#ff9b3852");
      dot(x, y, cream);
    }
    brush.globalAlpha = .5 + .5 * Math.cos(time * 2);
    aura(168, 24, 4, "#ff5d3abd");
    dot(168, 24, cream);
    brush.globalAlpha = 1;
  }

  function steam() {
    for (let i = 0; i < 21; i++) {
      const drift = Math.sin(i * 0.47 - time * 2.3) * (1 + i / 14);
      const curl = Math.sin(time * 1.7 - i * 0.36) * 1.5;
      brush.globalAlpha = (1 - i / 21) * 0.92;
      box(150 + drift, 82 - i, 2, 1, cream);
      if (i < 15) box(156 + curl, 81 - i, 1, 1, cream);
    }
    brush.globalAlpha = 1;
  }

  function terminal() {
    if (heart) {
      // A larger echo of the little heart on the cup.
      const beat = motion ? Math.pow(0.5 + 0.5 * Math.cos(4 * time), 4) : 0;
      aura(77, 60, 17 + beat * 6, "#ff6138b0");
      box(68, 53, 7, 3, light);
      box(79, 53, 7, 3, light);
      box(66, 55, 10, 4, "#ffc066");
      box(78, 55, 10, 4, "#ffc066");
      box(66, 57, 22, 4, "#ffaf58");
      for (let i = 1; i <= 5; i++) box(66 + i * 2, 59 + i * 2, 22 - i * 4, 2, "#fe8042");
      box(69, 55, 4, 2, cream);
      box(68, 57, 2, 2, cream);
      if (beat > 0.01) {
        brush.globalAlpha = beat * 0.5;
        aura(77, 58, 13, "#ffdf7bff");
      }
    } else {
      stroke(65, 54, 73, 60, "#ffb541", 3);
      stroke(73, 60, 65, 66, "#ffb541", 3);
      stroke(66, 55, 73, 61, cream);
      stroke(73, 61, 66, 67, cream);
      // Let the phosphor fade down instead of sharply blinking the cursor off.
      brush.globalAlpha = motion ? 0.68 + 0.32 * Math.cos(time * 4) : 1;
      box(78, 66, 12, 3, "#ffae2f");
      box(78, 67, 12, 1, cream);
    }
    brush.globalAlpha = 1;
    if (motion) {
      const beam = Math.floor((time * 14) % 46);
      if (beam < 29) {
        box(51, 44 + beam, 52, 4, "#ffbd5811");
        box(51, 48 + beam, 52, 1, "#ffdb8a23");
      }
    }
  }

  function frame() {
    brush = screen;
    brush.clearRect(0, -headroom, scene.width, scene.height);
    brush.drawImage(background, 0, -headroom);
    clouds();
    flight();
    brush.drawImage(landscape, 0, -headroom);
    cityLights();
    cableCar();
    brush.globalCompositeOperation = "destination-in";
    brush.drawImage(landscapeMask, 0, -headroom);
    brush.globalCompositeOperation = "source-over";
    brush.drawImage(desk, 0, -headroom);
    steam();
    terminal();
    if (ink) window.printOnPaper(brush);
  }

  // Ten frames per second suit these tiny sprites. Don't wake up the
  // animation timer when the page or the illustration itself isn't visible.
  function syncTimer() {
    const running = motion && visible && !document.hidden && !destroyed && !document.querySelector('#room')?.open;
    if (running && timer === null) {
      timer = window.setInterval(() => {
        time += 0.1;
        frame();
      }, 100);
    } else if (!running && timer !== null) {
      window.clearInterval(timer);
      timer = null;
    }
  }

  const observer =
    window.IntersectionObserver &&
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncTimer();
    });
  observer?.observe(scene);
  document.addEventListener("visibilitychange", syncTimer);
  const room = document.querySelector('#room');
  const roomState = new MutationObserver(syncTimer);
  if (room) roomState.observe(room, { attributes: true, attributeFilter: ['open'] });

  function update({ light, ink: paper, motion: animate }) {
    if (destroyed) return;
    const changed = ink !== paper;
    const repaint = lightState !== light;
    lightState = light;
    palette = light.palette;
    ink = paper;
    motion = !ink && animate;
    if (!motion) time = 0;
    if (changed) paintIcons();
    if (repaint) paintBackdrop();
    frame();
    syncTimer();
  }

  function surprise() {
    if (destroyed) return heart;
    heart = !heart;
    frame();
    return heart;
  }

  function destroy() {
    destroyed = true;
    syncTimer();
    observer?.disconnect();
    roomState.disconnect();
    document.removeEventListener("visibilitychange", syncTimer);
  }

  return { update, surprise, destroy };
};
