import { ContactForm } from "../../components/domain/contact/contact-form";
import { ContactPanel } from "../../components/domain/contact/contact-panel";
import { OfflineNote } from "../../components/domain/offline-note";
import { Heading } from "../../components/ui/heading";
import { Subtitle } from "../../components/ui/subtitle";
import { CONTACT_CONTENT } from "./content";
import globe from "./media/globe.svg";
import styles from "./styles.module.css";

/**
 * The Contact Panel's page: the heading and its subtitle, then the form and the info block beside
 * it, which the panel lays out.
 */
export function ContactPage() @{
  <section class={styles["contact-page"]}>
    <header class={styles["contact-page__header"]}>
      <Heading message={CONTACT_CONTENT.title} />
      <Subtitle message={CONTACT_CONTENT.subtitle} />
    </header>
    <OfflineNote />
    <ContactPanel content={CONTACT_CONTENT} media={{ globe }}>
      <ContactForm content={CONTACT_CONTENT.form} />
    </ContactPanel>
  </section>;
}
