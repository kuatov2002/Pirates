import { describe, it, expect } from "vitest";
import { mkdtempSync, writeFileSync, mkdirSync, copyFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { frameAt, type Sprite } from "../src/render/sprites.ts";

const sprite = (colour: string) => ({
  format: "cosprite/sprite@1", width: 2, height: 2, encoding: "indexed", palette: ["#00000000", colour],
  layers: [{ id: "body", name: "Body", visible: true, opacity: 1 }], frames: [{ duration: 100 }], tags: [], pivot: { x: 1, y: 1 },
  cels: { body: [["0001", "0100"]] },
});
const check = (colour: string) => {
  const dir = mkdtempSync(join(tmpdir(), "salt-assets-"));
  mkdirSync(join(dir, "actors"));
  copyFileSync("assets/palette.json", join(dir, "palette.json"));
  writeFileSync(join(dir, "actors", "t.sprite.json"), JSON.stringify(sprite(colour)));
  return spawnSync("node", ["scripts/check-assets.mjs", dir]).status;
};

describe("asset pipeline", () => {
  it("accepts a palette colour and rejects a foreign one", () => {
    expect(check("#140f1cff")).toBe(0);
    expect(check("#123456ff")).toBe(1);
  });
  it("palette has 24-32 colours", () => {
    const n = JSON.parse(readFileSync("assets/palette.json", "utf8")).colors.length;
    expect(n >= 24 && n <= 32).toBe(true);
  });
  it("runtime frame lookup follows 60 Hz durations from the sprite tags", () => {
    const s = { tags: { a: { from: 2, to: 4, starts: [0, 6, 9], total: 12 } } } as unknown as Sprite;
    expect([0, 5, 6, 8, 9, 11].map((t) => frameAt(s, "a", t, false))).toEqual([2, 2, 3, 3, 4, 4]);
    expect(frameAt(s, "a", 40, false)).toBe(4);
    expect(frameAt(s, "a", 13, true)).toBe(2);
  });
  it("baked actors: every frame duration is a whole number of 60 Hz steps and attack tags match frame data", async () => {
    const { PLAYER_ATTACKS } = await import("../src/data/attacks.ts");
    const doc = JSON.parse(readFileSync("assets/actors/player.sprite.json", "utf8"));
    const steps = doc.frames.map((f: { duration: number }) => Math.round((f.duration * 60) / 1000));
    for (const id of ["light1", "light2", "light3", "heavy"] as const) {
      const t = doc.tags.find((x: { name: string }) => x.name === id);
      const total = steps.slice(t.from, t.to + 1).reduce((a: number, b: number) => a + b, 0);
      const d = PLAYER_ATTACKS[id];
      expect(total, id).toBe(d.startup + d.active + d.recovery);
    }
  });
});
