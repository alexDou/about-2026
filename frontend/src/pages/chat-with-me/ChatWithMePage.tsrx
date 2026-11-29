import { OfflineNote } from "../../components/domain/offline-note";
import { ExpandedPanelHeader } from "../../components/shared/expanded-panel-header";
import styles from "./styles.module.css";

/** The Chat with me Panel's page. A shell for now: later units fill it. */
export function ChatWithMePage() @{
  <section class={styles["chat-with-me-page"]}>
    <ExpandedPanelHeader title="explore.panel.chatWithMe.title" />
    <OfflineNote />
  </section>;
}
