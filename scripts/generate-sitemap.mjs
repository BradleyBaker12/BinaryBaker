import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { indexableSeoRoutes } from "../src/seo/routes.js";
import { SITE_URL } from "../src/seo/siteConfig.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");
const outputPath = path.join(rootDir, "public", "sitemap.xml");
const today = new Date().toISOString().slice(0, 10);

function toAbsolute(pathname) {
  const clean = pathname.startsWith("/") ? pathname : `/${pathname}`;
  return `${SITE_URL}${clean}`;
}

const HIGH_PRIORITY = new Set(["/services", "/portfolio", "/free-quote"]);
const LOW_PRIORITY = new Set(["/newsletter", "/privacy-policy", "/terms-and-conditions"]);

function resolvePriority(pathname) {
  if (pathname === "/") return "1.0";
  if (HIGH_PRIORITY.has(pathname)) return "0.9";
  if (LOW_PRIORITY.has(pathname)) return "0.6";
  return "0.8";
}

function resolveChangefreq(pathname) {
  if (pathname === "/" || pathname === "/portfolio") return "weekly";
  if (LOW_PRIORITY.has(pathname)) return "yearly";
  return "monthly";
}

function buildXml() {
  const urls = indexableSeoRoutes
    .map((route) => route.canonicalPath || route.routePath)
    .map((pathname) => ({
      loc: toAbsolute(pathname),
      lastmod: today,
      changefreq: resolveChangefreq(pathname),
      priority: resolvePriority(pathname)
    }));

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (url) => `  <url>
    <loc>${url.loc}</loc>
    <lastmod>${url.lastmod}</lastmod>
    <changefreq>${url.changefreq}</changefreq>
    <priority>${url.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>
`;
}

async function main() {
  const xml = buildXml();
  await fs.writeFile(outputPath, xml, "utf8");
  console.log(`Generated sitemap with ${indexableSeoRoutes.length} routes at ${outputPath}`);
}

main().catch((error) => {
  console.error("Failed to generate sitemap:", error);
  process.exit(1);
});

