// The music's worker: renders a song (or a sea's battle layer) off the main thread and hands back its two channels.
// ZzFX makes its own AudioContext when it loads, and a worker has none: a stand-in is set first, then it is loaded.
// The listener is attached at once (a request can come before ZzFX has loaded; it waits for it).
import { SONGS, battleLayer, type SongId } from "../data/music.ts";
import { renderSong, SONG_RATE } from "./music.ts";

(globalThis as Record<string, unknown>).AudioContext ??= class { sampleRate = SONG_RATE; };
const zzfx = import("zzfx").then(({ ZZFX }) => { ZZFX.sampleRate = SONG_RATE; return (...p: number[]) => ZZFX.buildSamples(...p); });

addEventListener("message", async (e: MessageEvent<string>) => {
  const build = await zzfx, key = e.data, [id, layer] = key.split(":") as [SongId, string | undefined];
  const [left, right] = renderSong(layer ? battleLayer(id) : SONGS[id], build, SONG_RATE);
  (postMessage as (m: unknown, t: Transferable[]) => void)({ key, left, right, rate: SONG_RATE }, [left.buffer, right.buffer]);
});
