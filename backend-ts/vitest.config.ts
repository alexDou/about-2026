import { cloudflareTest } from "@cloudflare/vitest-plugin";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// The tests run in the Workers runtime, with the compatibility settings of the deployed Worker.
export default defineConfig({
  plugins: [cloudflareTest({ wrangler: { configPath: "./wrangler.jsonc" } })],
  // `@/` is `src/`, as in tsconfig.json.
  resolve: { alias: { "@": fileURLToPath(new URL("src", import.meta.url).href) } },
  test: { include: ["src/**/_specs_/*.test.ts"] },
});
