// Prueba de las 24 rutas impresas contra la app compilada (US-001).
// Uso: npm run build && npm run test:routes   (o BASE_URL=https://workbook.cesarhcarpio.com npm run test:routes)
// Falla (código de salida 1) si alguna ruta no muestra su ejercicio o plantilla.
import { chromium } from "playwright";
import { preview } from "vite";
import { readFileSync } from "node:fs";

const PRINTED = [
  ...Array.from({ length: 15 }, (_, i) => `/ej/${String(i + 1).padStart(2, "0")}`),
  "/plan-30-dias",
  ...["04", "05", "06", "07", "09", "10", "11", "14"].map((n) => `/anexo/${n}`),
];
const titleOf = (route) => {
  const id = route === "/plan-30-dias" ? "P30" : route.split("/")[2];
  return JSON.parse(readFileSync(new URL(`../../src/activities/${id}.json`, import.meta.url), "utf8")).title.es;
};

let server;
let base = process.env.BASE_URL;
if (!base) {
  server = await preview({ preview: { host: "127.0.0.1", port: 4179, strictPort: true }, logLevel: "silent" });
  base = "http://127.0.0.1:4179";
}
const prefix = process.env.ROUTE_PREFIX ?? "";

const browser = await chromium.launch();
const page = await browser.newPage();
const failures = [];
for (const route of PRINTED) {
  for (const variant of [route, `${route}/`, route.toUpperCase()]) {
    const res = await page.goto(base + prefix + variant, { waitUntil: "networkidle" });
    const ok = res && res.status() < 400;
    const h1 = (await page.locator("h1").first().textContent({ timeout: 5000 }).catch(() => "")) ?? "";
    const pathOk = new URL(page.url()).pathname === prefix + route || new URL(page.url()).pathname === route;
    if (!ok || !h1.includes(titleOf(route)) || !pathOk) failures.push(`${variant} → ${res?.status()} ${page.url()} «${h1}»`);
  }
}
const unknown = await page.goto(`${base}${prefix}/ej/99`, { waitUntil: "networkidle" });
if (!unknown || new URL(page.url()).pathname !== (prefix || "/")) failures.push(`/ej/99 no llevó al inicio (${page.url()})`);
await browser.close();
await new Promise((r) => (server ? server.httpServer.close(r) : r()));

if (failures.length) {
  console.error(`FALLARON ${failures.length} rutas:\n${failures.join("\n")}`);
  process.exit(1);
}
console.log(`OK: las ${PRINTED.length} rutas impresas (y sus variantes) abren su ejercicio.`);
