import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

const window = {};
runInNewContext(readFileSync(new URL('../assets/sun.js', import.meta.url), 'utf8'), { window });
const sun = iso => window.almatySun(new Date(iso));

// Local times for 2026, from https://www.timeanddate.com/sun/kazakstan/almaty
// The reference rounds to minutes and assumes an unobstructed horizon.
for (const [day, sunrise, noon, sunset] of [
  ['2026-03-20', '05:56', '11:59', '18:04'],
  ['2026-06-21', '04:12', '11:54', '19:35'],
  ['2026-09-23', '05:40', '11:44', '17:48'],
  ['2026-12-21', '07:21', '11:50', '16:19'],
]) {
  test('Almaty solar times on ' + day, () => {
    const result = sun(day + 'T08:00:00Z');
    for (const [event, hhmm] of Object.entries({ sunrise, noon, sunset })) {
      const [hour, minute] = hhmm.split(':').map(Number);
      const error = result[event] - (hour * 60 + minute);
      assert.ok(Math.abs(error) < 1, event + ' differs by ' + error + ' minutes');
    }
  });
}

test('events change at midnight in Almaty, even when UTC is still on the previous day', () => {
  const before = sun('2026-03-19T18:59:30Z');
  const midnight = sun('2026-03-19T19:00:00Z');
  const midday = sun('2026-03-20T07:00:00Z');
  assert.equal(before.now, 1439.5);
  assert.equal(midnight.now, 0);
  assert.equal(midday.now, 720);
  assert.notEqual(before.sunrise, midnight.sunrise);
  assert.equal(midnight.sunrise, midday.sunrise);
  assert.equal(midnight.sunset, midday.sunset);
});

test('Asia/Almaty handles the 2024 offset change on leap day', () => {
  const first = sun('2024-02-29T17:30:00Z');
  const second = sun('2024-02-29T18:30:00Z');
  assert.equal(first.now, 23 * 60 + 30);
  assert.deepEqual(second, first);
  assert.equal(sun('2024-02-29T19:00:00Z').now, 0);
});

test('solar times stay on the same civil day as the angles wrap during a leap year', () => {
  for (let day = 1; day <= 366; day++) {
    const { sunrise, noon, sunset } = sun(Date.UTC(2028, 0, day, 7));
    assert.ok(0 < sunrise && sunrise < noon && noon < sunset && sunset < 1440);
  }
});
