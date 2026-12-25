import type { TAgentMessage } from "../../../conversation";
import type { TChatPanelContent } from "../../types";

export type TAgentAnswerProps = Pick<TChatPanelContent, "refusal" | "contactLink"> & {
  answer: TAgentMessage;
};

/** A piece of an answer: plain text, or the address of a link. */
export type TTextPart = { readonly text: string; readonly isLink: boolean };
