import { useDocumentTitle } from "@/hooks/use-document-title";
import { useIntl } from "@/hooks/use-intl";
import { TITLE_BY_PANEL } from "@/hooks/use-route";
import { DOCUMENT_TITLE_PAGES } from "./config";
import type { TDocumentTitleProps } from "./types";

/**
 * The document's title for a page, from the messages: the site's name, or "{panel} · {site}" for
 * a Panel. It renders nothing: `useDocumentTitle` sets the title while it is mounted and gives the
 * earlier one back when it goes.
 */
export function DocumentTitle({ page }: TDocumentTitleProps) @{
  const intl = useIntl();
  const site = intl.formatMessage({ id: "site.title" });

  useDocumentTitle(
    page === DOCUMENT_TITLE_PAGES.site
      ? site
      : intl.formatMessage(
          { id: "explore.expanded.documentTitle" },
          { panel: intl.formatMessage({ id: TITLE_BY_PANEL[page] }), site },
        ),
  );

  <></>;
}
