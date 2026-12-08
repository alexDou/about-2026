import type { TMessageId } from "../../../../i18n";
import type { TRoleEntryRole } from "./role-entry";

export type TAboutRolesCardProps = {
  heading: TMessageId;
  /** The label before each Role's technologies line. */
  technologiesLabel: TMessageId;
  /** "{company} · {period} · {place}", the line under each Role's title. */
  roleLine: TMessageId;
  /** In the order they show: newest first. */
  roles: readonly TRoleEntryRole[];
};
