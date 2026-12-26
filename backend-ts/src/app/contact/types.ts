import type { z } from "zod";
import type { THumanCheck } from "@/app/human-check";
import type { TRateLimit } from "@/app/rate-limit";
import type { FIELD_ERROR } from "./config";
import type { contactRequestSchema } from "./schema";

export type TContactRequest = z.infer<typeof contactRequestSchema>;

/** One invalid field of a 422. */
export type TFieldError = {
  readonly field: string;
  readonly error: (typeof FIELD_ERROR)[keyof typeof FIELD_ERROR];
};

export type TAddresses = { readonly from: string; readonly to: string };

export type TEmail = TAddresses & {
  readonly subject: string;
  readonly text: string;
  readonly replyTo?: string;
};

/** The part of the `send_email` binding the mailer uses. */
export type TEmailBinding = { readonly send: (email: TEmail) => Promise<unknown> };

export type TMailerSettings = TAddresses & { readonly binding: TEmailBinding };

/** Emails a Contact request to the Owner. */
export type TMailer = {
  /** Whether the email was sent. Never throws. */
  readonly send: (request: TContactRequest, sentAt: Date) => Promise<boolean>;
};

export type TContactDependencies = {
  readonly mailer: TMailer;
  readonly humanCheck: THumanCheck;
  readonly contactRateLimit: TRateLimit;
  readonly now: () => Date;
};
