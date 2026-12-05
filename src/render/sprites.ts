// Runtime decoder for cosprite/sprite@1 files: each sprite becomes one canvas strip (normal, mirrored, white flash,
// danger tint) and a tag table in 60 Hz frames, so the renderer picks frames by sim time.
export interface SpriteDoc {
  format: string;
  width: number;
  height: number;
  encoding: string;
  palette: string[];
  layers: { id: string; visible: boolean }[];
  frames: { duration: number }[];
  tags: { name: string; from: number; to: number }[];
  pivot: { x: number; y: number };
  cels: Record<string, (string[] | null)[]>;
}

export interface Tag { from: number; to: number; starts: number[]; total: number }

export interface Sprite {
  w: number;
  h: number;
  pivot: { x: number; y: number };
  sheets: { normal: HTMLCanvasElement; flash: HTMLCanvasElement; danger: HTMLCanvasElement; rim: HTMLCanvasElement; gold: HTMLCanvasElement; goldLit: HTMLCanvasElement; ink: HTMLCanvasElement };
  frameSteps: number[];
  tags: Record<string, Tag>;
}

const rgba = (h: string) => [0, 2, 4, 6].map((i) => parseInt((h.replace("#", "") + "ff").slice(i, i + 2), 16));

function strip(doc: SpriteDoc, recolor: (c: number[]) => number[]): HTMLCanvasElement {
  const n = doc.frames.length, cv = document.createElement("canvas");
  cv.width = doc.width * n;
  cv.height = doc.height * 2; // row 0 faces right, row 1 is mirrored
  const ctx = cv.getContext("2d")!;
  const img = ctx.createImageData(cv.width, cv.height);
  const pal = doc.palette.map((h) => recolor(rgba(h)));
  for (const L of doc.layers) {
    if (!L.visible) continue;
    doc.cels[L.id]!.forEach((cel, f) => {
      if (!cel) return;
      cel.forEach((row, y) => {
        for (let x = 0; x < doc.width; x++) {
          const v = parseInt(row.slice(x * 2, x * 2 + 2), 16);
          if (!v) continue;
          const c = pal[v]!;
          const a = (y * cv.width + f * doc.width + x) * 4;
          const b = ((y + doc.height) * cv.width + f * doc.width + (doc.width - 1 - x)) * 4;
          img.data.set(c, a);
          img.data.set(c, b);
        }
      });
    });
  }
  ctx.putImageData(img, 0, 0);
  return cv;
}

export function loadSprite(doc: SpriteDoc): Sprite {
  if (doc.format !== "cosprite/sprite@1" || doc.encoding !== "indexed") throw new Error(`unsupported sprite ${doc.format}/${doc.encoding}`);
  const frameSteps = doc.frames.map((f) => Math.max(1, Math.round((f.duration * 60) / 1000)));
  const tags: Record<string, Tag> = {};
  for (const t of doc.tags) {
    const starts: number[] = [];
    let acc = 0;
    for (let f = t.from; f <= t.to; f++) { starts.push(acc); acc += frameSteps[f]!; }
    tags[t.name] = { from: t.from, to: t.to, starts, total: acc };
  }
  return {
    w: doc.width, h: doc.height, pivot: doc.pivot, frameSteps, tags,
    sheets: {
      normal: strip(doc, (c) => c),
      flash: strip(doc, () => [255, 255, 255, 255]),
      rim: strip(doc, () => [188, 236, 220, 255]), // sea5: the hero's light rim, so he never sinks into a crowd
      gold: strip(doc, () => [108, 76, 20, 255]), // gold0, a dull ochre: an elite's rim, the man with a technique worth taking
      goldLit: strip(doc, () => [248, 210, 74, 255]), // gold2: an elite whose signature the hero has read (warm, never the hero's pale rim)
      ink: strip(doc, () => [20, 15, 28, 255]), // ink: a dark outline for a pale ghost of the hero (the way aboard)
      danger: strip(doc, (c) => [Math.min(255, c[0]! * 0.4 + 255 * 0.6), c[1]! * 0.45 + 90 * 0.55, c[2]! * 0.35 + 50 * 0.65, 255]),
    },
  };
}

/** Frame index for a tag at time t (sim frames since the state began). Loops or holds the last frame. */
export function frameAt(s: Sprite, tag: string, t: number, loop: boolean): number {
  const tg = s.tags[tag];
  if (!tg) throw new Error(`sprite has no tag ${tag}`);
  let tt = Math.max(0, Math.floor(t));
  if (loop) tt %= tg.total;
  else if (tt >= tg.total) return tg.to;
  let i = tg.starts.length - 1;
  while (i > 0 && tg.starts[i]! > tt) i--;
  return tg.from + i;
}

export function drawSprite(ctx: CanvasRenderingContext2D, s: Sprite, frame: number, x: number, y: number, facing: number, sheet: keyof Sprite["sheets"] = "normal", alpha = 1): void {
  const row = facing < 0 ? 1 : 0;
  const px = facing < 0 ? s.w - 1 - s.pivot.x : s.pivot.x;
  if (alpha < 1) ctx.globalAlpha = alpha;
  ctx.drawImage(s.sheets[sheet], frame * s.w, row * s.h, s.w, s.h, Math.round(x - px), Math.round(y - s.pivot.y), s.w, s.h);
  if (alpha < 1) ctx.globalAlpha = 1;
}
