import type { OctaneNode } from "octane";
import type { TPanelTone } from "../types";
import type { SLOT_VIEWS } from "./config";

/** What stands in a slot: the Panel, a Stripe, or the Expanded panel. It sets the slot's size. */
export type TSlotView = (typeof SLOT_VIEWS)[keyof typeof SLOT_VIEWS];

export type TSlotProps = {
  tone: TPanelTone;
  view: TSlotView;
  children?: OctaneNode;
};
