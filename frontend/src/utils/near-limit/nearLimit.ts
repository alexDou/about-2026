/** A text is near its limit once it holds more than this share of it. */
const NEAR_LIMIT_FROM = 0.8;

/** Whether a text of `length` characters is near `limit`, so its field shows a counter. */
export function nearLimit(length: number, limit: number): boolean {
  return length > limit * NEAR_LIMIT_FROM;
}
