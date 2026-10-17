/** Capture every public route and the access state of private routes.
 * Run against a local Vite server: node scripts/capture-site.mjs
 * Optional: CAPTURE_BASE_URL and CAPTURE_OUTPUT environment variables.
 * The script never submits a form or changes application records.
 */
import fs from "node:fs";
import path from "node:path";
import puppeteer from "puppeteer";
import { prerenderRoutes } from "../src/seo/routes.js";

const baseUrl = process.env.CAPTURE_BASE_URL || "http://127.0.0.1:5184";
const output = process.env.CAPTURE_OUTPUT || "artifacts/colour-review/after";
const publicRoutes = [...new Set([...prerenderRoutes, "/portal", "/setup-password", "/blog/review-missing-article", "/p/invoice/review-invalid-token", "/review-missing-page", "/seo-status", "/design-system"])];
const privateRoutes = ["/admin", ...["projects", "clients", "team", "access", "crm", "quotes", "billing", "payments", "content", "portfolio", "management", "resources", "leads", "blog"].map(p => `/admin/${p}`), ...["projects", "quotes", "payment-plans", "invoices", "payments", "documents"].map(p => `/client/${p}`), "/customer"];
const executablePath = [process.env.PUPPETEER_EXECUTABLE_PATH, "C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find(p => p && fs.existsSync(p));
fs.mkdirSync(output, { recursive: true });
const browser = await puppeteer.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
const page = await browser.newPage();
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const records = [];
let currentErrors = [];
page.on("pageerror", error => currentErrors.push(error.message));
try {
  for (const width of [1440, 390]) {
    await page.setViewport({ width, height: 1000 });
    for (const route of [...publicRoutes, ...privateRoutes]) {
      currentErrors = [];
      await page.goto(`${baseUrl}${route}`, { waitUntil: "domcontentloaded", timeout: 30000 });
      await sleep(1300);
      // Use native scrolling to exercise reveals and lazy images before the full capture.
      const height = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < height; y += 750) {
        await page.evaluate(top => window.scrollTo({ top, behavior: "instant" }), y);
        await sleep(35);
      }
      await sleep(350);
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
      await sleep(150);
      const details = await page.evaluate(() => ({
        actualPath: location.pathname,
        title: document.title,
        heading: document.querySelector("h1")?.innerText || null,
        overflow: document.documentElement.scrollWidth > innerWidth + 1,
        missingAnchors: [...document.querySelectorAll('a[href^="#"]')].filter(a => a.hash.length > 1 && !document.getElementById(decodeURIComponent(a.hash.slice(1)))).map(a => a.hash),
        brokenImages: [...document.images].filter(img => img.complete && img.naturalWidth === 0).map(img => img.getAttribute("src")),
        loading: [...document.querySelectorAll("main p, main section, main div")].filter(el => el.children.length === 0 && /^(Loading|Verifying)/.test(el.textContent.trim())).map(el => el.textContent.trim()),
        invisibleControls: [...document.querySelectorAll("main a,main button")].filter(el => !el.closest('[aria-hidden="true"]') && getComputedStyle(el).display === "none").map(el => el.getAttribute("aria-label") || el.textContent.trim()),
      }));
      const file = `${route === "/" ? "home" : route.slice(1).replaceAll("/", "--")}-${width}.png`;
      const captureHeight = await page.evaluate(() => document.documentElement.scrollHeight);
      const capture = await page._client.send("Page.captureScreenshot", {
        format: "png", fromSurface: true, captureBeyondViewport: true,
        clip: { x: 0, y: 0, width, height: captureHeight, scale: 1 },
      });
      fs.writeFileSync(path.join(output, file), Buffer.from(capture.data, "base64"));
      records.push({ route, viewport: width, file, protected: privateRoutes.includes(route), ...details, errors: [...currentErrors] });
      fs.writeFileSync(path.join(output, "manifest.json"), JSON.stringify(records, null, 2));
      console.log(`${width} ${route} -> ${details.actualPath}${details.overflow ? " OVERFLOW" : ""}${details.brokenImages.length ? " BROKEN IMAGE" : ""}`);
    }
  }
} finally { await browser.close(); }
console.log(`Saved ${records.length} screenshots to ${output}`);
