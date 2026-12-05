// Props drawn as pixel rows in the game palette and written as cosprite sprites (assets/props/*.sprite.json).
import { writeFileSync, mkdirSync } from "node:fs";

const sprite = (w, h, palette, frames, pivot, tags) => ({
  format: "cosprite/sprite@1", width: w, height: h, encoding: "indexed", palette: ["#00000000", ...palette.map((c) => c + "ff")],
  layers: [{ id: "body", name: "Body", visible: true, opacity: 1 }], frames: frames.map(() => ({ duration: 100 })), tags, pivot,
  cels: { body: frames.map((rows) => rows.map((r) => [...r].map((ch) => (ch === "." ? "00" : (parseInt(ch, 36)).toString(16).padStart(2, "0"))).join(""))) },
});

// powder barrel: oak staves lit from the left, iron hoops, a painted powder mark; frame 1 is the lit fuse
// 1 ink, 2 wood0, 3 wood1, 4 wood2, 5 wood3, 6 steel0, 7 steel1, 8 red2, 9 gold3, a danger
const barrel = [
  "...1111111111...",
  "..155555444431..",
  ".15776777766631.",
  ".15544444443331.",
  "1554444444433331",
  "1554448884433331",
  "1554488888433331",
  "1776777777766661",
  "1554448884433331",
  "1554444444433331",
  "1554444444433331",
  "1554444444433331",
  "1776777777766661",
  ".15544444443331.",
  ".15544444433331.",
  ".15776777766631.",
  "..155544443331..",
  "...1111111111...",
];
const lit = barrel.map((r, i) => (i === 0 ? "...1111aa111111." : i === 1 ? "..15555944443a1." : r));
mkdirSync("assets/props", { recursive: true });
writeFileSync("assets/props/barrel.sprite.json", JSON.stringify(sprite(16, 18,
  ["#140f1c", "#3a2218", "#5e3a24", "#8c5c34", "#ba864a", "#3e3e50", "#6e7290", "#d23c3c", "#fff6c0", "#ff5a32"],
  [barrel, lit], { x: 8, y: 18 }, [{ name: "idle", from: 0, to: 0, direction: "forward" }, { name: "lit", from: 1, to: 1, direction: "forward" }])));
