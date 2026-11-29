export function shuffleEntries(entries, random = Math.random) {
  const shuffled = entries.slice();
  for (let index = shuffled.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]];
  }
  return shuffled;
}

export function reorderUpcoming(currentQueue, currentIndex, originalQueue, shuffle, random = Math.random) {
  const started = currentQueue.slice(0, currentIndex + 1);
  const upcoming = currentQueue.slice(currentIndex + 1);
  if (shuffle) return [...started, ...shuffleEntries(upcoming, random)];
  const remainingIds = new Set(upcoming.map(track => track.id));
  return [...started, ...originalQueue.filter(track => remainingIds.has(track.id))];
}

export function adjacentIndex(index, length, direction, repeat) {
  if (index < 0 || length < 2) return -1;
  const target = index + direction;
  if (target >= 0 && target < length) return target;
  return repeat === 'all' ? (target + length) % length : -1;
}
