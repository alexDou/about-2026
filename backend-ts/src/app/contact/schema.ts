// The field rules of a Contact request. The frontend checks the same rules first
// (`frontend/src/services/api/contact-schema.ts`), so the two change together.

import { z } from "zod";
import { ALTCHA_MAX_LENGTH } from "@/app/human-check";
import { CONTACT_LIMITS, WEBSITE_MAX_LENGTH } from "./config";

/** Line breaks and tabs become a space, so every value is one line and words stay apart. */
const LINE_BREAKS = /\r\n|[\t\n\v\f\r\u0085\u2028\u2029]/gu;
/** The rest of Unicode category Cc. */
const CONTROL_CHARACTERS = /\p{Cc}/gu;

function clean(value: string): string {
  return value.replace(LINE_BREAKS, " ").replace(CONTROL_CHARACTERS, "").trim();
}

/** Cleaned, and whitespace only is too short. */
function requiredText(limit: number) {
  return z.string().transform(clean).pipe(z.string().min(1).max(limit));
}

/** Cleaned, and whitespace only counts as not given. Left out when not given, never null. */
function optionalText(limit: number) {
  return z
    .string()
    .transform(clean)
    .pipe(z.string().max(limit))
    .transform((value) => value || undefined)
    .optional();
}

/** `POST /api/contact`. `altcha` is the widget's solved payload; `website` is the honeypot. */
export const contactRequestSchema = z.object({
  name: requiredText(CONTACT_LIMITS.name),
  company: requiredText(CONTACT_LIMITS.company),
  position: optionalText(CONTACT_LIMITS.position),
  contact: optionalText(CONTACT_LIMITS.contact),
  altcha: requiredText(ALTCHA_MAX_LENGTH),
  website: optionalText(WEBSITE_MAX_LENGTH),
});

/**
 * What is read before the fields are, whatever else the body holds: the honeypot and the human check.
 * Either is undefined when it cannot be used.
 */
export const contactProbeSchema = z
  .object({
    website: z.string().transform(clean).optional().catch(undefined),
    altcha: requiredText(ALTCHA_MAX_LENGTH).optional().catch(undefined),
  })
  .catch({});
