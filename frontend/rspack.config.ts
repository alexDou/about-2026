import { OctaneRspackPlugin } from "@octanejs/rspack-plugin";
import { defineConfig } from "@rspack/cli";
import {
  CopyRspackPlugin,
  HtmlRspackPlugin,
  LightningCssMinimizerRspackPlugin,
} from "@rspack/core";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { devServer } from "./tools/dev-server.ts";
import { OxcMinifyRspackPlugin } from "./tools/oxc-minify-plugin.mjs";

/** The build mode that minifies and hashes; any other is for development. */
const PRODUCTION_MODE = "production";

/** The dev server's settings. Variables already set in the shell win over the file's. */
const ENV_FILE = fileURLToPath(new URL("./.env", import.meta.url));

// Toolchain: Octane compiler (@tsrx/oxc) -> Oxc TS stripping (tools/oxc-loader.mjs) -> Rspack.
// JS minified by Oxc (tools/oxc-minify-plugin.mjs). No SWC, esbuild or Babel.
// CSS Modules use Rspack's native CSS support. CSS is minified by Lightning CSS (Oxc has no CSS minifier).
export default defineConfig((env, argv) => {
  const isProd = argv.mode === PRODUCTION_MODE;
  // `rspack dev` and `rspack preview` start a server and need its settings; a build runs without them.
  const isBuild = Boolean(env.RSPACK_BUILD || env.RSPACK_WATCH);
  if (!isBuild && existsSync(ENV_FILE)) process.loadEnvFile(ENV_FILE);
  return {
    entry: { main: "./src/main.ts" },
    output: { clean: true, publicPath: "/" },
    resolve: {
      extensions: [".tsrx", ".ts", ".tsx", ".js"],
      // The message files are FormatJS ASTs already, so the bundle needs no ICU parser.
      alias: {
        // `@/` is `src/`, so a deep import does not climb with `../`.
        "@": fileURLToPath(new URL("./src", import.meta.url)),
        "@formatjs/icu-messageformat-parser$": "@formatjs/icu-messageformat-parser/no-parser.js",
      },
    },
    optimization: {
      minimizer: [new OxcMinifyRspackPlugin(), new LightningCssMinimizerRspackPlugin()],
    },
    // The router binding spells out dependency arrays the compiler could infer, and the compiler
    // hints at every one. That source is not ours to edit: hide this hint for that package only.
    ignoreWarnings: [
      {
        module: /@octanejs[\\/]tanstack-router/,
        message: /dependency array is redundant/,
      },
    ],
    devtool: isProd ? "source-map" : "eval-cheap-module-source-map",
    module: {
      rules: [
        {
          test: /\.(?:tsrx|tsx|ts)$/i,
          // Packages ship compiled JS, except the Octane router binding: it ships TypeScript source.
          exclude: /node_modules(?!.*@octanejs[\\/]tanstack-router)/,
          type: "javascript/auto",
          use: [{ loader: "./tools/oxc-loader.mjs", options: { target: "es2023" } }],
        },
        { test: /\.css$/i, type: "css/auto" },
        { test: /\.(?:svg|png|woff2|avif|webp)$/i, type: "asset/resource" },
      ],
      parser: {
        "css/auto": { namedExports: false },
      },
      generator: {
        "css/auto": {
          exportsConvention: "as-is",
          localIdentName: isProd ? "[hash:base64:6]" : "[folder]__[local]__[hash:base64:4]",
        },
      },
    },
    plugins: [
      new OctaneRspackPlugin({ transpile: false }),
      new HtmlRspackPlugin({ template: "./index.html" }),
      // public/ (robots.txt) is served from the site root.
      new CopyRspackPlugin({
        patterns: [
          { from: "public" },
          // The fonts are bundled, so their shared OFL license travels with them.
          { from: "src/styles/fonts/OFL.txt", to: "licenses/fonts-OFL.txt" },
        ],
      }),
    ],
    devServer: isBuild ? undefined : devServer(process.env),
  };
});
