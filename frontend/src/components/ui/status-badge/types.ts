import type { STATUS_TONES } from "./config";

export type TStatusTone = (typeof STATUS_TONES)[keyof typeof STATUS_TONES];

export type TStatusBadgeProps = {
  label: string;
  tone: TStatusTone;
};
