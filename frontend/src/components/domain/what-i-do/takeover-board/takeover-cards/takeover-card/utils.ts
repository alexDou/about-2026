/**
 * The type of pointer behind a click: the click's own `pointerType` where the browser gives one
 * (Chromium and Firefox send a `PointerEvent`; it is empty for a key or a screen reader), else the
 * last pointerdown's (Safari sends a plain `MouseEvent`), else empty when no pointer made the click.
 */
export function clickPointerType(
  click: { pointerType?: string; detail: number },
  lastPointerDown: string,
): string {
  if (typeof click.pointerType === "string") return click.pointerType;
  return click.detail === 0 ? "" : lastPointerDown;
}
