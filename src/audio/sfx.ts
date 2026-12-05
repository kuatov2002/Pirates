import { ZZFX } from "zzfx";
import { SFX, type SfxName } from "../data/sfx.ts";

// Samples are built once (with the sound's base randomness frozen per variant) and replayed with small pitch jitter.
export class Sfx {
  private bank = new Map<SfxName, number[][]>();
  volume = 1;

  constructor() {
    for (const name of Object.keys(SFX) as SfxName[]) {
      const variants: number[][] = [];
      for (let v = 0; v < 3; v++) variants.push(ZZFX.buildSamples(...(SFX[name] as unknown as number[])));
      this.bank.set(name, variants);
    }
    const resume = () => { if (ZZFX.audioContext.state !== "running") void ZZFX.audioContext.resume(); };
    addEventListener("keydown", resume);
    addEventListener("pointerdown", resume);
  }

  /** pan: -1..1 from screen x. */
  play(name: SfxName, pan = 0, gain = 1): void {
    if (ZZFX.audioContext.state !== "running") return;
    const v = this.bank.get(name)!;
    const samples = v[Math.floor(Math.random() * v.length)]!;
    ZZFX.playSamples([samples], this.volume * gain, 1 + (Math.random() - 0.5) * 0.06, Math.max(-0.8, Math.min(0.8, pan)));
  }
}
