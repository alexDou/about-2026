import type { MessageId } from "../../../i18n";
import { TAKEOVER_GROUP_IDS, TAKEOVER_GROUPS } from "./config";
import type { Takeover, TakeoverGroup, TakeoverGroupId, TakeoverId, WhatIDoContent } from "./types";

const group = (id: TakeoverGroupId): TakeoverGroup => ({
  id,
  name: `what-i-do.group.${id}.name`,
});

const takeover = (id: TakeoverId, groupId: TakeoverGroupId, benefits?: MessageId): Takeover => ({
  id,
  group: groupId,
  title: `what-i-do.takeover.${id}.title`,
  description: `what-i-do.takeover.${id}.description`,
  ...(benefits === undefined ? {} : { benefits }),
});

/** The What I do Panel's content: which message each piece of it reads. */
export const WHAT_I_DO_CONTENT: WhatIDoContent = {
  groups: TAKEOVER_GROUP_IDS.map(group),
  takeovers: [
    takeover("placeholderSystemDesign", TAKEOVER_GROUPS.systemDesign),
    takeover("placeholderAi", TAKEOVER_GROUPS.ai, "what-i-do.takeover.placeholderAi.benefits"),
    takeover("placeholderFrontend", TAKEOVER_GROUPS.frontend),
    takeover(
      "placeholderBackend",
      TAKEOVER_GROUPS.backend,
      "what-i-do.takeover.placeholderBackend.benefits",
    ),
    takeover("placeholderCloudDevops", TAKEOVER_GROUPS.cloudDevops),
    takeover("placeholderRnd", TAKEOVER_GROUPS.rnd),
  ],
};
