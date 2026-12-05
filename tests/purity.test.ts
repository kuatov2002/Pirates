import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const files = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? files(join(d, e.name)) : [join(d, e.name)]);

describe("sim purity", () => {
  for (const f of [...files("src/sim"), ...files("src/data")]) {
    it(`${f} has no DOM, wall clock or unseeded randomness`, () => {
      const src = readFileSync(f, "utf8");
      expect(src).not.toMatch(/Math\.random|Date\b|performance\.now|\bwindow\.|\bdocument\.|requestAnimationFrame/);
      expect(src).not.toMatch(/from "\.\.\/(render|audio|input|ui)\//);
    });
  }
});
