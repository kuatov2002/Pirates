// Minimal typings for the parts of pixelfx (JS, MIT) the renderer uses.
declare module "pixelfx" {
  export interface Frame { w: number; h: number; ox: number; oy: number; color: Uint32Array; light: Uint32Array }
  export interface FxInstance { readonly t: number; update(dt: number): void; draw(frame: Frame, layer?: "back" | "front"): void; stop(): void; done(): boolean }
  export interface FxModule { meta: { duration?: number; loop?: boolean; size?: [number, number] } }
  export function createFrame(w: number, h: number, ox?: number, oy?: number): Frame;
  export function clearFrame(f: Frame): Frame;
  export function createFx(mod: FxModule, o?: Record<string, unknown>): FxInstance;
  export const P: Record<string, number>;
  export const PF: Record<string, number>;
  export class Particles { constructor(o: Record<string, unknown>); spawn(...a: unknown[]): void; update(dt: number): void; draw(p: unknown, layer?: string): void }
  export class Lights { add(...a: unknown[]): void; update(dt: number): void; draw(p: unknown): void }
  export class Rng { constructor(seed: number); range(a: number, b: number): number; next(): number }
  export function fit(r: string[], n: number): number[];
}
declare module "pixelfx/fx/*" {
  import type { FxModule } from "pixelfx";
  export const meta: FxModule["meta"];
  const mod: FxModule;
  export default mod;
}
declare module "zzfx" {
  export const ZZFX: {
    volume: number;
    sampleRate: number;
    audioContext: AudioContext;
    buildSamples(...params: number[]): number[];
    playSamples(channels: number[][], volumeScale?: number, rate?: number, pan?: number, loop?: boolean): AudioBufferSourceNode;
  };
  export function zzfx(...params: number[]): AudioBufferSourceNode;
}
declare module "pixelfx" {
  export function sparkle(p: unknown, x: number, y: number, arm: number, c: number, tip?: number, k?: number): void;
  export function hex(h: string): number;
}
