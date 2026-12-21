import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = join(__dirname, "..");
const SOURCE_DIRS = ["components", "pages", "layouts"];
const SOURCE_FILES = ["app.vue", "error.vue"];

const vueFiles = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return vueFiles(path);
    return path.endsWith(".vue") ? [path] : [];
  });

const files = [
  ...SOURCE_DIRS.flatMap((dir) => vueFiles(join(ROOT, dir))),
  ...SOURCE_FILES.map((name) => join(ROOT, name)).filter((path) => {
    try {
      return statSync(path).isFile();
    } catch {
      return false;
    }
  }),
];

const styleBlocks = (source: string): string[] =>
  [...source.matchAll(/<style\b[^>]*\bscoped\b[^>]*>([\s\S]*?)<\/style>/g)].map(
    (match) => match[1] ?? ""
  );

describe("scoped component styles", () => {
  it("finds the components to check", () => {
    expect(files.length).toBeGreaterThan(10);
  });

  // In a scoped block Vue compiles ":global(.dark) .card" to plain ".dark":
  // everything after the parenthesis is dropped, and the rule lands on <html>,
  // where every page inherits it. Write ".dark .card" instead, which stays
  // scoped to the component.
  it("never follow :global(...) with more selector", () => {
    const offenders = files.flatMap((path) =>
      styleBlocks(readFileSync(path, "utf8")).flatMap((css) =>
        [...css.matchAll(/:global\([^)]*\)[ \t]*[^\s,{][^{]*\{/g)].map(
          (match) => `${relative(ROOT, path)}: ${match[0].trim()}`
        )
      )
    );
    expect(offenders).toEqual([]);
  });
});
