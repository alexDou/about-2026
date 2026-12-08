import type { DOCUMENT_TITLE_PAGES } from "./config";

export type TDocumentTitlePage = (typeof DOCUMENT_TITLE_PAGES)[keyof typeof DOCUMENT_TITLE_PAGES];

export type TDocumentTitleProps = {
  /** The page the title names. */
  page: TDocumentTitlePage;
};
