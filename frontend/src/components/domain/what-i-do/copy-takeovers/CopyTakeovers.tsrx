import { useClipboard } from "@/hooks/use-clipboard";
import { useIntl } from "@/hooks/use-intl";
import { COPIED_MS } from "./config";
import styles from "./styles.module.css";
import type { CopyTakeoversProps } from "./types";
import { buildTakeoversText } from "./utils";

/**
 * Copy takeovers: a button that puts all the Takeovers on the clipboard as plain, structured
 * text, whatever order the cards are in on screen. "Copied" shows to its left for a moment, in a
 * status region that is always in the page, so screen readers announce it when its text appears.
 */
export function CopyTakeovers({ groups, takeovers }: CopyTakeoversProps) @{
  const intl = useIntl();
  const { copied, copy } = useClipboard(COPIED_MS);

  const copyAll = () =>
    copy(
      buildTakeoversText(groups, takeovers, {
        message: (id) => intl.formatMessage({ id }),
        benefits: intl.formatMessage({ id: "what-i-do.copyBenefits" }),
      }),
    );

  <div class={styles["copy-takeovers"]}>
    <output class={styles["copy-takeovers__status"]}>
      {copied ? intl.formatMessage({ id: "what-i-do.copied" }) : ""}
    </output>
    <button type="button" class={styles["copy-takeovers__button"]} onClick={copyAll}>
      {intl.formatMessage({ id: "what-i-do.copyTakeovers" })}
    </button>
  </div>;
}
