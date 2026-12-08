import { ACTION_BUTTON_PANELS } from "@/components/ui/action-button";
import { CopyButton } from "@/components/ui/copy-button";
import { useIntl } from "@/hooks/use-intl";
import type { TCopyTakeoversProps } from "./types";
import { buildTakeoversText } from "./utils";

/** Copy takeovers: puts all the Takeovers on the clipboard as plain, structured text, whatever order the cards are in on screen. */
export function CopyTakeovers({ groups, takeovers }: TCopyTakeoversProps) @{
  const intl = useIntl();

  <CopyButton
    label={intl.formatMessage({ id: "what-i-do.copyTakeovers" })}
    copiedLabel={intl.formatMessage({ id: "what-i-do.copied" })}
    panel={ACTION_BUTTON_PANELS.whatIDo}
    getText={() =>
      buildTakeoversText(groups, takeovers, {
        message: (id) => intl.formatMessage({ id }),
        benefits: intl.formatMessage({ id: "what-i-do.benefits" }),
      })
    }
  />;
}
