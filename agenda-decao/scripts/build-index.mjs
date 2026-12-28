import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { build } from "vite";

// O navegador carrega scripts clássicos pelo protocolo file:// sem um servidor.
const root = fileURLToPath(new URL("../", import.meta.url));
const result = await build({
  root,
  configFile: false,
  publicDir: false,
  envFile: false,
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
  build: {
    write: false,
    lib: { entry: "app/arquivo.tsx", name: "DeCao", formats: ["iife"] },
    target: "es2020",
    minify: true,
  },
});
const [{ output }] = Array.isArray(result) ? result : [result];
if (output.length !== 1 || output[0].type !== "chunk") throw new Error("O site precisa de um único script.");
const header = "/* Gerado por node scripts/build-index.mjs a partir de app/arquivo.tsx. */\n";
await writeFile(new URL("../app/site-arquivo.js", import.meta.url), header + output[0].code);
