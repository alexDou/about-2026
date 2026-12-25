import { useRef } from "octane";
import { useIntl } from "@/hooks/use-intl";
import { KEYS } from "@/utils/keys";
import { PinButton } from "./pin-button";
import { TakeoverCardBody } from "./takeover-card-body";
import { POINTER_TYPES, TAKEOVER_CARD_TONES } from "./config";
import { useCardState } from "./hooks/use-card-state";
import styles from "./styles.module.css";
import type { TTakeoverCardProps } from "./types";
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
}: TTakeoverCardProps) @{
  const intl = useIntl();
  const {
    cardIsOpen,
    cardIsHeld,
    frontRef,
    pinRef,
    hoverCard,
    unhoverCard,
    holdCard,
    holdCardByKeyboard,
    releaseCard,
  } = useCardState();
  // The pointer type of the last pointerdown, for a click that does not say its own (Safari).
  const lastPointerDown = useRef("");
  // The front is a button reached with Tab until the card is held.
  const frontRole = cardIsHeld ? undefined : "button";

  <li
    class={[
      styles["takeover-card"],
      styles[`takeover-card--${TAKEOVER_CARD_TONES[group]}`],
      cardIsOpen && styles["takeover-card--open"],
    ]}
    onPointerEnter={(event: PointerEvent) => {
      if (event.pointerType === POINTER_TYPES.mouse) hoverCard();
    }}
    onPointerLeave={(event: PointerEvent) => {
      if (event.pointerType === POINTER_TYPES.mouse) unhoverCard();
    }}
  >
    /* oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- the role is dynamic: a button until the card is held, none after. */
    <div
      class={styles["takeover-card__front"]}
      ref={frontRef}
      role={frontRole}
      tabIndex={cardIsHeld ? undefined : 0}
      inert={cardIsHeld}
      onPointerDown={(event: PointerEvent) => {
        lastPointerDown.current = event.pointerType;
      }}
      onClick={(event: MouseEvent) => {
        // A mouse hovers, so a click of it does nothing; a tap, a pen or a screen reader holds.
        const type = clickPointerType(event, lastPointerDown.current);
        if (type !== POINTER_TYPES.mouse) holdCard();
      }}
      onKeyDown={(event: KeyboardEvent) => {
        if (event.key !== KEYS.enter) return;
        event.preventDefault();
        holdCardByKeyboard();
      }}
    >
      <span class={styles["takeover-card__group"]}>{intl.formatMessage({ id: groupName })}</span>
      <h2 class={styles["takeover-card__title"]}>{intl.formatMessage({ id: title })}</h2>
      <em class={styles["takeover-card__details"]}>
        {intl.formatMessage({ id: "what-i-do.seeDetails" })}
      </em>
    </div>
    <div class={styles["takeover-card__back"]} inert={!cardIsOpen}>
      <div class={styles["takeover-card__pin"]}>
        <PinButton
          held={cardIsHeld}
          onClick={() => (cardIsHeld ? releaseCard() : holdCard())}
          onKeyDown={(event: KeyboardEvent) => {
            // Enter held down since the front repeats onto the unpin, and would click it at once.
            if (event.key === KEYS.enter && event.repeat) event.preventDefault();
            if (event.key !== KEYS.escape || !cardIsHeld) return;
            // Only a held card with focus: any other Escape reaches the Expanded panel.
            event.stopPropagation();
            releaseCard();
          }}
          buttonRef={pinRef}
        />
      </div>
      <TakeoverCardBody description={description} benefits={benefits} />
    </div>
  </li>;
}
