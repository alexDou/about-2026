import { useIntl } from "../../../../../hooks/use-intl";
import { TITLE_BY_PANEL } from "../../config";
import styles from "./styles.module.css";
import type { PanelLabelProps } from "./types";

/** A Panel's title, as a link to the Panel's URL. */
export function PanelLabel({ panel, href, onClick }: PanelLabelProps) @{
  const intl = useIntl();

  <a class={styles["panel-label"]} href={href} onClick={onClick}>
    {intl.formatMessage({ id: TITLE_BY_PANEL[panel] })}
  </a>;
}
