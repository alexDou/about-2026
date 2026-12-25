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
