import { ApiStatus } from "../api-status";
import { AnimatedLogo } from "../../ui/animated-logo";
import { DOCUMENT_TITLE_PAGES, DocumentTitle } from "../../ui/document-title";
import { DEFAULT_EXPLORE, useRoute } from "@/hooks/use-route";
import styles from "./styles.module.css";

/** The Landing: the site's title, the logo that opens Explore, and the backend's status under it. */
export function Landing() @{
  const { navigate } = useRoute();

  <main class={styles["landing"]}>
    <DocumentTitle page={DOCUMENT_TITLE_PAGES.site} />
    <AnimatedLogo label="landing.logo.label" onClick={() => navigate(DEFAULT_EXPLORE)} />
    <ApiStatus />
  </main>;
}
