export const ALGORITHM = "PBKDF2/SHA-256";

/**
 * Iterations of the key derivation: what verifying one payload costs the Worker, and about 256 times
 * that what solving one costs the browser.
 */
export const COST = 2000;

export const CHALLENGE_LIFETIME_SECONDS = 5 * 60;

/** The most characters a payload may hold. A solved one is about 600. */
export const ALTCHA_MAX_LENGTH = 2048;
