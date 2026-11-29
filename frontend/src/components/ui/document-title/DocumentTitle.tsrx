import { useDocumentTitle } from "@/hooks/use-document-title";
import { useIntl } from "@/hooks/use-intl";
import { DOCUMENT_TITLE_PAGES, PANEL_NAME_BY_PAGE } from "./config";
import type { DocumentTitleProps } from "./types";

/**
 * The document's title for a page, from the messages: the site's name, or "{panel} · {site}" for
 * a Panel. It renders nothing: `useDocumentTitle` sets the title while it is mounted and gives the
 * earlier one back when it goes.
 */
export function DocumentTitle({ page }: DocumentTitleProps) @{
  const intl = useIntl();
  const site = intl.formatMessage({ id: "site.title" });

  useDocumentTitle(
    page === DOCUMENT_TITLE_PAGES.site
      ? site
      : intl.formatMessage(
          { id: "explore.expanded.documentTitle" },
          { panel: intl.formatMessage({ id: PANEL_NAME_BY_PAGE[page] }), site },
        ),
  );

  <></>;
}
