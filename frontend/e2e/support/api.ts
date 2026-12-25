import {
  API_PREFIX,
  CHAT_CHALLENGE_PATH,
  CHAT_PATH,
  CONTACT_CHALLENGE_PATH,
  CONTACT_PATH,
} from "../../src/services/api/config.ts";

/** The backend's routes as Playwright matches them, for the scenarios to stub. */
export const API_ROUTES = {
  all: `**${API_PREFIX}/**`,
  contact: `**${API_PREFIX}${CONTACT_PATH}`,
  contactChallenge: `**${API_PREFIX}${CONTACT_CHALLENGE_PATH}`,
  chat: `**${API_PREFIX}${CHAT_PATH}`,
  chatChallenge: `**${API_PREFIX}${CHAT_CHALLENGE_PATH}`,
} as const;
