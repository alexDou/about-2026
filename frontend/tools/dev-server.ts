// The dev server's settings, read from the environment (`frontend/.env`, see README.md).
import { API_PREFIX } from "../src/services/api/config.ts";

type TEnvironment = Readonly<Record<string, string | undefined>>;

/** The environment variables the dev server needs. */
const DEV_ENV = { apiUrl: "API_URL", port: "DEV_PORT" } as const;

type TDevVariable = (typeof DEV_ENV)[keyof typeof DEV_ENV];

function read(
  env: TEnvironment,
  name: TDevVariable,
  isValid: (value: string) => boolean,
  expected: string,
): string {
  const value = env[name];
  if (value && isValid(value)) return value;
  throw new Error(`${name} must be ${expected}: set it in frontend/.env (see README.md)`);
}

const isHttpUrl = (value: string) => /^https?:\/\//.test(value) && URL.canParse(value);
const isPort = (value: string) => /^\d+$/.test(value);

/** Listens on `DEV_PORT` and proxies the API to the backend at `API_URL`. */
export function devServer(env: TEnvironment) {
  return {
    port: Number(read(env, DEV_ENV.port, isPort, "a port number")),
    historyApiFallback: true,
    proxy: [
      {
        context: [API_PREFIX],
        target: read(env, DEV_ENV.apiUrl, isHttpUrl, "the backend's http(s) address"),
      },
    ],
  };
}
