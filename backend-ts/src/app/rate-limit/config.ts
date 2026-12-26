/** Whose limit a request can reach: one IP address's, or the whole site's. */
export const LIMIT = { visitor: "visitor", site: "site" } as const;

/** Set by Cloudflare: a client cannot choose its value. */
export const CLIENT_IP_HEADER = "cf-connecting-ip";
