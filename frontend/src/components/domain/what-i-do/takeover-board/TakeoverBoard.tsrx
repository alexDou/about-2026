import { startTransition, useState } from "octane";
import { shuffled } from "@/utils/shuffled";
import { CopyTakeovers } from "./copy-takeovers";
import { TakeoverCards } from "./takeover-cards";
import { ShuffleButton } from "./shuffle-button";
import styles from "./styles.module.css";
import type { TTakeoverBoardProps } from "./types";
import { reshuffled } from "./utils";

/**
 * The Takeovers as the Visitor deals them: a row of controls (Shuffle on the left, Copy takeovers
 * on the right) over the cards. The cards are dealt in a random order when the board opens;
 * Shuffle deals a new one. A new deal remounts the cards, so a held card turns back to its front,
 * and the cards move to their new places as a View Transition where the browser has them.
 */
export function TakeoverBoard({ groups, takeovers }: TTakeoverBoardProps) @{
  const [deal, setDeal] = useState(() => ({
    number: 0,
    order: shuffled(takeovers, Math.random),
  }));

  function shuffle() {
    // From the last deal, not the one rendered: two clicks before a render deal twice.
    startTransition(() =>
      setDeal((last) => ({
        number: last.number + 1,
        order: reshuffled(takeovers, last.order, Math.random),
      })),
    );
  }

  <div class={styles["takeover-board"]}>
    <div class={styles["takeover-board__controls"]}>
      <ShuffleButton onShuffle={shuffle} />
      <CopyTakeovers groups={groups} takeovers={takeovers} />
    </div>
    <TakeoverCards groups={groups} takeovers={deal.order} deal={deal.number} />
  </div>;
}
