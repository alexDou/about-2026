import type { DOCUMENT_TITLE_PAGES } from "./config";

export type DocumentTitlePage = (typeof DOCUMENT_TITLE_PAGES)[keyof typeof DOCUMENT_TITLE_PAGES];

export type DocumentTitleProps = {
  /** The page the title names. */
  page: DocumentTitlePage;
};
