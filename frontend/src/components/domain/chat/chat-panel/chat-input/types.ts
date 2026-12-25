import type { RefObject } from "octane";
import type { TChatPanelContent } from "../types";

export type TChatInputProps = {
  content: TChatPanelContent["input"];
  /** The text area, for a parent that moves the focus to it. */
  fieldRef?: RefObject<HTMLTextAreaElement | null>;
  /** The Agent answers: what is typed stays, and goes out only after. */
  busy: boolean;
  /** Gets the message as it goes out: trimmed and never empty. */
  onSend: (message: string) => void;
};
