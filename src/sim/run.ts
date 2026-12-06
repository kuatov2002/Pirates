// A run as pure, seeded state: three seas, each a chart of columns of nodes joined left to right. The hero sails
// from node to node; each leg costs provisions, more against the wind, and the wind veers after every node. With
// the stores gone, the legs are paid in health. Deterministic: one PRNG for the run, separate from any fight's.
import { makeRng, next, int, type Rng } from "./rng.ts";
import { HEALTH, HEART } from "../data/combat.ts";
import { SEAS, RUN, type SeaId } from "../data/seas.ts";
import type { ShipType } from "../data/modules.ts";

export type NodeKind = "boarding" | "storm" | "port" | "flagship" | "hulk"; // hulk: a derelict adrift, no crew: a choice, not a fight (D140)
export interface SeaNode { id: number; col: number; row: number; kind: NodeKind; ship?: ShipType["id"]; seed: number; next: number[]; rival?: string }
export interface Sea { id: SeaId; nodes: SeaNode[]; cols: number }
export interface Run {
  seed: number; rng: Rng;
  sea: number; seas: Sea[];
  at: number; // node id in the current sea; -1 at the sea's edge before the first leg
  visited: number[];
  wind: number; // compass point the wind blows FROM, 0 = east (from the right), counting anticlockwise in eighths
  provisions: number;
  gold: number; // coins taken from boarded ships, spent in port
  hp: number;
  maxHp: number; // his hearts at most on this voyage (4, or 5 or 6 as the ship's articles give)
  state: "chart" | "node" | "dead" | "won";
  charms?: string[]; // the voyage's charms the chart and the legs answer to (kept by the flow: «Карта мели», «Сломанный компас», «Компас без стрелки»)
}

const ROWS = 4; // a chart is at most four lanes tall

/** One sea's chart: a column per stop; boardings with a storm among them, then the port, then the flagship. */
/** `locked`: ship types not yet in the pool (the ship's log opens them). */
/** `extra`: more columns than the sea's own («Сломанный компас»: lost, he sails more legs). */
export function generateSea(r: Rng, seaIx: number, locked: ReadonlySet<string> = new Set(), extra = 0): Sea {
  const def = { ...SEAS[seaIx]!, ships: SEAS[seaIx]!.ships.filter((s) => !locked.has(`ship:${s}`)) }, boardings = int(r, def.boardings[0], def.boardings[1]) + extra, stormCol = int(r, seaIx === 0 ? 3 : 1, boardings - 1); // (never the first sea's first three stops: D127, D132)
  const nodes: SeaNode[] = [], cols: number[][] = [];
  const add = (col: number, row: number, kind: NodeKind) => {
    const n: SeaNode = { id: nodes.length, col, row, kind, seed: Math.floor(next(r) * 1e9), next: [] };
    if (kind === "boarding") n.ship = def.ships[int(r, 0, def.ships.length - 1)];
    // a storm catches one of the sea's own ships (from her seed, so the chart's draws stay as they were)
    if (kind === "storm") n.ship = def.ships[n.seed % def.ships.length];
    nodes.push(n); (cols[col] ??= []).push(n.id);
  };
  for (let c = 0; c < boardings; c++) {
    const n = c === 0 ? 2 : int(r, 2, 3), lanes = [...Array(ROWS).keys()];
    for (let i = lanes.length - 1; i > 0; i--) { const j = int(r, 0, i); [lanes[i], lanes[j]] = [lanes[j]!, lanes[i]!]; } // Fisher-Yates: same order on every engine
    const rows = lanes.slice(0, n).sort((a, b) => a - b);
    // a column away from the storm's, its lowest lane: a derelict adrift (no draw of its own: the chart's draws stay as they were)
    const hulkCol = stormCol + 1 <= boardings - 1 ? stormCol + 1 : stormCol - 1;
    rows.forEach((row, i) => add(c, row, c === stormCol && i === 0 ? "storm" : c === hulkCol && c > 0 && rows.length > 1 && i === rows.length - 1 ? "hulk" : "boarding"));
  }
  add(boardings, 1, "port");
  add(boardings + 1, 1, "flagship");
  // each node sails on to the one or two nearest lanes of the next column; every node there is reached by someone
  for (let c = 0; c < cols.length - 1; c++) {
    const here = cols[c]!.map((i) => nodes[i]!), there = cols[c + 1]!.map((i) => nodes[i]!);
    for (const a of here) {
      const near = [...there].sort((x, y) => Math.abs(x.row - a.row) - Math.abs(y.row - a.row));
      a.next = [near[0]!.id, ...(near[1] && Math.abs(near[1].row - a.row) <= 1 && next(r) < 0.6 ? [near[1].id] : [])];
    }
    for (const b of there) if (!here.some((a) => a.next.includes(b.id))) {
      const a = [...here].sort((x, y) => Math.abs(x.row - b.row) - Math.abs(y.row - b.row))[0]!;
      a.next.push(b.id);
    }
  }
  return { id: def.id, nodes, cols: cols.length };
}

