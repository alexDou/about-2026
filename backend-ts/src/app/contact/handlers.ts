// `GET /api/contact/challenge` and `POST /api/contact`. Nothing is stored (ADR 0005): the request is
// checked, then emailed.

import type { z } from "zod";
import { errorResponse, readJson } from "@/app/http";
import { challengeResponse } from "@/app/human-check";
import { CONTACT_STATUS, FIELD_ERROR } from "./config";
import { contactProbeSchema, contactRequestSchema } from "./schema";
import type { TContactDependencies, TFieldError } from "./types";

export async function getContactChallenge(
  _request: Request,
  { humanCheck }: Pick<TContactDependencies, "humanCheck">,
): Promise<Response> {
  return challengeResponse(humanCheck);
}

/**
 * The order: honeypot, rate limit, human check, fields, mail. The human check comes before the fields
 * so that a bot learns nothing about the field rules.
 */
export async function submitContact(
  request: Request,
  { mailer, humanCheck, contactRateLimit, now }: TContactDependencies,
): Promise<Response> {
  const body = await readJson(request);
  const { website, altcha } = contactProbeSchema.parse(body);
  if (website) {
    // A bot is told it succeeded, so it does not adapt. Nothing is sent.
    return new Response(null, { status: CONTACT_STATUS.sent });
  }
  const limit = await contactRateLimit.findReached(request);
  if (limit) {
    console.warn(`Contact limit reached: ${limit}`);
    return errorResponse(CONTACT_STATUS.limitReached, "Limit reached");
  }
  if (!altcha || !(await humanCheck.verify(altcha))) {
    console.warn("Contact human check failed");
    return errorResponse(CONTACT_STATUS.failedHumanCheck, "Human check failed");
  }
  const contact = contactRequestSchema.safeParse(body);
  if (!contact.success) {
    // Not logged: the fields are the Visitor's. Only which field and what rule go back.
    return Response.json(
      { detail: "Invalid fields", fields: fieldErrors(contact.error) },
      { status: CONTACT_STATUS.invalidFields },
    );
  }
  if (!(await mailer.send(contact.data, now()))) {
    return errorResponse(CONTACT_STATUS.emailNotSent, "Email not sent");
  }
  return new Response(null, { status: CONTACT_STATUS.sent });
}

/** `tooLong` past a limit, else `required`: empty, missing or not text. */
function fieldErrors({ issues }: z.ZodError): TFieldError[] {
  return issues.map(({ path, code }) => ({
    field: path.join("."),
    error: code === "too_big" ? FIELD_ERROR.tooLong : FIELD_ERROR.required,
  }));
}
