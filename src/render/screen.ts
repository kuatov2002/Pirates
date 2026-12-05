export const W = 480;
export const H = 270;

// Integer upscale of the 480x270 canvas to the largest multiple that fits the window.
export function fitCanvas(canvas: HTMLCanvasElement): void {
  const k = Math.max(1, Math.floor(Math.min(innerWidth / W, innerHeight / H)));
  canvas.style.width = `${W * k}px`;
  canvas.style.height = `${H * k}px`;
}
