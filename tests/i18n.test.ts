import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync, statSync } from "fs";
import { join } from "path";
import es from "../src/i18n/es.json";
import en from "../src/i18n/en.json";

function keys(obj: Record<string, unknown>, prefix = ""): string[] {
  return Object.entries(obj).flatMap(([k, v]) => (v && typeof v === "object" ? keys(v as Record<string, unknown>, `${prefix}${k}.`) : [`${prefix}${k}`]));
}
function files(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? files(p) : /\.tsx?$/.test(f) ? [p] : [];
  });
}

describe("traducciones (US-002)", () => {
  it("español e inglés tienen las mismas claves", () => {
    expect(keys(en).sort()).toEqual(keys(es).sort());
  });

  it("toda clave usada con t(\"...\") existe", () => {
    const all = new Set(keys(es));
    const used = new Set<string>();
    for (const f of files("src")) {
      for (const m of readFileSync(f, "utf8").matchAll(/\bt\(\s*"([a-zA-Z0-9_.]+)"/g)) used.add(m[1]);
    }
    const missing = [...used].filter((k) => !all.has(k));
    expect(missing).toEqual([]);
  });

  it("los textos en inglés no quedaron en español", () => {
    const same = keys(es).filter((k) => {
      const get = (o: unknown) => k.split(".").reduce((a: unknown, p) => (a as Record<string, unknown>)[p], o) as string;
      const a = get(es);
      return a === get(en) && a.length > 12 && !["app.author", "annex.url", "footer.site"].includes(k);
    });
    expect(same).toEqual([]);
  });
});
