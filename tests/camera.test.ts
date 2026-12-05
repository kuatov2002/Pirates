import { describe, it, expect } from "vitest";
import { stepCamera, cameraOffset, CAMERA } from "../src/render/camera.ts";

describe("camera", () => {
  const view = { w: 480, h: 270 };
  it("leads in the facing direction and offsets are whole pixels", () => {
    const c = { x: 0, y: 0 };
    for (let i = 0; i < 200; i++) stepCamera(c, { x: 900, y: 300, facing: 1 }, { w: 2000, h: 600 }, view);
    expect(c.x).toBeCloseTo(900 + CAMERA.lead - 240, 0);
    for (let i = 0; i < 37; i++) { stepCamera(c, { x: 900 + i * 0.37, y: 300, facing: -1 }, { w: 2000, h: 600 }, view); const o = cameraOffset(c); expect(Number.isInteger(o.x) && Number.isInteger(o.y)).toBe(true); }
  });
  it("stays inside the world; a one-screen deck keeps it at 0", () => {
    const c = { x: 0, y: 0 };
    for (let i = 0; i < 100; i++) stepCamera(c, { x: 470, y: 222, facing: 1 }, { w: 480, h: 270 }, view);
    expect(cameraOffset(c)).toEqual({ x: 0, y: 0 });
  });
});
