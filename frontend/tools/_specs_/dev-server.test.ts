import { describe, expect, it } from "vitest";
import { devServer } from "../dev-server.ts";

const ENV = { API_URL: "http://backend.test:1234", DEV_PORT: "4321" };

describe("devServer", () => {
  it("listens on DEV_PORT and proxies /api to API_URL", () => {
    expect(devServer(ENV)).toMatchObject({
      port: 4321,
      proxy: [{ context: ["/api"], target: "http://backend.test:1234" }],
    });
  });

  it.each(["API_URL", "DEV_PORT"])("names %s when it is missing or empty", (name) => {
    expect(() => devServer({ ...ENV, [name]: undefined })).toThrow(name);
    expect(() => devServer({ ...ENV, [name]: "" })).toThrow(name);
  });

  it("refuses an address that is no URL and a port that is no number", () => {
    expect(() => devServer({ ...ENV, API_URL: "backend" })).toThrow("API_URL");
    expect(() => devServer({ ...ENV, DEV_PORT: "http" })).toThrow("DEV_PORT");
  });
});
