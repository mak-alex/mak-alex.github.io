import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

const window = {};
for (const file of ['sun', 'daylight']) {
  runInNewContext(readFileSync(new URL('../assets/' + file + '.js', import.meta.url), 'utf8'), { window });
}
const light = window.almatyLight;

test('the four scenes follow the local solar day through the seasons', () => {
  for (const month of [0, 2, 5, 8, 11]) {
    const midnight = Date.UTC(2026, month, 21, -5);
    const sun = window.almatySun(new Date(midnight));
    for (const [minute, phase] of [[0, 'night'], [sun.sunrise, 'dawn'], [sun.noon, 'day'], [sun.sunset, 'dusk'], [1439, 'night']]) {
      assert.equal(light(new Date(midnight + minute * 60000)).phase, phase);
    }
  }
  // 05:00 in Almaty falls after sunrise in June, before the first light in December.
  assert.equal(light(new Date('2026-06-21T00:00:00Z')).phase, 'dawn');
  assert.equal(light(new Date('2026-12-21T00:00:00Z')).phase, 'night');
});

test('previewing a scene leaves the real clock untouched', () => {
  const date = new Date('2026-12-20T20:00:00Z');
  const real = light(date);
  for (const phase of ['dawn', 'day', 'dusk', 'night']) {
    const preview = light(date, phase);
    assert.equal(preview.phase, phase);
    assert.equal(preview[phase], 1);
    assert.ok(Object.values(preview.palette).every(c => /^#[a-f0-9]{6}$/.test(c)));
  }
  assert.deepEqual(light(date, 'live'), real);
});
