// Two wings of the room, anchored to the sides of the computer.
window.paintRoomSides = function paintRoomSides(ctx, w, h, center, half, deskY, time, motion, lit, light) {
  // The same clock and colours as the little illustration on the home page.
  const { palette, night, day, dawn, dusk, lamps, sunX, sunY } = light ?? window.almatyLight(new Date());
  const left = Math.round(center - half);
  const right = Math.round(center + half);
  const t = motion ? time : 0;
  const round = Math.round;
  const ink = '#1e1320', shade = '#331a25', brown = '#653027', gold = '#ffc472', cream = '#ffedbc';
  let seed = 93;
  function rand() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function rect(x, y, width, height, color) {
    ctx.fillStyle = color;
    ctx.fillRect(round(x), round(y), round(width), round(height));
  }
  function dot(x, y, color) { rect(x, y, 1, 1, color); }
  function line(x, y, x2, y2, color, size = 1) {
    const n = Math.max(1, Math.abs(x2 - x), Math.abs(y2 - y));
    for (let i = 0; i <= n; i++) rect(x + (x2 - x) * i / n, y + (y2 - y) * i / n, size, size, color);
  }
  function oval(x, y, rx, ry, color) {
    for (let i = -ry; i <= ry; i++) {
      const dx = round(rx * Math.sqrt(1 - i * i / (ry + .25) ** 2));
      rect(x - dx, y + i, 2 * dx + 1, 1, color);
    }
  }
  function poly(color, ...p) {
    const ys = p.filter((_, i) => i % 2);
    const bottom = Math.max(...ys);
    for (let y = Math.min(...ys); y < bottom; y++) {
      const cuts = [];
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        const a = p[i + 1], b = p[j + 1];
        if ((a <= y && b > y) || (a > y && b <= y)) {
          cuts.push(round(p[i] + (p[j] - p[i]) * (y - a) / (b - a)));
        }
      }
      cuts.sort((a, b) => a - b);
      for (let i = 0; i < cuts.length; i += 2) rect(cuts[i], y, cuts[i+1] - cuts[i], 1, color);
    }
  }
  function glow(x, y, radius, color) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, color);
    g.addColorStop(1, color.slice(0, 7) + '00');
    rect(x - radius, y - radius, radius * 2, radius * 2, g);
  }
  function vertical(y, height, ...colors) {
    const g = ctx.createLinearGradient(0, y, 0, y + height);
    colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c));
    return g;
  }

  function shelves() {
    const colors = ['#765333', '#95402b', '#374450', '#745047', '#9d5134', '#3b5141', '#814044', '#563142'];
    const span = left + 18;
    rect(-span, -deskY, span - 6, deskY, ink);
    for (let y = -16, row = 0; y > -deskY - 51; y -= 53, row++) {
      rect(-span, y - 47, span - 14, 47, vertical(y - 47, 47, '#190f1a', '#351c24', '#53282a'));
      let x = -20;
      while (x > -span) {
        const width = 5 + Math.floor(rand() * 8);
        const height = 28 + Math.floor(rand() * 16);
        x -= width;
        if (row === 1 && x > -63) {
          // Old tapes with handwritten paper labels.
          rect(x, y - 31, width - 1, 31, '#211a26');
          rect(x, y - 31, width - 1, 1, '#725053');
          rect(x + 1, y - 29, width - 3, 25, '#ac8562');
          rect(x + 1, y - 27, width - 3, 3, rand() < .5 ? '#9c472e' : '#436060');
          for (let a = 0; a < 6; a++) rect(x + 2, y - 22 + 2 * a, rand() * (width - 4), 1, '#53252c');
          rect(x + 1, y - 3, width - 3, 1, '#745054');
        } else {
          rect(x, y - height, width - 1, height, colors[Math.floor(rand() * colors.length)]);
          rect(x, y - height, width - 1, 1, '#ffb7744d');
          rect(x, y - height, 1, height, '#260f1b91');
          rect(x + width - 3, y - height, 1, height, '#ffb77440');
          const stamp = rand() > .5 ? '#e89b52' : '#d39d7a';
          if (rand() > .4) {
            for (const dy of [3, 5, height - 4]) rect(x + 1, y - height + dy, width - 3, 1, stamp);
            rect(x + 2, y - height + 8, width - 5, 4, '#33152a99');
            rect(x + 2, y - height + 9, width - 5, 1, stamp);
          } else {
            for (let a = 0; a < 6; a++) rect(x + 2, y - height + 5 + 2 * a, rand() * (width - 4), 1, stamp);
            rect(x + 2, y - 7, width - 5, 3, '#260f1b99');
          }
        }
      }
      rect(-span, y - 45, span - 14, 45, vertical(y - 45, 45, '#180f2199', '#190c1c22', '#130c1844'));
      rect(-span, y, span - 8, 7, '#311923');
      rect(-span, y, span - 8, 4, '#683128');
      rect(-span, y, span - 8, 1, '#aa5430');
      rect(-span, y + 3, span - 8, 1, '#482027');
    }
    rect(-17, -deskY, 11, deskY, '#572328');
    rect(-17, -deskY, 2, deskY, '#2b1420');
    rect(-9, -deskY, 1, deskY, '#974027');
    rect(-7, -deskY, 2, deskY, shade);
    rect(-span, -deskY, span - 5, deskY, '#1c0e2274');
  }

  function lamp(x) {
    ctx.save();
    ctx.translate(x, 0);
    // Brass base, stem and coiled cord.
    line(-10, 3, -27, 0, ink, 2);
    line(-27, 0, -37, 2, ink, 2);
    line(-37, 2, -65, -6, ink, 2);
    oval(0, 8, 26, 6, '#331320a6');
    oval(0, 6, 22, 6, ink);
    oval(0, 4, 21, 5, '#743825');
    oval(0, 2, 20, 5, '#d67d39');
    oval(0, 2, 18, 4, '#8e462c');
    oval(0, 0, 13, 4, '#5e2725');
    rect(-4, -72, 9, 72, ink);
    rect(-3, -71, 7, 70, '#8f462a');
    rect(-2, -71, 2, 70, '#fca844');
    rect(1, -71, 1, 70, '#ffdf85');
    for (const y of [-57, -54, -13, -9, -6]) {
      rect(-6, y, 13, 3, brown);
      rect(-5, y, 10, 1, '#ffc96c');
    }
    oval(0, -30, 7, 13, '#6d3022');
    oval(-1, -30, 5, 12, '#bf672c');
    oval(-3, -33, 2, 7, '#ffb956');
    rect(-1, -40, 2, 6, '#fff0a1');
    rect(19, -64, 1, 25, '#bc7345');
    for (let i = -63; i < -39; i += 3) dot(19, i, cream);
    oval(19, -38, 2, 3, gold);
    if (lit) {
      glow(0, -72, 97, '#ff761d79');
      glow(0, -64, 55, '#ffb1327a');
    }
    oval(0, -119, 3, 4, '#bd6730');
    rect(-1, -122, 2, 2, gold);
    oval(0, -114, 23, 4, '#7c3a2a');
    // Pleated silk shade. Each fold widens and catches more light at the hem.
    const silk = lit ? vertical(-115, 51, '#bb5022', '#f89b37', '#ffce55', '#ffe395')
      : vertical(-115, 51, '#8a4439', '#73433c', '#653138', '#532936');
    for (let y = 0; y < 50; y++) {
      const radius = round(22 + y * .38);
      rect(-radius - 1, y - 114, radius * 2 + 3, 1, brown);
      rect(-radius, y - 114, radius * 2 + 1, 1, silk);
      for (let i = -5; i <= 5; i++) {
        const fold = round(i * radius / 5.6);
        rect(fold - 1, y - 114, 2, 1, '#be4c184d');
        rect(fold + 1, y - 114, 2, 1, '#fffbc748');
      }
    }
    if (lit) glow(-3, -81, 36, '#fff58c86');
    rect(-22, -115, 45, 2, '#f19035');
    rect(-19, -115, 38, 1, '#ffcf63');
    oval(0, -65, 42, 6, '#ad4a1f');
    oval(0, -65, 40, 4, lit ? '#ffbb45' : shade);
    if (lit) {
      oval(0, -64, 35, 3, '#fff5a5');
      oval(0, -64, 15, 4, '#fffbd0');
    }
    for (let i = -38; i <= 38; i += 4) {
      const y = round(-60 - i * i / 360);
      rect(i, y, 1, 4, '#d16521');
      rect(i + 1, y, 1, 3, gold);
    }
    if (lit) glow(0, -61, 39, '#ffaf3154');
    for (let i = 0; lit && i < 14; i++) {
      const fx = Math.sin(t * .47 + i * 9) * 6 + (i * 19) % 77 - 38;
      const fy = (i * 13 + t * (1 + i % 3)) % 57;
      ctx.globalAlpha = Math.sin(fy / 57 * Math.PI) * .73;
      dot(fx, -56 + fy, cream);
    }
    ctx.restore();
  }

  function cat() {
    ctx.save();
    ctx.translate(-57, Math.max(31, Math.min(48, h - deskY - 21)));
    const breath = round(Math.sin(t * 2) * .85);
    const rust = '#ad4925', fur = '#de6c2c', sun = '#ffa849', milk = '#ffd78d';
    oval(-3, 12, 57, 12, '#33141e9e');
    oval(-4, 9, 53, 9, '#451c20');
    // Curled back and tabby markings.
    oval(-10, -1 + breath, 39, 23, '#512122');
    oval(-10, -2 + breath, 38, 21, sun);
    oval(-9, 0 + breath, 38, 21, fur);
    oval(-15, 3 + breath, 33, 17, rust);
    for (let i = 0; i < 5; i++) {
      const x = -31 + i * 10, y = -22 + breath + round((x + 10) ** 2 / 80);
      poly('#973723', x, y, x + 5, y, x + 9, y + 13, x + 3, y + 8);
      rect(x, y, 4, 1, sun);
    }
    oval(11, 8, 15, 8, milk);
    oval(33, 9, 16, 7, '#a13a24');
    oval(33, 8, 15, 7, milk);
    oval(38, 9, 10, 5, '#ffbf67');
    rect(44, 10, 1, 3, rust);
    rect(40, 11, 1, 3, rust);
    // Ears and a sleepy face resting on two paws.
    const ear = motion && t % 9 > 8.5 ? 2 : 0;
    poly('#602121', 3,-5, 2,-25, 19,-13, 27,-14, 41,-23+ear, 40,0);
    poly(sun, 5,-6, 3,-23, 19,-11, 28,-12, 40,-21+ear, 38,0);
    poly('#a33f2a', 7,-9, 6,-19, 16,-11, 32,-11, 38,-17+ear, 36,-3);
    oval(22, -2, 20, 14, '#742a21');
    oval(22, -4, 19, 14, sun);
    oval(23, -3, 18, 13, fur);
    for (const x of [15, 22, 29]) poly(rust, x-2,-16, x+2,-17, x+1,-9, x-1,-11);
    oval(22, 5, 14, 7, milk);
    oval(15, 3, 6, 4, milk);
    oval(29, 3, 6, 4, milk);
    for (const s of [-1, 1]) {
      const x = 22 + s * 8;
      rect(x-3, -1, 7, 2, shade);
      dot(x-4, -2, shade); dot(x+4, -2, shade);
      line(22+s*12, 4, 22+s*22, 2, cream);
      line(22+s*12, 6, 22+s*20, 7, cream);
      rect(22+s*2-1, 7, 3, 1, '#8b3828');
    }
    rect(20, 3, 5, 2, '#87302a');
    rect(21, 5, 3, 1, '#87302a');
    dot(22, 6, '#87302a');
    // Tail wraps across the foreground.
    oval(-19, 12, 33, 10, '#632022');
    oval(-18, 11, 32, 9, fur);
    oval(-16, 10, 30, 6, sun);
    for (let i = 0; i < 4; i++) {
      const x = -40 + i * 10;
      poly(rust, x,6, x+6,5, x+3,14, x+4,18, x-1,17, x-2,12);
    }
    oval(7, 11, 10, 7, milk);
    rect(8, 6, 6, 1, cream);
    ctx.restore();
  }

  // The sill is at y = 0 in window coordinates.
  function view(span, top) {
    const sky = vertical(top, -top - 53, palette.zenith, palette.middle, palette.horizon, palette.low);
    const moonY = round(top + (-top - 81) * .49);
    rect(-13, top, span + 25, -top, sky);
    for (let j = 0; j < 125; j++) {
      const x = rand() * span, y = top + rand() * (-top - 72);
      const strength = .53 + .36 * Math.sin(t * (1.1 + rand()) + j);
      if ((x - 33) ** 2 + (y - moonY) ** 2 < 105) continue;
      ctx.globalAlpha = night * strength;
      dot(x, y, j % 3 === 0 ? '#ffdbab' : '#b4c8ff');
      if (j % 17 === 0) {
        rect(x - 1, y, 3, 1, '#fff1d6');
        rect(x, y - 2, 1, 5, '#ffe4b5');
      }
    }
    ctx.globalAlpha = night;
    glow(33, moonY, 33, '#90b8ff66');
    glow(33, moonY, 22, '#ffbf7558');
    for (let y = -10; y <= 10; y++) {
      for (let x = -10; x <= 10; x++) {
        if (x*x + y*y < 105 && (x - 4) ** 2 + (y + 4) ** 2 > 90) {
          dot(33 + x, moonY + y, y < 5 ? '#ffefb4' : '#ffc474');
        }
      }
    }
    // Map the shared solar arc into the first pane, below the folds of the drapes.
    if (night < 1) {
      const edge = Math.max(39, Math.min(98, span - 23, w - right - 11));
      const sx = round(24 + (sunX - 70) / 67 * (edge - 24));
      const sy = round(moonY + (sunY - 6) / 17 * (-84 - moonY));
      const radius = round(11 - day * 3);
      ctx.globalAlpha = 1 - night;
      glow(sx, sy, 50, '#ffd796af');
      glow(sx, sy, 24, '#fff7a9ee');
      oval(sx, sy, radius, radius, '#fffbd0');
      for (let i = round(radius * .25); i <= radius; i++) {
        const dx = round(Math.sqrt(radius * radius - i * i));
        rect(sx - dx, sy + i, dx * 2 + 1, 1, '#ffe793');
      }
    }
    // Flat bands in twilight, piled-up white clouds in the afternoon.
    ctx.globalAlpha = .82 - night * .5;
    for (let j = 0; j < 16; j++) {
      const x = (rand() * (span+54) + t * (j%3 + 1) * .42) % (span+54) - 42;
      const y = round(-58 - rand() * (-top - 82));
      const len = round(10 + rand() * 27);
      const height = round((3 + j % 4) * day);
      rect(x, y, len, 1, palette.cloudBase);
      rect(x + 6, y - 2 - height, len * .65, height + 2, palette.cloud);
      rect(x + 10, y - 3 - height, len * .24, 1, palette.cloud);
      rect(x + 2, y + 2, len * .31, 1, palette.cloud);
      if (height) {
        rect(x + 2, y - 2, len * .84, 2, palette.cloud);
        rect(x + 9, y - 3 - height, len * .24, 2, palette.cloud);
      }
    }
    ctx.globalAlpha = 1;
    const shooting = (t + 17) % 23;
    if (motion && night && shooting < 1.5) {
      for (let i = 0; i < 14; i++) {
        ctx.globalAlpha = night * (1 - i / 14) * Math.sin(shooting * Math.PI / 1.5);
        dot(87 - shooting * 34 + i, -135 + shooting * 17 - i * .5, cream);
      }
      ctx.globalAlpha = 1;
    }
    // Layers of mountain foothills, with snow catching the last sunlight.
    for (let x = -14; x < span + 15; x++) {
      const y = round(-62 + 5 * Math.sin(x * .21) + 4 * Math.cos(x * .11) + rand()*2);
      rect(x,y,1,-y,palette.far);
    }
    for (let x = 0; x < span + 36; x += 115) {
      ctx.save();
      ctx.translate(x, 0);
      poly(palette.ridge,-24,-43, 4,-66, 12,-61, 29,-78, 35,-71, 38,-73, 61,-58, 91,-68, 98,-65, 119,-79, 140,-57, 140,0, -24,0);
      poly(palette.snow,11,-58, 29,-78, 28,-73, 24,-70, 22,-64, 20,-67, 17,-62, 14,-60);
      poly(palette.snowcap,92,-62, 119,-79, 113,-72, 111,-73, 103,-65, 103,-68, 100,-66);
      poly(palette.rock,-31,-42, 1,-56, 11,-54, 17,-60, 22,-58, 31,-66, 34,-64, 49,-83, 55,-74, 58,-75, 69,-61, 74,-62, 83,-52, 90,-56, 110,-40, 121,0, -30,0);
      poly(palette.shadow,4,-49, 17,-60, 20,-57, 25,-59, 32,-65, 36,-67, 49,-83, 44,-63, 38,-56, 33,-52, 36,-61, 31,-58, 25,-53, 25,-56);
      poly(palette.snow,22,-57, 31,-66, 34,-64, 49,-83, 45,-72, 41,-69, 40,-65, 36,-62, 35,-64, 30,-61, 31,-63);
      poly(palette.snowcap,34,-64, 49,-83, 46,-76, 43,-74, 42,-72, 39,-69, 39,-68);
      poly(palette.crag,49,-82, 55,-74, 58,-75, 64,-67, 60,-69, 61,-64, 54,-71, 56,-65, 51,-70, 47,-69);
      poly(palette.shadow,49,-82, 51,-76, 49,-75, 49,-71, 46,-67);
      poly(palette.crag,48,-63, 57,-54, 53,-56, 50,-58, 42,-49);
      poly(palette.slope,-8,-54, 9,-43, 29,-51, 32,-49, 41,-57, 39,-51, 59,-58, 78,-47, 98,-52, 128,-65, 132,0, -8,0);
      poly(palette.shadow,17,-45, 29,-51, 32,-49, 41,-57, 33,-48, 29,-49, 25,-46);
      ctx.restore();
    }
    // Kok Tobe, seen across the rooftops.
    poly(palette.hill,-14,-33, 10,-41, 21,-39, 34,-42, 47,-39, 63,-48, 76,-51, 84,-50, 118,-39, 134,-42, span + 22,-42, span + 22,0, -14,0);
    rect(75,-101,1,54,ink);
    rect(74,-89,3,39,palette.pine);
    rect(73,-81,5,12,palette.street);
    rect(72,-76,7,5,palette.roofs);
    for (const y of [-80,-76,-72,-69]) {
      rect(71,y,9,1,ink);
      rect(72,y+1,5,1,palette.glass);
    }
    rect(75,-95,1,3,'#efa076');
    rect(74,-87,1,4,'#b75854');
    poly(palette.pine,70,-47,75,-66,81,-47);
    line(72,-53,74,-64,palette.glass);
    ctx.globalAlpha = lamps * (.65 + .35 * Math.cos(t * 2.5));
    glow(75,-101,5,'#ff4f49bb');
    dot(75,-101,'#ffb274');
    ctx.globalAlpha = 1;
    for (let i=0; i<span*2; i++) {
      const x = rand()*span, y = -38 + rand()*16;
      ctx.globalAlpha = .3 + lamps * (.4 + .3 * Math.sin(t * 1.21 + i * 11));
      dot(x, y, i%3 ? palette.glass : '#ffdc94');
    }
    ctx.globalAlpha = 1;
    const city = [palette.houses, palette.roofs, palette.street];
    for (let level=0; level<3; level++) {
      for (let x=-14; x < span + 12; ) {
        const width = round(5+rand()*10);
        const y = round(-34 + level*9 + rand()*9);
        rect(x,y,width,-y, city[level]);
        rect(x,y,width,1,palette.houses);
        if (rand() > .55) rect(x+2, y-4, 1, 4, shade);
        for (let u=2; u < width-1; u+=3) {
          for (let v=y+2; v<y+11; v+=3) {
            if (rand() <= .62) continue;
            const width = 1 + Math.floor(level / 2);
            rect(x + u, v, width, 1, palette.glass + 'aa');
            ctx.globalAlpha = lamps;
            rect(x + u, v, width, 1, rand() > .33 ? '#fa944e' : '#ffc988');
            ctx.globalAlpha = 1;
          }
        }
        x += width + 1;
      }
    }
    // Soft angled reflections in the glass.
    poly('#fff7c80b',11,top, 26,top, 96,0, 87,0);
    poly('#fff7c809',29,top, 33,top, 100,0, 98,0);
  }

  function curtain(span, top, side) {
    ctx.save();
    ctx.translate(side > 0 ? span + 3 : -8, 0);
    ctx.scale(-side,1);
    for (let y = top; y <= 1; y++) {
      const arc = (y + 56) / (-top - 56);
      const breeze = (y > -56 ? (y+56)/22 : 0) * Math.sin(t*1.14);
      const width = round(14 + arc*arc*30 + breeze);
      rect(-5,y,width + 8,1,'#281726ba');
      rect(-5,y,width + 5,1,'#772d39');
      rect(width-1,y,1,1,'#ed885b');
      for (const k of [.1,.43,.78]) {
        const x = round(k*width);
        rect(x-2,y,round(width*.18),1,'#4a2131');
        rect(x,y,2,1,'#37182a');
        rect(x+2,y,round(width*.09),1,'#a64640');
        dot(x+2,y,'#c95d46');
      }
    }
    rect(-6,-57,24,5,'#59232a');
    rect(-6,-56,23,3,'#b95b2a');
    rect(-6,-56,23,1,gold);
    line(16,-55,18,-44,'#cd7445');
    rect(16,-45,4,7,'#a54327');
    rect(17,-46,1,7,gold);
    ctx.restore();
  }

  function plant(x) {
    ctx.save();
    ctx.translate(x, 0);
    const breeze = round(Math.sin(t*1.13));
    for (const [dx,y] of [[-22,-34],[21,-39],[9,-45],[-13,-47],[3,-55],[-26,-25],[24,-24],[-10,-30],[9,-31]]) {
      const tip = dx + breeze;
      const s = Math.sign(tip);
      const lx = round(tip*.48);
      line(0,-12,lx,y+5,'#1a2827',2);
      line(0,-12,lx,y+5,'#6e8445');
      poly('#132326',lx,y+5, tip-5*s,y-4, tip,y, tip+s*3,y+7, tip-s*5,y+5, lx+3*s,y+8);
      poly('#375837',lx,y+5, tip-5*s,y-4, tip,y, tip+s*2,y+4, tip-s*4,y+2);
      line(lx,y+5,tip-5*s,y-2,'#759147');
      line(tip-5*s,y-3,tip,y,'#b2ab57');
    }
    oval(0,0,18,3,'#1e1729af');
    poly('#401e25',-14,-17,14,-17,10,2,-10,2);
    poly('#a3492c',-13,-17,13,-17,9,0,-9,0);
    poly('#da6e37',-12,-16,-3,-16,-2,0,-8,0);
    poly('#6d2924',6,-16,12,-16,9,0,5,0);
    rect(-15,-18,30,6,'#532122');
    rect(-14,-18,28,4,'#be522f');
    rect(-14,-18,22,1,'#ffac5f');
    rect(-12,-17,7,2,'#ec7d42');
    rect(-10,-8,19,1,'#f0a756');
    for (let x=-8; x<10; x+=4) dot(x,-6,gold);
    ctx.restore();
  }

  function windowView() {
    const span = Math.max(84, w - right - 4);
    const top = -Math.max(134, deskY - 39);
    ctx.save();
    ctx.translate(right, deskY - 25);
    rect(-20,top-12,span+45,-top+21,ink);
    rect(-17,top-10,span+40,-top+14,'#814333');
    rect(-14,top-6,span+32,-top+10,'#3e2431');
    ctx.save();
    ctx.beginPath();
    ctx.rect(-13, top, span+26, -top);
    ctx.clip();
    view(span,top);
    ctx.restore();
    for (let x=114; x<span-55; x+=121) {
      rect(x,top,8,-top,ink);
      rect(x+1,top,4,-top,'#61303a');
      rect(x+1,top,1,-top,'#bd6f4c');
      rect(x+6,top,1,-top,'#723d3c');
    }
    rect(-15,top-6,span+28,1,'#bf6447');
    rect(-15,-4,span+28,5,'#3b2027');
    rect(-15,-4,span+28,1,'#d18558');
    rect(-15,0,span+28,4,'#995336');
    rect(-15,4,span+28,5,'#45212a');
    rect(-15,4,span+28,1,'#e89c54');
    rect(-15,9,span+28,6,'#341b278f');
    curtain(span,top,-1);
    curtain(span,top,1);
    plant(Math.max(29,span-32));
    // Window light reaches the edge of the desk even when the lamp is off.
    ctx.globalAlpha = .20 * day + .19 * dawn + .24 * dusk + .12 * night;
    glow(span * .45, 10, 89, palette.horizon);
    ctx.globalAlpha = .11 * day + .08 * (dawn + dusk);
    poly(palette.low, 14,25, span-15,25, span-56,76, -31,76);
    ctx.restore();
  }

  ctx.save();
  if (right < w) windowView();
  if (left > 0) {
    ctx.translate(left,deskY);
    shelves();
    const lampX = -Math.max(35, Math.min(67, round(left * .5)));
    if (lit) glow(lampX, 8, 70, '#ff9a383b');
    lamp(lampX);
    cat();
  }
  ctx.restore();
};
