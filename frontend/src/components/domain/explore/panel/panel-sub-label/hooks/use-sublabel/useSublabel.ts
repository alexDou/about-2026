import { useEffect, useState } from "octane";
import { useIntl } from "../../../../../../../hooks/use-intl";
import { PANELS } from "../../../../../../../hooks/use-route";
import type { PanelId } from "../../../../../../../hooks/use-route";
import type { MessageId } from "../../../../../../../i18n";
import type { UseSublabel } from "./types";

/**
 * The text of a Panel's Sublabel: its message. What I do counts its Takeovers, so its message waits
 * for that content, loaded the first time it is needed: until then the text is empty (the message
 * cannot be formatted without the count).
 */
export function useSublabel(panel: PanelId, id: MessageId): UseSublabel {
  const intl = useIntl();
  const [subLabel, setSubLabel] = useState<string>(
    panel === PANELS.whatIDo ? "" : intl.formatMessage({ id }),
  );

  useEffect(() => {
    if (panel !== PANELS.whatIDo) return;
    let current = true;
    void import("../../../../../../../pages/what-i-do").then(({ WHAT_I_DO_CONTENT }) => {
      if (current) {
        setSubLabel(intl.formatMessage({ id }, { count: WHAT_I_DO_CONTENT.takeovers.length }));
      }
    });
    return () => {
      current = false;
    };
  });

  return { subLabel };
}
