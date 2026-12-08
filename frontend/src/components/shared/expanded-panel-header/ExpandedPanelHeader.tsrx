import { useIntl } from "@/hooks/use-intl";
import { Heading } from "../../ui/heading";
import { Subtitle } from "../../ui/subtitle";
import styles from "./styles.module.css";
import type { TExpandedPanelHeaderProps } from "./types";

/** The header of an Expanded panel's page: its heading and, if it has one, the subtitle under it. */
export function ExpandedPanelHeader({
  title,
  subtitle,
  titleHidden = false,
}: TExpandedPanelHeaderProps) @{
  const intl = useIntl();

  <header class={styles["expanded-panel-header"]}>
    <Heading text={intl.formatMessage({ id: title })} visuallyHidden={titleHidden} />
    @if (subtitle !== undefined) {
      <Subtitle text={intl.formatMessage({ id: subtitle })} />;
    }
  </header>;
}
