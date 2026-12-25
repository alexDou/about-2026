import type { TChatContent } from "./types";

/** The Chat with me Panel's content: which message each piece of it reads. */
export const CHAT_CONTENT: TChatContent = {
  title: "explore.panel.chatWithMe.title",
  greeting: "chat.greeting",
  conversation: "chat.conversation.label",
  senders: { agent: "chat.sender.agent", visitor: "chat.sender.visitor" },
  starters: {
    label: "chat.starter.label",
    questions: [
      "chat.starter.best",
      "chat.starter.role",
      "chat.starter.newProject",
      "chat.starter.customSolution",
      "chat.starter.componentLibrary",
      "chat.starter.rewrite",
      "chat.starter.migration",
      "chat.starter.monolith",
      "chat.starter.microFrontends",
      "chat.starter.largeFrontend",
      "chat.starter.codeReview",
      "chat.starter.newTechnology",
      "chat.starter.teamwork",
      "chat.starter.peerToPeer",
      "chat.starter.codingSkills",
      "chat.starter.aiAgents",
      "chat.starter.aiCodeSafety",
      "chat.starter.builtWithAi",
      "chat.starter.outsideWork",
      "chat.starter.languages",
    ],
  },
  input: {
    label: "chat.input.label",
    counter: "chat.input.counter",
    send: "chat.input.send",
  },
};
