// The `send_email` binding is mocked along its contract (Cloudflare Email Service):
// `await binding.send({ from, to, subject, text, replyTo? })`.

import { afterEach, describe, expect, it, vi } from "vitest";
import { buildEmail, createMailer } from "../mailer";
import type { TContactRequest, TEmailBinding } from "../types";

const ADDRESSES = { from: "site@owner.test", to: "owner@mail.test" };
const WINTER = new Date("2026-11-20T13:05:00Z");
const SUMMER = new Date("2026-07-01T13:05:00Z");
const REQUEST: TContactRequest = {
  name: "Ada Lovelace",
  company: "Analytical Engines",
  altcha: "x",
};

function email(fields: Partial<TContactRequest> = {}, sentAt = WINTER) {
  return buildEmail({ ...REQUEST, ...fields }, ADDRESSES, sentAt);
}

afterEach(() => vi.restoreAllMocks());

describe("buildEmail", () => {
  it("goes from the site to the Owner and names the Visitor and the company", () => {
    expect(email()).toMatchObject({
      ...ADDRESSES,
      subject: "Contact request: Ada Lovelace, Analytical Engines",
    });
  });

  it("never carries a line break in the subject", () => {
    // Fields that skipped the cleaning must still not open another header.
    const { subject } = email({ name: "Ada\r\nBcc: evil@x.test", company: "Co\nX" });
    expect(subject).not.toMatch(/[\r\n]/u);
  });

  it("lists each field and the time in Berlin", () => {
    const { text } = email({ position: "Staff engineer", contact: "ada@example.com" });
    expect(text.split("\n")).toEqual([
      "Name: Ada Lovelace",
      "Company: Analytical Engines",
      "Position: Staff engineer",
      "Contact: ada@example.com",
      "Sent: 2026-11-20 14:05 (Europe/Berlin)",
    ]);
  });

  it("says so for a field not given", () => {
    const lines = email().text.split("\n");
    expect(lines).toContain("Position: (not given)");
    expect(lines).toContain("Contact: (not given)");
  });

  it("follows daylight saving", () => {
    expect(email({}, SUMMER).text).toContain("Sent: 2026-07-01 15:05 (Europe/Berlin)");
  });

  it("can be replied to when the contact is an email address", () => {
    expect(email({ contact: "ada@example.com" }).replyTo).toBe("ada@example.com");
  });

  it.each([
    undefined,
    "+49 170 1234567",
    "linkedin.com/in/ada",
    "Ada <ada@example.com>",
    "a@b, c@d.test",
  ])("has no reply address for the contact %j", (contact) => {
    expect(email({ contact })).not.toHaveProperty("replyTo");
  });
});

describe("createMailer", () => {
  it("hands the email to the binding once", async () => {
    const binding = { send: vi.fn<TEmailBinding["send"]>().mockResolvedValue(undefined) };
    expect(await createMailer({ binding, ...ADDRESSES }).send(REQUEST, WINTER)).toBe(true);
    expect(binding.send).toHaveBeenCalledExactlyOnceWith(email());
  });

  it("says when the binding fails, without the error's text in the log", async () => {
    const warn = vi.spyOn(console, "warn").mockReturnValue();
    const binding = {
      send: vi.fn<TEmailBinding["send"]>().mockRejectedValue(new Error("Ada Lovelace")),
    };
    expect(await createMailer({ binding, ...ADDRESSES }).send(REQUEST, WINTER)).toBe(false);
    expect(warn).toHaveBeenCalledExactlyOnceWith("Contact email not sent");
  });
});
