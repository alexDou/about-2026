import { ACTION_BUTTON_PANELS, ActionButton } from "@/components/ui/action-button";
import { useIntl } from "@/hooks/use-intl";
import type { TShuffleButtonProps } from "./types";

/** Shuffle: asks for a new random order of the cards. */
export function ShuffleButton({ onShuffle }: TShuffleButtonProps) @{
  const intl = useIntl();

  <ActionButton
    label={intl.formatMessage({ id: "what-i-do.shuffle" })}
    panel={ACTION_BUTTON_PANELS.whatIDo}
    onClick={onShuffle}
  />;
}
