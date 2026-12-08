import { useLayoutEffect, useRef, useState } from "octane";
import { FOCUS_TARGETS } from "./config";
import type { TFocusTarget, TUseCardStateResult } from "./types";

/**
 * What a Takeover card is doing: hovered by a mouse, held with its back up, and where the focus
 * goes when that changes. A card is open while it is hovered or held; the unpin lets go of the
 * hold and nothing else.
 */
export function useCardState(): TUseCardStateResult {
  const [hovered, setHovered] = useState(false);
  const [held, setHeld] = useState(false);
  const frontRef = useRef<HTMLDivElement | null>(null);
  const pinRef = useRef<HTMLButtonElement | null>(null);
  // Where the focus goes once the card has changed: a hidden face cannot take it before.
  const [focusNext, setFocusNext] = useState<TFocusTarget | null>(null);

  useLayoutEffect(() => {
    if (focusNext === FOCUS_TARGETS.pin) pinRef.current?.focus();
    if (focusNext === FOCUS_TARGETS.front) frontRef.current?.focus();
  });

  function hold(focus: TFocusTarget | null) {
    setFocusNext(focus);
    setHeld(true);
  }

  return {
    cardIsOpen: hovered || held,
    cardIsHeld: held,
    frontRef,
    pinRef,
    hoverCard: () => setHovered(true),
    unhoverCard: () => setHovered(false),
    holdCard: () => hold(null),
    holdCardByKeyboard: () => hold(FOCUS_TARGETS.pin),
    releaseCard: () => {
      setFocusNext(FOCUS_TARGETS.front);
      setHeld(false);
    },
  };
}
