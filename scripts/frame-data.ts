// Measures startup/active/recovery of every attack and the parry windows by running the sim, then prints a markdown
// table and fails if a measurement disagrees with src/data. node scripts/frame-data.ts [--out file]
import { writeFileSync } from "node:fs";
import { createWorld, step } from "../src/sim/world.ts";
import { A } from "../src/sim/actions.ts";
import { setState } from "../src/sim/body.ts";
import { isActive, attackDef } from "../src/sim/combat.ts";
import { PLAYER_ATTACKS, DUELIST_ATTACKS, attackLength } from "../src/data/attacks.ts";
import { ENEMIES } from "../src/data/enemies.ts";
import { PARRY } from "../src/data/combat.ts";

const rows: string[] = [], bad: string[] = [];
const row = (who: string, id: string, d: { startup: number; active: number; recovery: number; parryable: boolean }, m: { s: number; a: number; r: number }) => {
  const ok = m.s === d.startup && m.a === d.active && m.r === d.recovery;
  if (!ok) bad.push(`${who}.${id}`);
  rows.push(`| ${who} | ${id} | ${d.startup} / ${m.s} | ${d.active} / ${m.a} | ${d.recovery} / ${m.r} | ${d.parryable ? "yes" : "**no**"} | ${ok ? "ok" : "MISMATCH"} |`);
};
for (const id of ["light1", "light2", "light3", "heavy", "lunge", "sweep", "pommel"] as const) {
  const w = createWorld(1);
  w.foes[0]!.x = 460;
  // a chain technique is measured as the first slot of a row that holds it
  if (id === "lunge" || id === "sweep" || id === "pommel") w.build.chain = [id, null, null, null];
  w.player.chainIx = ["light1", "light2", "light3"].indexOf(id) < 0 ? 0 : ["light1", "light2", "light3"].indexOf(id);
  w.player.comboGrace = id === "light1" || id === "heavy" || w.build.chain[0] === id ? 0 : 10;
  let s = 0, a = 0, r = 0, seenActive = false;
  for (let i = 0; i < 100; i++) {
    step(w, i === 0 ? (id === "heavy" ? A.heavy : A.light) : 0);
    if (w.player.state !== "attack") break;
    if (isActive(w.player, attackDef(w.player))) { a++; seenActive = true; } else if (seenActive) r++; else s++;
  }
  row("player", id, PLAYER_ATTACKS[id], { s, a, r });
}
for (const T of Object.values(ENEMIES)) for (const id of Object.keys(T.attacks)) {
  const w = createWorld(1, T.id), f = w.foes[0]!;
  w.player.x = T.attacks[id]!.leap ? f.x - 40 : 30; // (a vault needs planks at the hero's back: at the rail it is refused for a jab)
  w.player.invuln = 1e9; // a hit would freeze the foe and stretch the measured active window
  w.barrels = []; w.cargo = []; // nothing on deck to blow up or fall on the foe being measured
  f.attack = id;
  setState(f, "attack", attackLength(T.attacks[id]!));
  // the frame the duellist commits shows the windup pose too: it is frame 1
  let s = 1, a = 0, r = 0, seenActive = false;
  const d00 = T.attacks[id]!, chainInto = d00.feint?.into ?? d00.teleport?.into;
  for (let i = 0; i < 160 && f.state === "attack"; i++) {
    step(w, 0);
    // (it ends where it turns into another blow, unless that is its own feint or vanish: a breakout's follow-up is a new attack)
    if (f.state !== "attack" || (f.attack !== id && f.attack !== chainInto)) break;
    if (isActive(f, attackDef(f))) { a++; seenActive = true; } else if (seenActive) r++; else s++;
  }
  // a feint never lands as itself: it is measured against the attack it turns into
  const d0 = T.attacks[id]!, chain = d0.feint ?? (d0.teleport ? { at: d0.startup, into: d0.teleport.into } : null), into = chain ? T.attacks[chain.into]! : null;
  row(T.id, chain ? `${id} (into ${chain.into} at ${chain.at})` : id, into ? { ...into, startup: chain!.at + into.startup, parryable: into.parryable } : d0, { s, a, r });
}
// parry windows: the latest and earliest press (frames before impact) that still deflect a slash
const deflects = (before: number, spam: number) => {
  const w = createWorld(1), f = w.foes[0]!;
  w.player.x = 200; f.x = 226; f.brain.passive = true;
  for (let k = 0; k < spam; k++) { step(w, A.parry); step(w, 0); step(w, 0); step(w, 0); step(w, 0); }
  for (let i = 0; i < 60; i++) step(w, 0);
  if (spam) { for (let k = 0; k < spam; k++) { step(w, A.parry); for (let j = 0; j < 4; j++) step(w, 0); } }
  f.attack = "slash"; setState(f, "attack", attackLength(DUELIST_ATTACKS.slash));
  const impact = DUELIST_ATTACKS.slash.startup;
  let got = false;
  for (let i = 1; i <= impact + 4; i++) { step(w, i === impact - before ? A.parry : i > impact - before ? A.parry : 0); if (w.events.some((e) => e.t === "parry")) got = true; }
  return got;
};
const window = (spam: number) => { let n = 0; for (let b = 0; b < 30; b++) if (deflects(b, spam)) n = b + 1; return n; };
const fresh = window(0), spammed = window(3);
if (fresh !== PARRY.perfectWindow) bad.push(`parry window ${fresh} != ${PARRY.perfectWindow}`);
const md = `# Frame data (measured from the sim, 60 Hz)

Columns: data / measured. Frame 1 of an attack is the press (player) or the first windup frame (duellist).

| who | attack | startup | active | recovery | parryable | check |
|---|---|---|---|---|---|---|
${rows.join("\n")}

Perfect-parry window, fresh: **${fresh} frames** before impact (data ${PARRY.perfectWindow}).
Perfect-parry window after three re-presses inside ${PARRY.spamWindow} frames: **${spammed} frames** (data minimum ${PARRY.minWindow}).
`;
const out = process.argv.indexOf("--out");
if (out > 0) writeFileSync(process.argv[out + 1]!, md);
console.log(md);
if (bad.length) { console.error("MISMATCH: " + bad.join(", ")); process.exit(1); }
