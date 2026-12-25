import { createIntl } from "@formatjs/intl";
import { describe, expect, it } from "vitest";
import { enMessages } from "@/i18n";
import { CHAT_CONTENT } from "..";

const intl = createIntl({ locale: "en", messages: enMessages });

describe("CHAT_CONTENT", () => {
  it("offers the 20 approved Starter questions", () => {
    expect(CHAT_CONTENT.starters.questions.map((id) => intl.formatMessage({ id }))).toEqual([
      "Why should I hire him?",
      "What kind of role would fit him, and where?",
      "How to start a new project?",
      "Custom solution or third-party product?",
      "Any advice on a component library?",
      "How to approach a major rewrite?",
      "How to move a live system to a new version?",
      "Monolith or microservices: how to make a choice?",
      "What about micro-frontends?",
      "How to keep a large frontend fast?",
      "How to approach a code review?",
      "When does a new technology fit?",
      "How to work well in a team?",
      "How to approach secure peer-to-peer apps?",
      "Do coding skills still matter?",
      "How to work with AI agents?",
      "How to keep AI-written code safe?",
      "How to build projects with AI?",
      "What are his hobbies?",
      "Which languages does he speak, and how well?",
    ]);
  });
});
