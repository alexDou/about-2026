import { OfflineNote } from "../../components/domain/offline-note";
import { Heading } from "../../components/ui/heading";
import styles from "./styles.module.css";

/** The Chat with me Panel's page. A shell for now: later units fill it. */
export function ChatWithMePage() @{
  <section class={styles["chat-with-me-page"]}>
    <Heading message="explore.panel.chatWithMe.title" />
    <OfflineNote />
  </section>;
}
