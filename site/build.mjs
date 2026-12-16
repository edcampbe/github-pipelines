import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve, dirname } from "node:path";
import { workflows, examples } from "./catalog.mjs";
const here = dirname(fileURLToPath(import.meta.url));
const read = (name) => readFileSync(resolve(here, name), "utf8");
const paths = new Set([
  ...Object.values(workflows).map((w) => w[0]),
  ...Object.values(examples)
    .map((e) => e[3])
    .filter(Boolean),
]);
const yaml = Object.fromEntries([...paths].map((p) => [p, read("../" + p)]));
const data = JSON.stringify({ yaml, workflows, examples }).replaceAll(
  "<",
  "\\u003c",
);
const out = resolve(process.argv[2] || "site/dist");
mkdirSync(out, { recursive: true });
writeFileSync(
  resolve(out, "index.html"),
  read("template.html")
    .replace("/* styles */", () => read("style.css"))
    .replace(
      "/* logic */",
      () => "const {yaml,workflows,examples}=" + data + ";\n" + read("map.js"),
    ),
);
