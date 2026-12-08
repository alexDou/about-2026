import type { OctaneNode } from "octane";
import type { TMessageId } from "../../../../i18n";
import type { TProfile } from "../../../ui/social-links";

/** A profile link as the panel gets it: its name as a message id. */
export type TContactPanelProfile = Omit<TProfile, "label"> & { label: TMessageId };

/** What the panel says, as message ids, and where the Owner's profiles are. */
export type TContactPanelContent = {
  remote: TMessageId;
  profiles: readonly TContactPanelProfile[];
  notice: TMessageId;
  /** The line that explains the form's asterisk. */
  required: TMessageId;
};

/** The files the panel draws from: the page owns them and passes them down. */
export type TContactPanelMedia = {
  /** The icon beside "Remote, worldwide". */
  globe: string;
};

export type TContactPanelProps = {
  content: TContactPanelContent;
  media: TContactPanelMedia;
  /** The form: its fields and its button become items of the grid, in its `fields` and `submit` areas. */
  children?: OctaneNode;
};
