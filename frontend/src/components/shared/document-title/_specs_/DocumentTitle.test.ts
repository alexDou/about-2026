import { render } from "@octanejs/testing-library";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { intlWrapper } from "@/i18n";
import { DOCUMENT_TITLE_PAGES } from "../config";
import { DocumentTitle } from "../DocumentTitle.tsrx";

beforeEach(() => {
  // The static title index.html carries until JS runs.
  document.head.innerHTML = "<title>Static title</title>";
});
afterEach(() => {
  document.head.innerHTML = "";
});

describe("DocumentTitle", () => {
  it("titles the document with the site's name on the site's own pages", () => {
    render(DocumentTitle, { props: { page: DOCUMENT_TITLE_PAGES.site }, wrapper: intlWrapper() });
    expect(document.title).toBe("A.Durnev portfolio");
  });

  it("titles a Panel's page with the Panel and the site", () => {
    render(DocumentTitle, { props: { page: DOCUMENT_TITLE_PAGES.skills }, wrapper: intlWrapper() });
    expect(document.title).toBe("Skills · A.Durnev portfolio");
  });

  it("takes the title from the messages", () => {
    render(DocumentTitle, {
      props: { page: DOCUMENT_TITLE_PAGES.contact },
      wrapper: intlWrapper({
        "site.title": "Site",
        "explore.panel.contact.title": "Kontakt",
        "explore.expanded.documentTitle": "{site} / {panel}",
      }),
    });
    expect(document.title).toBe("Site / Kontakt");
  });

  it("renders nothing, and gives the static title back when it unmounts", () => {
    const { container, unmount } = render(DocumentTitle, {
      props: { page: DOCUMENT_TITLE_PAGES.site },
      wrapper: intlWrapper(),
    });
    expect(container).toBeEmptyDOMElement();
    expect(document.head.querySelectorAll("title")).toHaveLength(1);
    unmount();
    expect(document.title).toBe("Static title");
  });
});
