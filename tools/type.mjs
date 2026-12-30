// Each number is a row of pixels, most significant bit on the left.
// Lowercase letters share the same baseline as the ten-row capitals.
const shapes = {
  'П': [127,127,99,99,99,99,99,99,99,99],
  'р': [0,0,0,126,127,99,99,99,127,126,96,96,96],
  'и': [0,0,0,99,103,111,123,115,99,99],
  'в': [0,0,0,126,99,99,126,99,99,126],
  'е': [0,0,0,62,99,99,127,96,99,62],
  'т': [0,0,0,63,63,12,12,12,12,12],
  'я': [0,0,0,63,99,99,63,27,51,99],
  'А': [28,62,119,99,99,127,127,99,99,99],
  'л': [0,0,0,31,63,51,51,51,115,99],
  'к': [0,0,0,99,102,108,120,108,102,99],
  'с': [0,0,0,62,99,96,96,96,99,62],
  'С': [62,127,99,96,96,96,96,99,127,62],
  'ә': [0,0,0,62,99,3,127,99,99,62],
  'м': [0,0,0,99,119,127,107,99,99,99],
  'М': [99,119,127,107,107,99,99,99,99,99],
  'н': [0,0,0,99,99,99,127,99,99,99],
  'H': [99,99,99,99,127,127,99,99,99,99],
  'i': [3,3,0,3,3,3,3,3,3,3],
  'I': [63,63,12,12,12,12,12,12,63,63],
  'm': [0,0,0,118,127,107,107,107,107,107],
  'l': [7,3,3,3,3,3,3,3,3,3],
  'x': [0,0,0,99,119,62,28,62,119,99],
  ',': [0,0,0,0,0,0,0,0,3,3,1,2],
  '’': [3,3,1,2],
  '!': [3,3,3,3,3,3,0,0,3,3],
  '—': [0,0,0,0,0,127,127],
};
shapes.A = shapes.А;
shapes.e = shapes.е;

export function pixelTitle(title) {
  let x = 0, path = '';
  for (const char of title) {
    if (char === ' ') {
      x += 4;
      continue;
    }
    const rows = shapes[char];
    if (!rows) return ''; // A new greeting can always fall back to live text.
    const width = Math.max(...rows).toString(2).length;
    rows.forEach((row, y) => {
      const bits = row.toString(2).padStart(width, '0');
      for (const run of bits.matchAll(/1+/g)) {
        const n = run[0].length;
        path += `M${x + run.index} ${y}h${n}v1h-${n}Z`;
      }
    });
    x += width + (width < 4 ? 2 : 1);
  }
  return `<svg class="pixels" aria-hidden="true" viewBox="0 0 ${x + 7} 13" shape-rendering="crispEdges">
            <path d="${path}"/>
            <path class="cursor" d="M${x + 1} 9h6v2h-6Z"/>
          </svg>`;
}
