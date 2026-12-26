// When the requests of one IP address, or of the whole site, came in. A Durable Object has to be a
// class; it runs one call at a time, so the count is exact.

import { DurableObject } from "cloudflare:workers";
import type { TWindow } from "./types";

export class RequestTimes extends DurableObject {
  constructor(state: DurableObjectState, env: Cloudflare.Env) {
    super(state, env);
    state.storage.sql.exec(
      "CREATE TABLE IF NOT EXISTS request_times (requested_at INTEGER NOT NULL)",
    );
  }

  /**
   * Counts a request at `now` (Unix milliseconds), or returns false when the window is full. A
   * refused request is not counted, so no more than `max` times are ever stored.
   */
  take(now: number, { max, windowMs }: TWindow): boolean {
    const { sql } = this.ctx.storage;
    sql.exec("DELETE FROM request_times WHERE requested_at <= ?", now - windowMs);
    const { count } = sql
      .exec<{ count: number }>("SELECT COUNT(*) AS count FROM request_times")
      .one();
    if (count >= max) {
      return false;
    }
    sql.exec("INSERT INTO request_times (requested_at) VALUES (?)", now);
    return true;
  }
}