// a copper kettle (1 ink, 2 red0, 3 red1, 4 wood3, 5 gold2, 6 gold3, 7 steel3 steam)
const kettle = [
  "..1111...",
  ".155561..",
  "13333331.",
  "133333311",
  "123333311",
  ".122221..",
];
writeFileSync("assets/props/kettle.sprite.json", JSON.stringify(sprite(9, 6, ["#140f1c", "#4a1426", "#8e2434", "#ba864a", "#f8d24a", "#fff6c0"], [kettle], { x: 4, y: 6 }, [{ name: "idle", from: 0, to: 0, direction: "forward" }])));
// a grenade: an iron ball with a fuse; frame 1 has the fuse spark (1 ink, 2 steel0, 3 steel1, 4 wood1, 5 gold3, 6 danger)
const grenade = ["..14..", ".1221.", "123321", "122221", ".1221.", "..11.."];
const spark = ["..56..", ".1221.", "123321", "122221", ".1221.", "..11.."];
writeFileSync("assets/props/grenade.sprite.json", JSON.stringify(sprite(6, 6, ["#140f1c", "#3e3e50", "#6e7290", "#5e3a24", "#fff6c0", "#ff5a32"], [grenade, spark], { x: 3, y: 6 }, [{ name: "idle", from: 0, to: 1, direction: "forward" }])));
// a cargo crate in a rope sling (1 ink, 2 wood0, 3 wood1, 4 wood2, 5 wood3, 6 wood4)
const crate = [
  "1111111111111111111111",
  "1665555555555555555541",
  "1654444444444444444431",
  "1643333333333333333331",
  "1654444444444444444431",
  "1654444434444434444431",
  "1654444434444434444431",
  "1655555555555555555541",
  "1654444434444434444431",
  "1654444434444434444431",
  "1654444434444434444431",
  "1643333333333333333331",
  "1654444444444444444431",
  "1655555555555555555541",
  "1222222222222222222221",
  "1111111111111111111111",
];
writeFileSync("assets/props/crate.sprite.json", JSON.stringify(sprite(22, 16, ["#140f1c", "#3a2218", "#5e3a24", "#8c5c34", "#ba864a", "#e2bc7c"], [crate], { x: 11, y: 16 }, [{ name: "idle", from: 0, to: 0, direction: "forward" }])));
// a deck gun on its truck carriage, muzzle to the right (flipped at runtime); 1 ink 2 steel0 3 steel1 4 steel2 5 wood0 6 wood1 7 wood2 8 gold1
const cannon = [
  "..................................",
  ".........1111111111111111111111...",
  ".......113333333333333333333331...",
  "......1224444444444444444444441...",
  "......12222222222222222222222221..",
  ".......11222222222222222222111....",
  "....11117777777777711111..........",
  "...1677777777777777761............",
  "...1666666666666666661............",
  "...1551.155555551.1551............",
  "..1222211.......1122221...........",
  "..1233321.......1233321...........",
  "..1222221.......1222221...........",
  "...11111.........11111............",
];
writeFileSync("assets/props/cannon.sprite.json", JSON.stringify(sprite(34, 14, ["#140f1c", "#3e3e50", "#6e7290", "#aab2c4", "#3a2218", "#5e3a24", "#8c5c34"], [cannon], { x: 12, y: 14 }, [{ name: "idle", from: 0, to: 0, direction: "forward" }])));
// shot: a round iron ball, and two balls on a chain
writeFileSync("assets/props/roundshot.sprite.json", JSON.stringify(sprite(6, 6, ["#140f1c", "#3e3e50", "#6e7290"], [[".1111.", "122331", "122221", "122221", "122221", ".1111."]], { x: 3, y: 3 }, [{ name: "idle", from: 0, to: 0, direction: "forward" }])));
writeFileSync("assets/props/chainshot.sprite.json", JSON.stringify(sprite(14, 10, ["#140f1c", "#3e3e50", "#6e7290", "#aab2c4"], [
  ["111...........", "1231..........", "12221.........", ".111.4.4......", "......4.4.....", "........4.4...", ".........4.111", ".........12321", "..........1221", "...........11."],
  ["...........111", "..........1321", ".........12221", "......4.4.111.", "....4.4.......", "..4.4.........", "111...........", "12321.........", "1221..........", ".11..........."],
], { x: 7, y: 5 }, [{ name: "idle", from: 0, to: 1, direction: "forward" }])));
// a sea chest wedged in the hold: oak, two iron bands, a brass lock plate; frame 1 is sprung open, the lid thrown back
// and the coins heaped inside (1 ink, 2 wood0, 3 wood1, 4 wood2, 5 wood3, 6 steel0, 7 steel1, 8 gold0, 9 gold1, a gold2, b gold3)
const band = "1" + "7".repeat(16) + "1", side = "15" + "4".repeat(13) + "331";
const body = ["1".repeat(18), "15" + "4".repeat(5) + "8aa8" + "4".repeat(4) + "331", "15" + "4".repeat(5) + "8198" + "4".repeat(4) + "331", "15" + "4".repeat(5) + "8998" + "4".repeat(4) + "331", band, side, "14" + "3".repeat(13) + "321", "1" + "2".repeat(16) + "1", "." + "1".repeat(16) + "."];
const chestShut = ["..11111111111111..", ".1" + "5".repeat(14) + "41", "15" + "4".repeat(13) + "331", band, "1" + "3".repeat(16) + "1", ...body];
const chestOpen = ["..11111111111111..", ".1" + "3".repeat(14) + "1.", ".1" + "2".repeat(14) + "1.", "1baaa9aabaaaa9aa91", "1" + "9a".repeat(8) + "1", ...body.map((r, i) => (i === 2 ? "15" + "4".repeat(5) + "8998" + "4".repeat(4) + "331" : r))];
for (const r of [...chestShut, ...chestOpen]) if (r.length !== 18) throw new Error(`chest row ${r} is ${r.length} wide`);
const woodGold = ["#140f1c", "#3a2218", "#5e3a24", "#8c5c34", "#ba864a", "#3e3e50", "#6e7290", "#6c4c14", "#c89428", "#f8d24a", "#fff6c0"];
writeFileSync("assets/props/chest.sprite.json", JSON.stringify(sprite(18, 14, woodGold, [chestShut, chestOpen], { x: 9, y: 14 },
  [{ name: "shut", from: 0, to: 0, direction: "forward" }, { name: "open", from: 1, to: 1, direction: "forward" }])));
// a coin spinning: face, turning, edge (same palette)
const coin = [[".11.", "1ab1", "1a91", ".11."], [".11.", ".ab1", ".a91", ".11."], ["..1.", "..a.", "..9.", "..1."]];
writeFileSync("assets/props/coin.sprite.json", JSON.stringify(sprite(4, 4, woodGold, coin, { x: 2, y: 4 }, [{ name: "spin", from: 0, to: 2, direction: "pingpong" }])));
console.log("props: barrel, kettle, grenade, crate, cannon, roundshot, chainshot, chest, coin");
// the flagship's mortar: a squat bronze tube on a timber bed, mouth up and canted toward the bow
// (1 ink, 2 wood0, 3 wood1, 4 wood2, 5 wood3, 6 steel0, 7 steel1, 8 gold0, 9 gold1, a gold2, b gold3)
const mortar = [
  "......11111.......",
  ".....1aaab91......",
  ".....1a9998811....",
  "....1a99988881....",
  "....1a99888881....",
  "...1a999888881....",
  "...1a99888881.....",
  "..1aa9988881......",
  "..1b9988881.......",
  "..11a99881........",
  ".1555444443331....",
  "155444444443331...",
  "167777777776661...",
  ".1111111111111....",
];
for (const r of mortar) if (r.length !== 18) throw new Error(`mortar row ${r} is ${r.length} wide`);
writeFileSync("assets/props/mortar.sprite.json", JSON.stringify(sprite(18, 14, woodGold, [mortar], { x: 8, y: 14 }, [{ name: "idle", from: 0, to: 0, direction: "forward" }])));
console.log("props: mortar");
