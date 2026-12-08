import { ViewTransition } from "octane";
import { TakeoverCard } from "./takeover-card";
import styles from "./styles.module.css";
import type { TTakeoverCardsProps } from "./types";

/**
 * Every Takeover as a flip card, in a centred grid, in the order given. A card keeps its place in
 * the list by its Takeover and the deal; a new deal makes every card new, so none keeps what it
 * was doing. Each card is one View Transition boundary named by its Takeover, so the cards
 * move to their new places when the order changes inside a transition.
 */
export function TakeoverCards({ groups, takeovers, deal }: TTakeoverCardsProps) @{
  const groupNames = new Map(groups.map((group) => [group.id, group.name]));

  <ul class={styles["takeover-cards"]}>
    @for (const takeover of takeovers; key `${deal}:${takeover.id}`) {
      <ViewTransition name={`takeover-${takeover.id}`} default="takeover-cards__card">
        <TakeoverCard
          group={takeover.group}
          groupName={groupNames.get(takeover.group)!}
          title={takeover.title}
          description={takeover.description}
          benefits={takeover.benefits}
        />
      </ViewTransition>;
    }
  </ul>;
}
