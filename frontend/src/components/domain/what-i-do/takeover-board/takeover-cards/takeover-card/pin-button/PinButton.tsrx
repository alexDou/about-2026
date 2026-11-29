import cx from "classnames";
import { ICON_SIZES, Icon } from "@/components/ui/icon";
import { useIntl } from "@/hooks/use-intl";
import pinIcon from "./media/pin.svg";
import unpinIcon from "./media/unpin.svg";
import styles from "./styles.module.css";
import type { PinButtonProps } from "./types";

/**
 * The button in a card back's top-right corner: the pin holds the card with its back up, and once
 * held it is the unpin (a crossed-out pin) that lets it go. A touch screen shows only the unpin.
 */
export function PinButton({ held, onClick, onKeyDown, buttonRef }: PinButtonProps) @{
  const intl = useIntl();

  <button
    type="button"
    class={cx(styles["pin-button"], held && styles["pin-button--held"])}
    ref={buttonRef}
    aria-label={intl.formatMessage({ id: held ? "what-i-do.unpin" : "what-i-do.pin" })}
    onClick={onClick}
    onKeyDown={onKeyDown}
  >
    <Icon media={held ? unpinIcon : pinIcon} size={ICON_SIZES.small} />
  </button>;
}
