import type { TPanelId, TRouteLink } from "@/hooks/use-route";

export type TPanelLabelProps = {
  panel: TPanelId;
  /** The Panel's URL, for the browser's own handling (new tab). */
  href: TRouteLink["href"];
  /** Opens the Panel in the app. */
  onClick: TRouteLink["onClick"];
};
