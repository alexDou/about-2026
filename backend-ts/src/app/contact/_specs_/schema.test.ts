// Contract test: the rules of the frontend's `contact-schema.ts` and of `backend/`'s models.

import { describe, expect, it } from "vitest";
import { ALTCHA_MAX_LENGTH } from "@/app/human-check";
import { CONTACT_LIMITS, CONTACT_RATE_LIMITS, CONTACT_STATUS, WEBSITE_MAX_LENGTH } from "../config";
import { contactRequestSchema } from "../schema";

const VALID = { name: "Ada Lovelace", company: "Analytical Engines", altcha: "eyJwIjoxfQ==" };
const LIMITS = Object.entries({
  ...CONTACT_LIMITS,
  altcha: ALTCHA_MAX_LENGTH,
  website: WEBSITE_MAX_LENGTH,
});

function parse(fields: Record<string, unknown> = {}) {
  return contactRequestSchema.parse({ ...VALID, ...fields });
}

/** The path and code of every error. */
function errors(body: unknown): string[] {
  const { error } = contactRequestSchema.safeParse(body);
  return error?.issues.map(({ path, code }) => `${path.join(".")} ${code}`) ?? [];
}

describe("the contract's values", () => {
  it("holds the limits and the status codes", () => {
    expect(CONTACT_LIMITS).toEqual({ name: 80, company: 100, position: 120, contact: 200 });
    expect(CONTACT_STATUS).toEqual({
      sent: 204,
      invalidFields: 422,
      failedHumanCheck: 400,
      limitReached: 429,
      emailNotSent: 502,
    });
  });

  it("allows 5 requests in 15 minutes from one address and 100 a day from all", () => {
    expect(CONTACT_RATE_LIMITS).toEqual({
      visitor: { max: 5, windowMs: 900_000 },
      site: { max: 100, windowMs: 86_400_000 },
    });
  });
});

describe("a Contact request", () => {
  it("needs a name, a company and the human check only", () => {
    expect(parse()).toEqual(VALID);
  });

  it("takes every field and drops unknown ones", () => {
    const fields = { position: "Staff engineer", contact: "ada@example.com" };
    expect(parse({ ...fields, website: "", role: "admin" })).toEqual({ ...VALID, ...fields });
  });

  it.each(LIMITS)("takes %s up to its limit of %i", (field, limit) => {
    expect(parse({ [field]: "x".repeat(limit) })).toMatchObject({ [field]: "x".repeat(limit) });
    expect(errors({ ...VALID, [field]: "x".repeat(limit + 1) })).toEqual([`${field} too_big`]);
  });

  it("counts length in code points and after cleaning", () => {
    expect(parse({ name: "😀".repeat(80) }).name).toBe("😀".repeat(80));
    expect(errors({ ...VALID, name: "😀".repeat(81) })).toEqual(["name too_big"]);
    expect(parse({ name: `${" ".repeat(10)}${"x".repeat(80)}\0\0` }).name).toBe("x".repeat(80));
  });

  it.each(["name", "company", "altcha"])("cannot go without %s", (field) => {
    expect(errors({ ...VALID, [field]: undefined })).toEqual([`${field} invalid_type`]);
    for (const blank of ["", "   ", "\t\n", "\u00A0\u3000\uFEFF", "\0\u0007"]) {
      expect(errors({ ...VALID, [field]: blank })).toEqual([`${field} too_small`]);
    }
  });

  it.each(["position", "contact", "website"])("counts a blank %s as not given", (field) => {
    for (const blank of ["", "   ", "\u00A0\uFEFF", "\u001B"]) {
      expect(parse({ [field]: blank })).toEqual(VALID);
    }
  });

  it.each(["position", "contact", "website"])("refuses null for %s", (field) => {
    expect(errors({ ...VALID, [field]: null })).toEqual([`${field} invalid_type`]);
  });

  it.each([42, null, ["Ada"], { first: "Ada" }])("refuses the name %j", (name) => {
    expect(errors({ ...VALID, name })).toEqual(["name invalid_type"]);
  });

  it("trims and drops control characters", () => {
    const request = parse({
      name: "  Ada\0 Love\u007Flace\u0085 ",
      company: "\uFEFFEngines\u00A0",
    });
    expect(request).toMatchObject({ name: "Ada Lovelace", company: "Engines" });
  });

  it.each(["\n", "\r\n", "\r", "\t", "\u2028", "\u2029", "\u0085"])(
    "turns the line break %j into a space",
    (lineBreak) => {
      const position = `Staff${lineBreak}engineer${lineBreak}`;
      expect(parse({ position }).position).toBe("Staff engineer");
    },
  );
});
