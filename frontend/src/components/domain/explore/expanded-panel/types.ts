import type { OctaneNode } from "octane";
import type { PanelTone } from "../types";

export type ExpandedPanelProps = {
  /** The close button's `title` and accessible name, e.g. "Close Skills". */
  closeLabel: string;
  /** The tone the close button is drawn in (`CLOSE_TONE_BY_PANEL`). */
  closeTone: PanelTone;
  /** Closes the Panel: the close button and Escape call it. */
  onClose: () => void;
  /** The Panel's page. */
  children?: OctaneNode;
};
