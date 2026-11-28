import test from 'node:test';
import assert from 'node:assert/strict';
import { incrementRecitation } from '../core/counter.js';

const today = '2026-11-28';
test('three recitations produce tick, tick, completion once and stop at three', () => {
  let progress, result;
  const sounds = [];
  for (let i = 0; i < 5; i++) {
    result = incrementRecitation(progress, 'morning', 'contentment', today);
    progress = result.progress;
    if (result.sound) sounds.push(result.sound);
  }
  assert.deepEqual(sounds, ['tick', 'tick', 'complete']);
  assert.equal(progress.morning.contentment, 3);
  assert.equal(result.changed, false);
});
test('a once-only dhikr completes immediately without a tick sound', () => {
  const result = incrementRecitation(null, 'morning', 'morning-opening', today);
  assert.equal(result.sound, 'complete');
  assert.equal(result.complete, true);
});
test('one hundred repetitions keep each increment and finish on the last tap', () => {
  let progress;
  for (let count = 1; count <= 100; count++) {
    const result = incrementRecitation(progress, 'evening', 'tasbih', today);
    progress = result.progress;
    assert.equal(progress.evening.tasbih, count);
    assert.equal(result.sound, count === 100 ? 'complete' : 'tick');
  }
});
test('counter does not modify another period or the original stored object', () => {
  const stored = { day: today, morning: { contentment: 1 }, evening: { contentment: 2 } };
  const result = incrementRecitation(stored, 'morning', 'contentment', today);
  assert.equal(result.progress.morning.contentment, 2);
  assert.equal(result.progress.evening.contentment, 2);
  assert.equal(stored.morning.contentment, 1);
});
test('midnight resets the persisted day before the next tap', () => {
  const result = incrementRecitation({ day: '2026-11-27', morning: { contentment: 3 }, evening: {} }, 'morning', 'contentment', today);
  assert.equal(result.progress.day, today);
  assert.equal(result.progress.morning.contentment, 1);
  assert.equal(result.sound, 'tick');
});
test('unknown identifiers and wrong periods cannot alter progress', () => {
  assert.throws(() => incrementRecitation(null, 'morning', 'not-real', today));
  assert.throws(() => incrementRecitation(null, 'evening', 'morning-opening', today));
  assert.throws(() => incrementRecitation(null, 'invalid', 'tasbih', today));
});
