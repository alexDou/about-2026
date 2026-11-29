import { useLayoutEffect, useRef, useState } from "octane";
import { useIntl } from "@/hooks/use-intl";
import { PinButton } from "./pin-button";
import { FOCUS_TARGETS, POINTER_TYPES, TAKEOVER_CARD_TONES } from "./config";
import styles from "./styles.module.css";
import type { FocusTarget, TakeoverCardProps } from "./types";
import { clickPointerType } from "./utils";

/**
 * One Takeover as a flip card: its group's name and its title on the front, its description and,
 * where there are some, its Benefits on the back. A mouse hovering it turns it to its back;
 * leaving turns it back. Touch and pen never turn it by hovering.
 *
 * A card can also be held with its back up: by the pin (a mouse), by Enter on its front, which
 * moves the focus to the unpin, or by a tap on its front (touch and pen). The unpin, or Escape
 * while the card has focus, lets it go and returns the focus to the front. While it is held the
 * front is no button and cannot be reached; while the front shows, the back cannot be.
 */
export function TakeoverCard({
  group,
  groupName,
  title,
  description,
  benefits,
}: TakeoverCardProps) @{
  const intl = useIntl();
  const [hovered, setHovered] = useState(false);
  const [held, setHeld] = useState(false);
  const front = useRef<HTMLDivElement | null>(null);
  const pin = useRef<HTMLButtonElement | null>(null);
  // The pointer type of the last pointerdown, for a click that does not say its own (Safari).
  const lastPointerDown = useRef("");
  // Where the focus goes once the card has changed: a hidden face cannot take it before.
  const [focusNext, setFocusNext] = useState<FocusTarget | null>(null);

  useLayoutEffect(() => {
    if (focusNext === FOCUS_TARGETS.pin) pin.current?.focus();
    if (focusNext === FOCUS_TARGETS.front) front.current?.focus();
  });

  function hold(focus: FocusTarget | null) {
    setFocusNext(focus);
    setHeld(true);
  }

  function release() {
    setFocusNext(FOCUS_TARGETS.front);
    setHeld(false);
    // The mouse is still over the card, but the front shows until it leaves and comes back.
    setHovered(false);
  }

  const open = hovered || held;
  // The front is a button reached with Tab until the card is held.
  const frontRole = held ? undefined : "button";

  <li
    class={[
      styles["takeover-card"],
      styles[`takeover-card--${TAKEOVER_CARD_TONES[group]}`],
      open && styles["takeover-card--open"],
    ]}
    onPointerEnter={(event: PointerEvent) => {
      if (event.pointerType === POINTER_TYPES.mouse) setHovered(true);
    }}
    onPointerLeave={(event: PointerEvent) => {
      if (event.pointerType === POINTER_TYPES.mouse) setHovered(false);
    }}
  >
    /* oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- the role is dynamic: a button until the card is held, none after. */
    <div
      class={styles["takeover-card__front"]}
      ref={front}
      role={frontRole}
      tabIndex={held ? undefined : 0}
      inert={held}
      onPointerDown={(event: PointerEvent) => {
        lastPointerDown.current = event.pointerType;
      }}
      onClick={(event: MouseEvent) => {
        // A mouse hovers, so a click of it does nothing; a tap, a pen or a screen reader holds.
        const type = clickPointerType(
          event as MouseEvent & { pointerType?: string },
          lastPointerDown.current,
        );
        if (type !== POINTER_TYPES.mouse) hold(null);
      }}
      onKeyDown={(event: KeyboardEvent) => {
        if (event.key !== "Enter") return;
        event.preventDefault();
        hold(FOCUS_TARGETS.pin);
      }}
    >
      <span class={styles["takeover-card__group"]}>{intl.formatMessage({ id: groupName })}</span>
      <h2 class={styles["takeover-card__title"]}>{intl.formatMessage({ id: title })}</h2>
      <em class={styles["takeover-card__details"]}>
        {intl.formatMessage({ id: "what-i-do.seeDetails" })}
      </em>
    </div>
    <div class={styles["takeover-card__back"]} inert={!open}>
      <div class={styles["takeover-card__pin"]}>
        <PinButton
          held={held}
          onClick={() => (held ? release() : hold(null))}
          onKeyDown={(event: KeyboardEvent) => {
            // Enter held down since the front repeats onto the unpin, and would click it at once.
            if (event.key === "Enter" && event.repeat) event.preventDefault();
            if (event.key !== "Escape" || !held) return;
            // Only a held card with focus: any other Escape reaches the Expanded panel.
            event.stopPropagation();
            release();
          }}
          buttonRef={(button) => {
            pin.current = button;
          }}
        />
      </div>
      <div class={styles["takeover-card__body"]}>
        <p class={styles["takeover-card__text"]}>{intl.formatMessage({ id: description })}</p>
        @if (benefits !== undefined) {
          <p class={styles["takeover-card__text"]}>
            <strong>{`${intl.formatMessage({ id: "what-i-do.benefits" })}:`}</strong>
            {` ${intl.formatMessage({ id: benefits })}`}
          </p>;
        }
      </div>
    </div>
  </li>;
}
