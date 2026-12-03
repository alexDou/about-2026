import type { OctaneNode } from "octane";
import type { PanelTone } from "../types";

export type ExpandedPanelProps = {
  /** The close button's `title` and accessible name, e.g. "Close Skills". */
  closeLabel: string;
  /** The tone of the Panel next to this one, in Explore order: the close button is painted in it. */
  nextTone: PanelTone;
  /** Closes the Panel: the close button and Escape call it. */
  onClose: () => void;
  /** The Panel's page. */
  children?: OctaneNode;
};
