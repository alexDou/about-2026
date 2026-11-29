/**
 * A copy of `list` in a random order (Fisher–Yates, from the end). `random` gives numbers in
 * [0, 1), as `Math.random` does.
 */
export function shuffled<T>(list: readonly T[], random: () => number): T[] {
  const result = [...list];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
}

/**
 * A new random order of `list`, never `current`'s: when the draw keeps it (as unlikely as it is
 * for a long list), the order moves on by one place.
 */
export function reshuffled<T>(
  list: readonly T[],
  current: readonly T[],
  random: () => number,
): T[] {
  const result = shuffled(list, random);
  const kept = result.every((item, i) => item === current[i]);
  return kept && result.length > 1 ? [...result.slice(1), result[0]!] : result;
}
