// Runs on each Netlify build: points internal links at clean URLs (no .html).
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const link = /(href\s*[=:]\s*\\?["'`])((?!(?:https?:)?\/\/(?!zenexio\.pro)|mailto:)[^"'`?#\\\s]*?\.html)(?=[?#"'`\\])/g;
let count = 0;

function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".") || entry.name === "netlify" || entry.name === "node_modules") continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) { walk(path); continue; }
    if (!/\.(html|js)$/.test(entry.name)) continue;
    const text = readFileSync(path, "utf8");
    const out = text.replace(link, (_, pre, url) => {
      count++;
      url = url.replace(/\.html$/, "");
      return pre + (/(^|\/)index$/.test(url) ? "/" : url);
    });
    if (out !== text) writeFileSync(path, out);
  }
}

walk(process.cwd());
console.log(`clean-links: rewrote ${count} links`);