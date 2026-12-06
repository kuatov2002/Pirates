// g6.synergy-graph: docs/mods/graph.md is what scripts/mod-graph.ts measures from the scenes now (regenerate with
// npm run mod-graph when a modifier changes what it makes or answers).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { modGraph } from "../../scripts/mod-graph.ts";

describe("the synergy graph (g6.synergy-graph)", () => {
  it("is current, and links producers to the modifiers answering them", () => {
    const md = modGraph();
    expect(readFileSync("docs/mods/graph.md", "utf8")).toBe(md);
    expect(md).toContain("rope-cutter -> witch-knot (onRopeCut)");
    expect(md).toContain("powder-charge -> scorched-palms (onExplosion)");
  });
});
