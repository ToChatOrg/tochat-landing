// Checks for the static sites: vercel.json parses, and every local link,
// image, script and stylesheet on a deployed page points to a file that exists.
// Exit 1 with a list of problems, 0 when clean. Needs only Node.
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, dirname, normalize } from "node:path";

const root = process.cwd();
const problems = [];

let vercel = {};
try {
  vercel = JSON.parse(readFileSync(join(root, "vercel.json"), "utf8"));
} catch (e) {
  problems.push(`vercel.json: ${e.message}`);
}
const rewriteSources = new Set((vercel.rewrites || []).map((r) => r.source));

// Pages that get deployed: top-level .html files not listed in .vercelignore
const ignore = existsSync(join(root, ".vercelignore"))
  ? readFileSync(join(root, ".vercelignore"), "utf8").split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith("#"))
  : [];
const globToRegex = (g) => new RegExp("^" + g.replace(/\/$/, "").replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".") + "$");
const ignored = (name) => ignore.some((g) => globToRegex(g).test(name));
const pages = readdirSync(root).filter((f) => f.endsWith(".html") && !ignored(f));

const exists = (p) => existsSync(p) && statSync(p).isFile();
const resolves = (ref, pageDir) => {
  let path = decodeURIComponent(ref.split(/[?#]/)[0]);
  if (!path) return true;
  // Vercel serves /_vercel/* itself (Web Analytics, Speed Insights)
  if (path.startsWith("/_vercel/")) return true;
  if (path.startsWith("/") && (rewriteSources.has(path) || rewriteSources.has(path.replace(/\/$/, "")))) return true;
  const base = path.startsWith("/") ? join(root, path) : join(pageDir, path);
  const p = normalize(base);
  return exists(p) || exists(p + ".html") || exists(join(p, "index.html"));
};

const refPattern = /\b(?:src|href|poster)\s*=\s*["']([^"']+)["']/gi;
const external = /^(?:[a-z][a-z0-9+.-]*:|\/\/|#|\{\{|\$\{)/i;

for (const page of pages) {
  const html = readFileSync(join(root, page), "utf8");
  for (const [, ref] of html.matchAll(refPattern)) {
    if (external.test(ref.trim())) continue;
    if (!resolves(ref.trim(), dirname(join(root, page)))) problems.push(`${page}: missing ${ref}`);
  }
}

if (problems.length) {
  console.log(`Site check found ${problems.length} problem(s) in ${pages.length} page(s):`);
  for (const p of problems) console.log(`  - ${p}`);
  process.exit(1);
}
console.log(`Site check passed: ${pages.length} page(s), vercel.json valid`);
