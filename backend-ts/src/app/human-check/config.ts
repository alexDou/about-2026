export const ALGORITHM = "PBKDF2/SHA-256";

/**
 * Iterations of one key derivation: what verifying a payload costs the Worker. Measured on
 * Cloudflare, a Contact request took up to 7 ms of CPU with it, without the email and the nonce.
 */
export const COST = 2000;

/**
 * What the derived key must start with, in hex. Two digits: the browser derives about 256 keys to
 * solve a challenge. Each further digit makes that 16 times as many and costs the Worker nothing.
 */
export const KEY_PREFIX = "00";

export const CHALLENGE_LIFETIME_SECONDS = 5 * 60;

/** The most characters a payload may hold. A solved one is about 600. */
export const ALTCHA_MAX_LENGTH = 2048;
