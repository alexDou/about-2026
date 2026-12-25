import type { TChatMessage } from "../../conversation";
import type { TChatPanelContent } from "../types";

export type TChatMessagesProps = Pick<TChatPanelContent, "senders" | "refusal" | "contactLink"> & {
  /** The list's name. */
  label: TChatPanelContent["conversation"];
  messages: readonly TChatMessage[];
};
