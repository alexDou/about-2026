import { useIntl } from "@/hooks/use-intl";
import { SEPARATOR } from "./config";
import styles from "./styles.module.css";
import type { TStarterQuestionsProps } from "./types";

/** Ready-made questions a Visitor sends with one click, with a separator between them. */
export function StarterQuestions({ label, questions, onPick }: TStarterQuestionsProps) @{
  const intl = useIntl();

  <fieldset class={styles["starter-questions"]} aria-label={intl.formatMessage({ id: label })}>
    @for (const question of questions; index i; key question) {
      const text = intl.formatMessage({ id: question });
      <>
        @if (i > 0) {
          <span class={styles["starter-questions__separator"]} aria-hidden="true">
            {SEPARATOR}
          </span>;
        }
        <button
          type="button"
          class={styles["starter-questions__question"]}
          onClick={() => onPick(text)}
        >
          {text as string}
        </button>
      </>;
    }
  </fieldset>;
}
