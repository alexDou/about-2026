import { ChatPanel } from "../../components/domain/chat/chat-panel";
import { OfflineNote } from "../../components/domain/offline-note";
import { ExpandedPanelHeader } from "../../components/shared/expanded-panel-header";
import { CHAT_CONTENT } from "./content";
import styles from "./styles.module.css";

/**
 * The Chat with me Panel's page: the heading with the Agent's greeting as its subtitle, then the
 * chat, or the offline note in its place while the backend is down.
 */
export function ChatWithMePage() @{
  <section class={styles["chat-with-me-page"]}>
    <div class={styles["chat-with-me-page__intro"]}>
      <ExpandedPanelHeader title={CHAT_CONTENT.title} subtitle={CHAT_CONTENT.greeting} />
      <OfflineNote />
    </div>
    <ChatPanel content={CHAT_CONTENT} />
  </section>;
}
