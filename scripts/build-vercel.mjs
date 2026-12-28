import { copyFile, cp, mkdir, readFile, writeFile } from "node:fs/promises";

const project = new URL("../agenda-decao/", import.meta.url);
const output = new URL("../dist/", import.meta.url);
const copy = (from, to) => copyFile(new URL(from, project), new URL(to, output));

// Publique somente os arquivos que o navegador usa.
await mkdir(new URL("equipe/", output), { recursive: true });
await cp(new URL("public/assets/", project), new URL("assets/", output), { recursive: true });
for (const file of ["site-arquivo.js", "globals.css", "base.css", "booking.css"]) {
  await copy("app/" + file, file);
}
await copy("public/favicon.svg", "favicon.svg");
await copy("public/acessos.html", "acessos.html");
await copy("app/equipe/equipe.css", "equipe/equipe.css");
await copy("app/equipe/aviso.html", "equipe/index.html");

// No disco, as imagens ficam em ../public/. Na Vercel, ficam na raiz do site.
const html = await readFile(new URL("app/index.html", project), "utf8");
await writeFile(new URL("index.html", output), html.replaceAll("../public/", "/"));
console.log("DeCão pronta para publicar em dist/.");
