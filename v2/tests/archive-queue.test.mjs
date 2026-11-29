import assert from 'node:assert/strict';
import { test } from 'node:test';
import { adjacentIndex, reorderUpcoming, shuffleEntries } from '../music-library/archive-queue.js';

const idList = tracks => tracks.map(track => track.id);
const original = ['a','b','c','d','e'].map(id => ({ id }));

test('shuffle changes order without changing the original list', () => {
  assert.deepEqual(idList(shuffleEntries(original, () => 0)), ['b','c','d','e','a']);
  assert.deepEqual(idList(original), ['a','b','c','d','e']);
});

test('changing shuffle preserves the current and previous tracks', () => {
  const shuffled = reorderUpcoming(original, 1, original, true, () => 0);
  assert.deepEqual(idList(shuffled), ['a','b','d','e','c']);
  assert.deepEqual(idList(reorderUpcoming(shuffled, 2, original, false)), ['a','b','d','c','e']);
});

test('next and previous only wrap in repeat-all mode', () => {
  assert.equal(adjacentIndex(4, 5, 1, 'all'), 0);
  assert.equal(adjacentIndex(0, 5, -1, 'all'), 4);
  assert.equal(adjacentIndex(4, 5, 1, 'off'), -1);
  assert.equal(adjacentIndex(4, 5, 1, 'one'), -1);
  assert.equal(adjacentIndex(2, 5, 1, 'one'), 3);
  assert.equal(adjacentIndex(0, 1, 1, 'all'), -1);
});
