import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const SRC = new URL("../src/", import.meta.url).pathname;

const sources = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? sources(join(dir, e.name)) : e.name.endsWith(".ts") ? [readFileSync(join(dir, e.name), "utf8")] : [],
  );

const count = (pattern: RegExp) => sources(SRC).reduce((n, s) => n + (s.match(pattern) ?? []).length, 0);

describe("city_service_guide link allowlist", () => {
  it("has one definition of allowedUrl and of EXACT_HOSTS in src/", () => {
    expect(count(/\bfunction allowedUrl\b/g)).toBe(1);
    expect(count(/\bconst EXACT_HOSTS\b/g)).toBe(1);
  });

  it("is passed to loadRemoteGuides by injection, not imported by it", () => {
    const tool = readFileSync(join(SRC, "tools/cityServiceGuide.ts"), "utf8");
    expect(tool).toMatch(/\bloadRemoteGuides\([^)]*\ballowedUrl\)/);
    const remote = readFileSync(join(SRC, "tools/remoteGuides.ts"), "utf8");
    expect(remote).not.toMatch(/import\s*\{[^}]*\ballowedUrl\b/);
  });
});
