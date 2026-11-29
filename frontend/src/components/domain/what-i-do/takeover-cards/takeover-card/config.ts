/**
 * The Takeover groups a card can belong to, each with its tone: the part of the card's class
 * (`takeover-card--<tone>`) that gives it the group's colours.
 */
export const TAKEOVER_CARD_TONES = {
  systemDesign: "system-design",
  ai: "ai",
  frontend: "frontend",
  backend: "backend",
  cloudDevops: "cloud-devops",
  rnd: "rnd",
} as const;

/** The pointer types a card tells apart: a mouse hovers and never taps, so it never holds by a click. */
export const POINTER_TYPES = {
  mouse: "mouse",
} as const;

/** Where the focus goes after a card is held or let go: the unpin, or the front. */
export const FOCUS_TARGETS = {
  pin: "pin",
  front: "front",
} as const;
