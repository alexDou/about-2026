import { useIntl } from "@/hooks/use-intl";
import styles from "./styles.module.css";
import type { HeadingProps } from "./types";

/**
 * The heading of a page, from a message. Not a tab stop, but code can focus it: opening a Panel
 * moves focus here. A page whose design opens with something else hides it from sight only
 * (`visuallyHidden`).
 */
export function Heading({ message, visuallyHidden = false }: HeadingProps) @{
  const intl = useIntl();

  <h1
    class={[styles["heading"], visuallyHidden && styles["heading--visually-hidden"]]}
    tabIndex={-1}
  >
    {intl.formatMessage({ id: message })}
  </h1>;
}
