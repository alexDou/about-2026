import type { TMessageId } from "../../../../../i18n";

export type TRoleEntryRole = {
  title: TMessageId;
  company: TMessageId;
  period: TMessageId;
  place: TMessageId;
  intro?: TMessageId;
  highlights: readonly TMessageId[];
  technologies: TMessageId;
};

export type TRoleEntryProps = {
  role: TRoleEntryRole;
  technologiesLabel: TMessageId;
  /** "{company} · {period} · {place}". */
  roleLine: TMessageId;
};
