import type { TMessageId } from "../../../../i18n";

export type TAboutEducationCardProps = {
  heading: TMessageId;
  education: {
    degree: TMessageId;
    school: TMessageId;
    place: TMessageId;
    year: TMessageId;
    /** One sentence on the product and business thinking the degree built. */
    business: TMessageId;
    /** "{school} · {place} · {year}". */
    line: TMessageId;
  };
};
