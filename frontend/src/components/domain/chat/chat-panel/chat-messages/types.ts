import type { TChatMessage, TChatPanelContent } from "../types";

export type TChatMessagesProps = {
  /** The list's name. */
  label: TChatPanelContent["conversation"];
  senders: TChatPanelContent["senders"];
  messages: readonly TChatMessage[];
};
