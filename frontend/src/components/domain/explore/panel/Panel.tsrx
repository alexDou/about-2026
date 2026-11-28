import "octane/signals";
import cx from "classnames";
import { entering$, titleShown } from "../motion";
import { PanelLabel } from "./panel-label";
import { PanelSubLabel } from "./panel-sub-label";
import styles from "./styles.module.css";
import type { PanelProps } from "./types";

/**
 * One area of Explore: its label (the title, a link to the Panel's URL) and its Sublabel when it has
 * one. Its title fades in as the last step of Explore's entrance and tells Explore's motion.
 */
export function Panel({ panel, href, onClick }: PanelProps) @{
  <div class={cx(styles["panel"], entering$.get() && styles["panel--entering"])}>
    <div
      class={styles["panel__content"]}
      onAnimationEnd={(event) => {
        // The title's fade-in is the last step of the entrance; animations inside it are not.
        if (event.target === event.currentTarget) titleShown(panel);
      }}
    >
      <PanelLabel panel={panel} href={href} onClick={onClick} />
      <PanelSubLabel panel={panel} />
    </div>
  </div>;
}
