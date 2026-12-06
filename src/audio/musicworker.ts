// The music's worker: renders a song (or a sea's battle layer) off the main thread and hands back its two channels.
// ZzFX makes its own AudioContext when it loads, and a worker has none: a stand-in is set first, then it is loaded.
// The listener is attached at once (a request can come before ZzFX has loaded; it waits for it). ZzFX builds at its own
// full rate; renderForGame halves the result (never build at the lower rate: a high filter there is unstable).
import { SONGS, battleLayer, flagshipLayer, type SongId } from "../data/music.ts";
import { renderForGame, SONG_RATE } from "./music.ts";

(globalThis as Record<string, unknown>).AudioContext ??= class { sampleRate = 44100; };
const zzfx = import("zzfx").then(({ ZZFX }) => (...p: number[]) => ZZFX.buildSamples(...p));

addEventListener("message", async (e: MessageEvent<string>) => {
  const build = await zzfx, key = e.data, [id, layer] = key.split(":") as [SongId, string | undefined];
  const [left, right] = renderForGame(layer === "flagship" ? flagshipLayer(id) : layer ? battleLayer(id) : SONGS[id], build);
  (postMessage as (m: unknown, t: Transferable[]) => void)({ key, left, right, rate: SONG_RATE }, [left.buffer, right.buffer]);
});
