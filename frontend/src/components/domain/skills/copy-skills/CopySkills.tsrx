import { CopyButton, COPY_BUTTON_PANELS } from "@/components/ui/copy-button";
import { useIntl } from "@/hooks/use-intl";
import { formatCertificateDate } from "../format-certificate-date";
import type { CopySkillsProps } from "./types";
import { buildSkillsText } from "./utils";

/** Copy skills: puts all the Skills on the clipboard as plain, structured text, whatever is open on screen. */
export function CopySkills({ groups }: CopySkillsProps) @{
  const intl = useIntl();

  <CopyButton
    label={intl.formatMessage({ id: "skills.copySkills" })}
    copiedLabel={intl.formatMessage({ id: "skills.copied" })}
    panel={COPY_BUTTON_PANELS.skills}
    getText={() =>
      buildSkillsText(groups, {
        message: (id) => intl.formatMessage({ id }),
        date: (date) => formatCertificateDate(intl, date),
        certified: intl.formatMessage({ id: "skills.copyCertified" }),
      })
    }
  />;
}
