import { build } from "esbuild";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

await build({
  entryPoints: [path.join(root, "server/index.ts")],
  platform: "node",
  bundle: true,
  format: "esm",
  outfile: path.join(root, "dist/index.js"),
  packages: "external",
  alias: {
    "@shared": path.join(root, "shared"),
  },
  banner: {
    js: `import { createRequire } from 'module'; const require = createRequire(import.meta.url);`,
  },
});

console.log("Server bundled to dist/index.js");
