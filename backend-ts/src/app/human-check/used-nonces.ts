// The nonces of the challenges that were solved and accepted. A Durable Object has to be a class; it
// runs one call at a time, so of two requests with the same payload only one gets through.

import { DurableObject } from "cloudflare:workers";

export class UsedNonces extends DurableObject {
  constructor(state: DurableObjectState, env: Cloudflare.Env) {
    super(state, env);
    state.storage.sql.exec(
      `CREATE TABLE IF NOT EXISTS used_nonces (
        nonce TEXT PRIMARY KEY,
        expires_at INTEGER NOT NULL
      ) WITHOUT ROWID`,
    );
  }

  /**
   * Whether this is the first use of a challenge that still holds. `expiresAt` is in Unix seconds.
   * A nonce is kept until then: the challenge is refused afterwards anyway.
   */
  use(nonce: string, expiresAt: number): boolean {
    const now = Date.now() / 1000;
    // Checked here too: the challenge may have expired since the Worker checked it, and its nonce
    // may be deleted already.
    if (expiresAt < now) {
      return false;
    }
    const { sql } = this.ctx.storage;
    sql.exec("DELETE FROM used_nonces WHERE expires_at < ?", now);
    const added = sql.exec(
      `INSERT INTO used_nonces (nonce, expires_at) VALUES (?, ?)
        ON CONFLICT DO NOTHING RETURNING nonce`,
      nonce,
      expiresAt,
    );
    return added.toArray().length > 0;
  }
}
