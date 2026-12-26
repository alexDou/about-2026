// The Contact request email, sent through the Worker's `send_email` binding (Cloudflare Email Service,
// ADR 0006). Nothing is stored (ADR 0005).

import { NOT_GIVEN, OWNER_TIME_ZONE } from "./config";
import type { TAddresses, TContactRequest, TEmail, TMailer, TMailerSettings } from "./types";

/** One bare address: no display name, no list. */
const EMAIL_ADDRESS = /^[^@\s<>,;"()]+@[^@\s<>,;"()]+\.[^@\s<>,;"()]+$/u;

/** Swedish dates are ISO dates: `2026-11-20 14:05`. */
const OWNER_TIME = new Intl.DateTimeFormat("sv-SE", {
  timeZone: OWNER_TIME_ZONE,
  dateStyle: "short",
  timeStyle: "short",
});

/** One line, so a value can never open another header. */
function header(value: string): string {
  return value.replace(/[\r\n]+/gu, " ");
}

export function buildEmail(
  { name, company, position, contact }: TContactRequest,
  { from, to }: TAddresses,
  sentAt: Date,
): TEmail {
  const replyTo = contact && EMAIL_ADDRESS.test(contact) ? { replyTo: contact } : {};
  return {
    from: header(from),
    to: header(to),
    subject: header(`Contact request: ${name}, ${company}`),
    text: [
      `Name: ${name}`,
      `Company: ${company}`,
      `Position: ${position ?? NOT_GIVEN}`,
      `Contact: ${contact ?? NOT_GIVEN}`,
      `Sent: ${OWNER_TIME.format(sentAt)} (${OWNER_TIME_ZONE})`,
    ].join("\n"),
    ...replyTo,
  };
}

export function createMailer({ binding, from, to }: TMailerSettings): TMailer {
  return {
    send: async (request, sentAt) => {
      const email = buildEmail(request, { from, to }, sentAt);
      try {
        await binding.send(email);
        return true;
      } catch {
        // Without the error: its text may echo the Visitor's details.
        console.warn("Contact email not sent");
        return false;
      }
    },
  };
}
