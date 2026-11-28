import { useState } from "octane";
import { TakeoverCard } from "./takeover-card";
import styles from "./styles.module.css";
import type { TakeoverCardsProps } from "./types";
import { shuffled } from "./utils";

/** Every Takeover as a flip card, in a centred grid, in a random order dealt when it opens. */
export function TakeoverCards({ groups, takeovers }: TakeoverCardsProps) @{
  const [order] = useState(() => shuffled(takeovers, Math.random));
  const groupNames = new Map(groups.map((group) => [group.id, group.name]));

  <ul class={styles["takeover-cards"]}>
    @for (const takeover of order; key takeover.id) {
      <TakeoverCard
        group={takeover.group}
        groupName={groupNames.get(takeover.group)!}
        title={takeover.title}
        description={takeover.description}
        benefits={takeover.benefits}
      />;
    }
  </ul>;
}