export function createRun(seed: number, locked: ReadonlySet<string> = new Set(), maxHp = HEALTH.player): Run {
  const rng = makeRng(seed ^ 0x9e3779b9);
  const seas = SEAS.map((_, i) => generateSea(rng, i, locked));
  return { seed, rng, sea: 0, seas, at: -1, visited: [], wind: int(rng, 0, 7), provisions: RUN.provisions, gold: RUN.gold, hp: maxHp, maxHp, state: "chart" };
}

/** The nodes the hero may sail to from where he is. */
export function choices(run: Run): SeaNode[] {
  const sea = run.seas[run.sea]!;
  return run.at < 0 ? sea.nodes.filter((n) => n.col === 0) : sea.nodes[run.at]!.next.map((i) => sea.nodes[i]!);
}

/** The heading of a leg in compass eighths (0 = east), from the chart's layout: columns run east, lanes south. */
function heading(run: Run, to: SeaNode): number {
  const sea = run.seas[run.sea]!, from = run.at < 0 ? { col: -1, row: to.row } : sea.nodes[run.at]!;
  const a = Math.atan2(-(to.row - from.row), to.col - from.col); // y up
  return ((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8;
}

/** Against the wind: sailing into the quarter it blows from. */
export function upwind(run: Run, to: SeaNode): boolean {
  const d = Math.abs(heading(run, to) - run.wind) % 8;
  return Math.min(d, 8 - d) <= 1;
}

/** What floats on the leg to `to`, from her seed (second stage, fact 4: something met between the fights, seen on the
 * chart before the course is chosen): stores adrift (a provision), a wreck (a coin), or open water. */
export function legFind(to: SeaNode): "stores" | "wreck" | null {
  if (to.kind === "flagship") return null;
  const r = to.seed % 7;
  return r < 2 ? "stores" : r === 2 ? "wreck" : null;
}

export function legCost(run: Run, to: SeaNode): number {
  // («Карта мели»: he knows the shoals: against the wind costs no more than with it)
  return RUN.legCost + (upwind(run, to) && !run.charms?.includes("shoal-chart") ? RUN.upwindCost : 0);
}

/** The legs open now that run with the wind or across it («Компас без стрелки» marks them on the chart). */
export const fairLegs = (run: Run): SeaNode[] => choices(run).filter((n) => !upwind(run, n));

/** Sail one leg: pay in provisions (or, with none left, in health), arrive, and the wind veers. */
export function sail(run: Run, toId: number): SeaNode {
  const to = choices(run).find((n) => n.id === toId);
  if (!to || run.state !== "chart") throw new Error(`cannot sail to ${toId}`);
  const cost = legCost(run, to), paid = Math.min(cost, run.provisions);
  run.provisions -= paid;
  if (paid < cost) run.hp = Math.max(0, run.hp - RUN.hunger * HEART * (cost - paid));
  run.at = to.id;
  run.visited.push(to.id);
  // («Сломанный компас»: the wind lurches to any quarter, not a point or two)
  run.wind = run.charms?.includes("broken-compass") ? int(run.rng, 0, 7) : (run.wind + int(run.rng, RUN.windShift[0], RUN.windShift[1]) + 8) % 8;
  run.state = run.hp <= 0 ? "dead" : "node";
  return to;
}

/** The node is done: back to the chart, or on to the next sea after its flagship, or the run is won. */
export function leaveNode(run: Run, loot: { provisions?: number; gold?: number } = {}): void {
  run.provisions += loot.provisions ?? 0;
  run.gold += loot.gold ?? 0;
  const node = run.seas[run.sea]!.nodes[run.at]!;
  if (node.kind === "flagship") {
    if (run.sea === run.seas.length - 1) { run.state = "won"; return; }
    run.sea++; run.at = -1;
  }
  run.state = "chart";
}
