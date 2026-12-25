import type { TChatPanelContent } from "../types";

export type TStarterQuestionsProps = TChatPanelContent["starters"] & {
  /** Gets the text of the question the Visitor clicked. */
  onPick: (question: string) => void;
};
