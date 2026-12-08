import { CloseButton } from "@/components/ui/close-button";
import { useEscapeKey } from "@/hooks/use-escape-key";
import styles from "./styles.module.css";
import type { TExpandedPanelProps } from "./types";

/**
 * The one Panel opened to fill Explore: its page, a close button in the tone it is given, and
 * Escape to close.
 */
export function ExpandedPanel({
  closeLabel,
  closeTone,
  onClose,
  children,
}: TExpandedPanelProps) @{
  useEscapeKey(onClose);

  <div class={styles["expanded-panel"]}>
    // First, so it comes first in the tab order; it sits over the page's top-right corner.
    <div class={styles["expanded-panel__close"]}>
      <CloseButton label={closeLabel} tone={closeTone} onClick={onClose} />
    </div>
    <div class={styles["expanded-panel__page"]}>{children}</div>
  </div>;
}
