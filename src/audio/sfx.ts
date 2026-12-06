import { ZZFX } from "zzfx";
import { SFX, type SfxName } from "../data/sfx.ts";
import { Mixer, Music } from "./music.ts";

// Samples are built once (with the sound's base randomness frozen per variant) and replayed with small pitch jitter,
// each through its bus: the effects, or the menus. The music plays on its own bus beside them.
export class Sfx {
  private bank = new Map<SfxName, AudioBuffer[]>();
  readonly mixer = new Mixer(ZZFX.audioContext, ZZFX.volume);
  // (no Worker outside a browser: the game's checks run without music)
  readonly music = new Music(this.mixer, typeof Worker === "undefined" ? null : new Worker(new URL("./musicworker.ts", import.meta.url), { type: "module" }));

  constructor() {
    const ctx = ZZFX.audioContext;
    for (const name of Object.keys(SFX) as SfxName[]) {
      const variants: AudioBuffer[] = [];
      for (let v = 0; v < 3; v++) {
        const s = ZZFX.buildSamples(...(SFX[name] as unknown as number[]));
        const b = ctx.createBuffer(1, Math.max(1, s.length), ZZFX.sampleRate); b.copyToChannel(Float32Array.from(s), 0);
        variants.push(b);
      }
      this.bank.set(name, variants);
    }
    const resume = () => { if (ctx.state !== "running") void ctx.resume(); };
    addEventListener("keydown", resume);
    addEventListener("pointerdown", resume);
  }

  /** pan: -1..1 from screen x; bus: the effects, or the menus. */
  play(name: SfxName, pan = 0, gain = 1, bus: "sfx" | "ui" = "sfx"): void {
    const ctx = ZZFX.audioContext;
    if (ctx.state !== "running") return;
    const v = this.bank.get(name)!, src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = v[Math.floor(Math.random() * v.length)]!;
    src.playbackRate.value = 1 + (Math.random() - 0.5) * 0.06;
    g.gain.value = gain;
    src.connect(g).connect(new StereoPannerNode(ctx, { pan: Math.max(-0.8, Math.min(0.8, pan)) })).connect(this.mixer[bus]);
    src.start();
  }
}
