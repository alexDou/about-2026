import type { TChatPanelContent } from "../types";

export type TAnswerAnnouncerProps = Pick<TChatPanelContent, "thinking" | "refusal"> & {
  /** Follows the last answer of a Conversation that is used up. */
  full: TChatPanelContent["notices"]["full"];
};
