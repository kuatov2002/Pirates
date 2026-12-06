// Everything the player sees and hears, driven by sim state and sim events. Nothing here feeds back into the sim.
import type { World, Fighter } from "../sim/world.ts";
import type { Foe, Player } from "../sim/types.ts";
import { FEEL } from "../data/feel.ts";
import { STANCE, POSTURE, HEALTH, HEART, SHAKE, HURT, CARGO, THROWN, GUN, YARD, FLOOD, BOARD, VAULT, BELFRY } from "../data/combat.ts";
import { ARENA } from "../data/arena.ts";
import { enemyType } from "../data/enemies.ts";
import { PLAYER_ATTACKS, type AttackDef } from "../data/attacks.ts";
import { loadSprite, frameAt, drawSprite, type Sprite, type SpriteDoc } from "./sprites.ts";
import { paintBackdrop, drawLive, C } from "./scene.ts";
import { Vfx } from "./vfx.ts";
import { Sfx } from "../audio/sfx.ts";
import type { SfxName } from "../data/sfx.ts";
import { W, H } from "./screen.ts";
import { shakeOffset } from "./shake.ts";
import { panFrom, duckDepth } from "../audio/music.ts";
import { paintShip, SAIL, paintSea, paintWaterline } from "./shippaint.ts";
import type { Level } from "../data/arena.ts";
import { groundBelow } from "../sim/body.ts";
import { waterAt, deckDrift } from "../sim/water.ts";
import { stepCamera, cameraOffset, type Camera } from "./camera.ts";
import type { TrophyId } from "../data/trophies.ts";
import { TROPHY_ICONS, TALISMAN_ICONS, ICON_COLORS } from "./icons.ts";
import { drawHearts, HEART_STEP } from "./hearts.ts";
import { chainIcon } from "./chainui.ts";
import { isChainMod, type TechId, type ChainModId } from "../data/chain.ts";

// every baked actor and prop is picked up by name: assets/actors/<type>.sprite.json, assets/props/<name>.sprite.json
const SPRITE_DOCS = import.meta.glob(["../../assets/actors/*.sprite.json", "../../assets/props/*.sprite.json"], { eager: true, import: "default" }) as Record<string, SpriteDoc>;
const spriteName = (path: string) => path.split("/").pop()!.replace(".sprite.json", "");

const foeAttackOf = (f: Foe, id: string): AttackDef | undefined => enemyType(f.type).attacks[id];

export interface Settings { shake: number; flash: number }

interface Telegraph { tick: number; unparryable: boolean; id: number }

// each talisman rings with its family's voice
/** The ringer hauling on the great bell's rope: the first one standing at his place there (one pair of fists on it). */
const hauler = (w: World) => w.foes.find((f) => w.belfry?.ringers.includes(f.id) && f.brain.rope && f.state === "move" && Math.abs(f.x - f.brain.holdX) < 10); // (a ringer only: a captain held aloof is held by the same flag)
const LOOK = 70; // frames the camera looks to a captain as he draws
const T_REFILL = 2; // health a frame the captain's bar refills by after a mark
const FAR_STORM = 600, THUNDER_LAG = 24; // the Strait: frames between far strikes, and how long after the flash the thunder comes
const FOG_BELL = 720; // frames between the far bell's tolls in the Skerries
const TALISMAN_VOICE: Record<string, SfxName> = { "salt-compass": "talismanRail", "sea-salt": "talismanRail", "fuse-teeth": "talismanPowder", "scorched-palms": "talismanPowder", "witch-knot": "talismanRope", recoil: "talismanPistol" };

// 9x9 pixel icons for the ways aboard: # outline, o metal (gold when chosen), w planks, h the dark of a hole
const ENTRY_ICONS: Record<"yard" | "bow" | "breach", readonly string[]> = {
  yard: ["....#....", "...#o#...", "....#....", "....#....", "#...#...#", "#o..#..o#", ".#o.#.o#.", "..#ooo#..", "...###..."],
  bow: [".......o.", "......o..", ".....o...", "#...##...", "##.#ww#..", "#wwwwww#.", "#wwwwwww#", ".#wwwww#.", "..#####.."], // a prow and its bowsprit
  breach: ["wwwwwwwww", "ww#w#wwww", "w#hh#h#ww", "#hhhhhh#w", "w#hhhhh#w", "ww#hhh#ww", "w#w#h#www", "wwww#wwww", "wwwwwwwww"], // planks stove in (h: the dark of the hole)
};

const LOOP = new Set(["idle", "run", "walk", "stagger", "reload", "block", "zip", "fall", "jump", "climb"]);

export class Presenter {
  readonly vfx = new Vfx();
  readonly sfx: Sfx;
  private sprites: Record<string, Sprite>;
  private backdrop = paintBackdrop();
  private trauma = 0;
  private kick = { x: 0, y: 0 };
  private whiteout = 0;
  private whiteColor: string = C.gold3; // gold for your triumphs, red for your wounds
  private inkout = 0; // impact frames: the scene goes to ink and the fighters to white for two frames
  private landedAt = new Map<number, number>();
  private telegraphs = new Map<number, Telegraph>();
  private trophyFlash = 0;
  private look: { x: number; y: number; t: number } | null = null; // where the camera looks a moment instead of at the hero
  private served = 0; // frames left of the linstock at the mortar's touch-hole
  private mortarSeen = false;
  private smokeAt: { x: number; y: number; t: number } | null = null; // the column rising off a blown powder room
  private captainHp = 0; // the health the captain's bar shows
  private rings: { x: number; y: number; t: number }[] = []; // a great toll's rings spreading out from the bell
  private fogBell = 0; // frames left of the far thing behind the ship: the Skerries' bell ringing (its belfry glints), the Strait's far strike
  private flickerX = 0; private flickerT = 0; private boltX = 0; private boltY = 0; private boltT = 0;
  private hudTrophies: readonly TrophyId[] = [];
  private hudCharged: readonly boolean[] = [];
  private hudOffer: TrophyId | null = null;
  private tracers: { x0: number; x1: number; y: number; slope: number; life: number }[] = [];
  private deathFade = 0;
  private shakePhase = 0;
  private cannonKick = 0; // the deck gun rolls back on its carriage after a shot
  private cam: Camera = { x: 0, y: 0 };
  worldSize = { w: W, h: H }; // the G1 deck is one screen; ships set this wider
  private level: Level | null = null;

  /** The whole level at once, camera at the origin, no shake: for ship reviews. */
  drawFull(ctx: CanvasRenderingContext2D, w: World): void {
    const cam = this.cam, trauma = this.trauma;
    this.cam = { x: 0, y: 0 };
    this.trauma = 0;
    this.draw(ctx, w, new Map(), 1);
    this.cam = cam;
    this.trauma = trauma;
  }

  /** A new level: repaint its static picture and size the camera's world. */
  setLevel(level: Level): void {
    this.level = level;
    this.mortarSeen = false; this.smokeAt = null; this.look = null; this.deathFade = 0; this.pops = []; this.killer = null; // (a new ship: her first shell, her smoke, nothing looked at yet, not dark)
    this.backdrop = level.ship ? paintShip(level, level.ship) : paintBackdrop();
    this.worldSize = { w: level.w, h: level.h };
    this.cam = { x: Math.max(0, level.playerStart - W / 2), y: Math.max(0, level.h - H) };
  }
  settings: Settings = { shake: 1, flash: 1 };
  lastDrawnX = 0; // where the player was drawn last frame (dev checks of interpolation)

  /** Where the hero stood on screen in the last frame drawn (a preview crops round him). */
  heroAt = { x: W / 2, y: H / 2 };
  /** The HUD drawn over the world (a ware's preview draws none: it sits under the quay's own). */
  hud = true;
  /** sfx: its sound (a silent one for a ware's preview, which must not sound over the quay). */
  constructor(sfx?: Sfx) {
    this.sfx = sfx ?? new Sfx();
    this.sprites = Object.fromEntries(Object.entries(SPRITE_DOCS).map(([path, doc]) => [spriteName(path), loadSprite(doc)]));
  }

  private frameTicks = 0;
  /** A clock for screens drawn outside the world (the chart). */
  ticks(): number { return ++this.frameTicks; }
  /** A man of this type standing at (x, y), off the deck (the death chart's killer), in an ink rim. */
  drawStill(ctx: CanvasRenderingContext2D, type: string, x: number, y: number, facing: 1 | -1, tick: number): void {
    const s = this.sprites[type]; if (!s) return;
    const fr = frameAt(s, "idle", tick, true);
    for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) drawSprite(ctx, s, fr, x + ox, y + oy, facing, "ink");
    drawSprite(ctx, s, fr, x, y, facing, "normal");
  }
  /** The voyage's sounds, centred. */
  /** (won: the way home after a won voyage has its own bell; after a death it is the restart) */
  flowSound(name: "uiMove" | "uiPick" | "sail" | "loot" | "restart" | "hunger" | "buy" | "refuse" | "bell" | "ink" | "home" | "horn" | "greatToll" | "lightning" | "taken" | "seaSplash" | "logEntry" | "mend", won = false): void {
    if (name === "uiMove" || name === "uiPick" || name === "buy" || name === "refuse") { this.sfx.play(name, 0, 1, "ui"); return; } // (the chart's and the quay's choices are the menus' own sounds)
    this.sndScreen(name === "home" ? (won ? "homecoming" : "restart") : name, W / 2);
  }
  private lastFreeze = 0; private duckT = 0; private duckD = 1;
  private lastBlow: { id: number; tick: number } | null = null; private killer: number | null = null;
  private hudChain: readonly (TechId | ChainModId | null)[] = []; private chainShow = 0;
  private duckFor(frames: number, depth: number) { this.duckT = Math.max(this.duckT, frames); this.duckD = Math.min(this.duckD, depth); }

  /** Menu sounds, centred. */
  uiSound(name: "uiMove" | "uiPick" | "uiDrop" | "uiBind"): void { this.sfx.play(name, 0, 1, "ui"); }

  /** A sound from something on deck, outside the sim's events (the log's page as he steps up to the lectern). */
  soundAt(name: SfxName, x: number): void { this.snd(name, x); }

  /** Home from a lost voyage: his deck comes up out of the black the chart went down into. */
  fadeIn(frames = 16): void { this.inkIn = this.inkInOf = frames; }
  private inkIn = 0; private inkInOf = 1;

  /** A sound from a place in the world: panned where that place is on screen (the camera scrolls a wide ship). */
  private snd(name: SfxName, x: number, gain = 1) { this.sndScreen(name, x - this.cam.x, gain); }
  /** A sound from a place on screen (the centre for the voyage's own sounds; a side for the weather far off). */
  private sndScreen(name: SfxName, sx: number, gain = 1) { this.sfx.play(name, panFrom(sx, 0, W), gain); }
  private shake(amount: number, dir = 0) {
    this.trauma = Math.min(1, this.trauma + amount);
    this.kick.x += dir * amount * 5;
  }

  /** Called once per sim step with that step's events. */
  consume(w: World): void {
    const feet = (y: number) => y;
    // the music dips under a hitstop as it begins (deeper for a longer one) and under the loud blasts, then comes back
    const f = w.player.freeze;
    if (f > 0 && this.lastFreeze === 0) this.duckFor(f, duckDepth(f));
    this.lastFreeze = f;
    if (w.events.some((e) => e.t === "explosion" || e.t === "cannon" || e.t === "yardLand")) this.duckFor(6, 0.5);
    if (this.chainShow > 0) this.chainShow--;
    if (w.player.comboGrace > 0) this.chainShow = Math.max(this.chainShow, 20);
    this.chainNext = w.player.state === "attack" || w.player.comboGrace > 0 ? w.player.chainIx : 0;
    if (this.duckT > 0) { this.duckT--; this.sfx.mixer.duck(this.duckD); } else { this.duckD = 1; this.sfx.mixer.duck(1); }
    // who dealt the last blow at him (a swing or strike, or the man nearest a thrown thing or a shot): if it kills him,
    // that man stays lit beside him as the dark comes down (why he lost, shown: sakurai #116)
    for (const e of w.events) {
      if ((e.t === "swing" || e.t === "strike") && e.id !== w.player.id) this.lastBlow = { id: e.id, tick: w.tick };
      if (e.t === "throw" || (e.t === "shot" && e.by !== "player")) { const f = [...w.foes].filter((g) => g.hp > 0).sort((a, b) => Math.abs(a.x - e.x) - Math.abs(b.x - e.x))[0]; if (f) this.lastBlow = { id: f.id, tick: w.tick }; }
      if (e.t === "swing" && e.id === w.player.id) this.chainShow = 90;
      if (e.t === "death" && e.kind === "player") this.killer = this.lastBlow && w.tick - this.lastBlow.tick < 180 ? this.lastBlow.id : null;
    }
    // in the Skerries a monastery bell tolls far off in the fog, now and then: low, soft-edged, never a monk's toll
    if (this.fogBell > 0) this.fogBell--;
    for (const g of this.rings) g.t++; this.rings = this.rings.filter((g) => g.t < 22);
    if (w.sea === "skerries" && (w.tick + w.seed * 37) % FOG_BELL === FOG_BELL - 1) { this.sndScreen("fogBell", W * 0.2, 0.8); this.fogBell = 90; }
    // in the Strait lightning strikes far off now and then: the light first, the thunder a long beat after it
    if (w.sea === "strait") { const t = (w.tick + w.seed * 53) % FAR_STORM; if (t === FAR_STORM - 1) this.fogBell = 12; if (t === THUNDER_LAG) this.sndScreen("thunderFar", W * 0.72, 0.9); }
    for (const e of w.events) {
      switch (e.t) {
        case "step": this.snd("step", e.x, e.kind === "player" ? 1 : 0.6); break;
        case "jump": this.snd("jump", e.x); this.vfx.dust(e.x, e.y, 0, 3); break;
        case "land":
          this.landedAt.set(this.idAt(w, e.x, e.y), w.tick);
          this.snd("land", e.x, Math.min(1.4, e.speed / 4));
          this.vfx.dust(e.x, e.y, 0, e.speed > 5 ? 6 : 4);
          if (e.speed > 5.5) this.shake(0.12);
          break;
        case "strike": {
          const heavy = e.heavy, f = w.foes.find((o) => o.id === e.id);
          const d = e.kind === "foe" ? (f ? foeAttackOf(f, e.attack) : undefined) : (w.player.chainDef?.id === e.attack ? w.player.chainDef : PLAYER_ATTACKS[e.attack as keyof typeof PLAYER_ATTACKS]);
          const kind = d?.trail ?? (e.kind === "foe" ? "foe" : "light");
          // a swing that is parried or blocked on its first frame never draws its trail: the clash replaces it
          const stopped = w.events.some((o) => o.t === "parry" || o.t === "block" || o.t === "guardbreak");
          if (e.attack !== "finisher" && kind !== "none" && !stopped && !d?.ranged && !d?.thrown && !d?.cutsRope && !d?.waves && !d?.teleport && !d?.gust && !d?.bolt && !d?.cannon) this.vfx.slash(e.x + e.facing * 4, e.y, e.facing, kind, d ? !d.parryable : false); // danger orange only on unparryable trails
          this.snd(heavy ? "swingHeavy" : "swing", e.x);
          break;
        }
        case "telegraph":
          this.telegraphs.set(e.id, { tick: w.tick, unparryable: e.unparryable, id: e.id });
          {
            // a rope-cutter's tell sits on the knot of the sling he is after, not on his body
            const cutter = w.foes.find((f) => f.id === e.id), sling = cutter && foeAttackOf(cutter, e.attack)?.cutsRope ? w.cargo.find((c) => c.id === cutter.brain.slingId) : undefined;
            const leap = cutter ? foeAttackOf(cutter, e.attack)?.leap : undefined;
            if (sling) this.vfx.tell(sling.x, sling.yardY + 6, true);
            else if (leap) this.vfx.tell(e.x + e.facing * 14, e.y - 3, false); // a vault: the glint on the planks where the staff goes in
            else this.vfx.tell(e.x - e.facing * 3, e.y - 46, e.unparryable && !(cutter && foeAttackOf(cutter, e.attack)?.wind));
          }
          const windy = !!(w.foes.find((f) => f.id === e.id) && foeAttackOf(w.foes.find((f) => f.id === e.id)!, e.attack)?.wind);
          this.snd(e.unparryable && !windy ? "telegraphDanger" : "telegraph", e.x, e.unparryable ? 1 : w.foes.find((f) => f.id === e.id) && foeAttackOf(w.foes.find((f) => f.id === e.id)!, e.attack)?.heavy ? 0.9 : 0.5);
          break;
        case "hit": {
          const onPlayer = e.target === "player";
          const fy = onPlayer ? w.player.y : (w.foes.find((f) => Math.abs(f.x - e.x) < 30)?.y ?? e.y + 24);
          this.vfx.hit(e.x, e.y, feet(fy), e.dir, e.heavy, onPlayer);
          this.snd(onPlayer ? "hurt" : e.heavy ? "hitHeavy" : "hit", e.x);
          if (onPlayer && e.heavy) this.snd("hitHeavy", e.x, 0.8); // a heavy blow on the hero is heard as one, under his cry
          this.shake(onPlayer ? (e.heavy ? 0.7 : 0.55) : e.heavy ? 0.42 : 0.24, e.dir);
          if (onPlayer) { this.whiteout = Math.max(this.whiteout, 2); this.whiteColor = C.red2; }
          break;
        }
        case "block":
          this.vfx.block(e.x, e.y, e.target === "player" ? w.player.y : e.y + 24);
          this.snd("block", e.x, e.heavy ? 1.3 : 1);
          this.shake(e.heavy ? 0.3 : 0.18, e.dir);
          break;
        case "parry":
          this.vfx.parry(e.x, e.y, w.player.y);
          this.snd("parry", e.x);
          this.shake(0.38, e.dir);
          this.whiteout = Math.max(this.whiteout, 2);
          this.whiteColor = C.gold3;
          break;
        case "parryPress": this.snd("parryPress", e.x); break;
        case "swing":
          this.snd("windup", e.x, e.heavy ? 1 : 0.6);
          // a technique shaped by a chain modifier rings and glints on the blade as it winds up
          if (e.mods?.length) { this.snd("temper", e.x, 0.6 + 0.2 * e.mods.length); this.pop(e.x - e.facing * 4, e.y - 34, "spark"); }
          break;
        case "talisman": this.snd(TALISMAN_VOICE[e.id] ?? "talisman", e.x); this.pop(w.player.x, w.player.y - 50, "icon", TALISMAN_ICONS[e.id]); break; // (the charm that fired, its own icon over his head)
        case "recharge": this.snd("recharge", e.x, 0.8); this.trophyFlash = Math.max(this.trophyFlash, 30); break; // (its slot glints on the HUD)
        case "read": this.snd("read", e.x); this.pop(e.x, e.y - 8, "icon", TROPHY_ICONS[e.trophy as TrophyId]); break; // (the blow read, its own icon where it was read)
        case "trophy": this.snd("trophy", e.x); this.vfx.finisher(e.x, e.y + 16); this.whiteout = Math.max(this.whiteout, 2); this.whiteColor = C.gold3; this.trophyFlash = 90; break;
        case "bellSwing": this.snd("bellCreak", e.x); break;
        case "mark": this.snd("markTaken", e.x); this.vfx.parry(e.x, e.y + 12, e.y + 40); this.shake(0.6); this.whiteout = Math.max(this.whiteout, 3); this.whiteColor = C.gold3; break;
        case "greatToll": this.snd("greatToll", e.x); this.rings.push({ x: e.x, y: e.y, t: 0 }); this.shake(0.55); break;
        case "bellCrash": this.snd("bellCrash", e.x); this.vfx.dust(e.x, e.y, -1, 8); this.vfx.dust(e.x, e.y, 1, 8); this.shake(0.8); break;
        case "vault": this.snd("vault", e.x); this.vfx.dust(e.x, e.y, -e.dir, 5); this.shake(0.12); break;
        case "incense": this.snd("incense", e.x, 0.8); this.vfx.dust(e.x, e.y, 0, 6); break;
        case "flicker": this.snd("flicker", e.x, 0.8); this.flickerX = e.x; this.flickerT = 45; break;
        case "farStrike": this.snd("farStrike", e.x); this.boltX = e.x; this.boltY = e.y; this.boltT = 5; this.whiteout = Math.max(this.whiteout, 1); this.whiteColor = C.steel1; this.shake(0.3); this.flickerT = 0; break; // (the storm: darker, further off than a rod)
        case "guardUp": this.snd("guardUp", e.x); this.vfx.tell(e.x, e.y, false); break;
        case "lightning": this.snd("lightning", e.x); this.boltX = e.x; this.boltY = e.y; this.boltT = 8; this.whiteout = Math.max(this.whiteout, 3); this.whiteColor = C.steel3; this.shake(0.6); this.flickerT = 0; break;
        case "scrape": this.snd("scrape", e.x, 0.8); this.vfx.dust(e.x, e.y, 0, 2); break;
        case "barrelRoll": this.snd("barrelRoll", e.x, Math.min(1, 0.4 + e.speed / 2)); if (w.gun?.loose && Math.abs(e.x - w.gun.x) < 4) this.vfx.dust(e.x, e.y, 0, 3); break; // (a loose gun's trucks throw up dust)
        case "barrelThud": this.snd("barrelThud", e.x); this.vfx.dust(e.x, e.y, 0, 4); break;
        // the blade rings on the lock in sparks; the last blow throws the lid and splinters the plank behind it
        case "chestHit": this.snd("chestHit", e.x, e.blows > 0 ? 0.85 : 1); this.vfx.block(e.x, e.y, e.y + 8); this.shake(0.2); break;
        // the mortar's thump and its smoke; the shell's whistle starts as it turns over at the top of its arc
        case "mortar":
          this.snd("mortar", e.x); this.vfx.muzzle(e.x, e.y, -1, e.y + 12); this.vfx.blast(e.x, e.y - 8); this.vfx.dust(e.x, e.y + 10, 0, 6); this.shake(0.35);
          this.served = 16; if (!this.mortarSeen) { this.mortarSeen = true; if (!this.look) this.look = { x: e.x, y: e.y, t: LOOK - 20 }; } // (the first shell: the camera looks to who sent it)
          break;
        case "whistle": this.snd("whistle", e.x, 0.8); break;
        case "bellHum": this.snd("bellHum", e.x); this.pop(e.x, e.y, "spark"); break; // the bell only hums: one spark, no stun
        case "shipBell": this.snd("shipBell", e.x); this.pop(e.x, e.y + 14, "spark"); this.pop(e.x, e.y + 6, "spark"); this.shake(0.2); break; // (on the bell itself)
        case "arc": this.snd("arcCrackle", e.x); this.shake(0.45); this.vfx.dust(e.x, e.y, 0, 6); break;
        case "horn": if ((w.battery || w.belfry || w.boss) && !this.look) this.look = { x: e.x, y: e.y, t: LOOK }; this.snd("horn", e.x); this.vfx.tell(e.x, e.y, true); this.vfx.tell(e.x, e.y - 6, false); this.whiteout = Math.max(this.whiteout, 2); this.whiteColor = C.red2; break;
        case "splinters": this.snd("chestOpen", e.x, 0.7); this.vfx.splinters(e.x, e.y); this.vfx.dust(e.x, e.y, 0, 6); this.shake(0.25); break;
        case "chestShut": this.snd("chestShut", e.x); this.vfx.dust(e.x, e.y + 8, 0, 2); this.shake(0.08); break; // (no spark: there is no lock to strike)
        case "chestOpen": this.snd("chestOpen", e.x); this.vfx.splinters(e.x, e.y); this.pop(e.x, e.y - 4, "spark"); this.shake(0.45); break;
        case "coin": this.snd("coin", e.x, 0.7); this.pop(e.x, e.y - 4, "spark"); break;
        case "flash": this.snd("flicker", e.x, 1.2); this.pop(e.x, e.y, "spark"); this.vfx.parry(e.x, e.y, e.y + 30); this.shake(0.15); break; // («Маяк»: his own flash, not a foe's telegraph)
        case "bleed": this.snd(e.opened ? "bleedOpen" : "bleed", e.x); this.vfx.bleeding(e.x, e.y + 24, e.opened); break;
        case "burn":
          this.snd(e.caught ? "burnCatch" : "burn", e.x, e.floor ? 0.6 : 1);
          // burning planks throw embers (their strip draws the flames); a man alight burns in tongues of flame
          if (e.floor) this.vfx.dust(e.x, e.y + 22, 0, 3); else this.vfx.burning(e.x, e.y + 24, e.caught);
          if (e.caught && !e.floor) this.shake(0.15);
          break;
        case "trip": this.snd("trip", e.x); this.vfx.dust(e.x - 8, e.y, -1, 6); this.vfx.dust(e.x + 8, e.y, 1, 6); this.shake(0.3); break;
        case "guardbreak": this.vfx.hit(e.x, e.y, e.y + 24, 1, true, e.target === "player"); this.snd("guardbreak", e.x); this.shake(0.5); break;
        case "stagger": this.snd("stagger", e.x); this.shake(0.3); break;
        case "finisher":
          this.vfx.finisher(e.x, e.y);
          this.snd("finisher", e.x);
          this.shake(0.75, e.dir);
          this.inkout = 2;
          break;
        case "death": this.snd(e.kind === "player" ? "deathPlayer" : "deathFoe", e.x); break;
        case "shot":
          if (e.bolt) { this.vfx.tell(e.x, e.y, false); this.snd("throw", e.x); break; } // a hex leaves the staff without powder
          this.vfx.muzzle(e.x, e.y, e.dir, e.feet);
          this.tracers.push({ x0: e.x, x1: e.x + e.dir * 220, y: e.y, slope: e.slope ?? 0, life: 4 });
          this.snd("shot", e.x);
          this.shake(0.22, -e.dir);
          break;
        case "bulletHit": this.vfx.bulletHit(e.x, e.y, e.dir, e.y + 20); this.snd("bulletHit", e.x); break;
        case "reloadStart": this.snd("reloadStart", e.x); break;
        case "reloaded": this.snd("reloaded", e.x); break;
        case "hookThrow": this.snd("hookThrow", e.x); break;
        case "hookAttach": this.snd("hookAttach", e.x); this.shake(0.1); break;
        case "dodge": this.snd("dodge", e.x); this.vfx.dust(e.x, e.y, 0, 3); break;
        case "bodyFall": this.snd("bodyFall", e.x); this.vfx.dust(e.x - 16, e.y, -1, 8); this.vfx.dust(e.x + 16, e.y, 1, 8); this.shake(0.22); break;
        case "explosion": this.vfx.blast(e.x, e.y + 9); this.snd("explosion", e.x); this.shake(0.7, 0); this.whiteout = Math.max(this.whiteout, 1); this.whiteColor = C.gold3; break;
        case "splash": this.vfx.splash(e.x, e.y); this.snd("splash", e.x); break;
        case "throw": this.snd("throw", e.x); break;
        case "fizzle": this.vfx.dust(e.x, e.y, 0, 5); this.snd("fizzle", e.x); break;
        case "ropeCut": this.snd("ropeCut", e.x); this.vfx.dust(e.x, e.y, 0, 3); break;
        case "breach": if (e.strong && w.boss && !this.look) { this.look = { x: e.x, y: e.y - 40, t: LOOK - 30 }; this.smokeAt = { x: w.boss.powder.x, y: w.boss.powder.y, t: 0 }; } this.snd("breach", e.x); this.vfx.splash(e.x, e.y); this.vfx.splinters(e.x, e.y); this.shake(e.strong ? 0.6 : 0.35); break;
        case "uiMove": this.sndScreen("uiMove", W / 2); break;
        case "board": this.snd("board", e.x); if (e.kind === "breach") { this.vfx.splinters(e.x, e.y - 12); this.vfx.dust(e.x, e.y, 0, 8); } else this.vfx.dust(e.x, e.y, 0, 4); break;
        case "groan": this.snd("groan", e.x); this.shake(0.5, e.dir); break;
        case "flood": this.snd("flood", e.x, 0.6); break;
        case "swim": this.snd("swim", e.x, 0.8); this.vfx.splash(e.x, e.y + 6); break;
        case "gasp": this.snd("gasp", e.x); this.vfx.dust(e.x, e.y, 0, 3); break;
        case "climbStep": this.snd("climbStep", e.x, 0.7); break;
        case "yardCut": this.snd("yardCut", e.x); this.vfx.dust(e.x, e.y, 0, 4); this.vfx.splinters(e.x, e.y); this.shake(0.15); break;
        case "yardLand": this.snd("yardLand", e.x); for (let x = e.x0; x <= e.x1; x += 22) this.vfx.dust(x, e.y, x < e.x ? -1 : 1, 10); this.vfx.splinters(e.x0 + 6, e.y); this.vfx.splinters(e.x1 - 6, e.y); this.shake(0.8, 0); break;
        case "cargoLand": this.snd("cargoLand", e.x); this.vfx.dust(e.x - 12, e.y, -1, 10); this.vfx.dust(e.x + 12, e.y, 1, 10); this.vfx.splinters(e.x, e.y); this.shake(0.55); break;
        case "overboard": this.snd("overboard", e.x); break;
        case "seaSplash": this.vfx.splash(e.x, e.y); this.snd("seaSplash", e.x); this.shake(0.25); break;
        case "toll": this.snd("toll", e.x); this.shake(0.35); this.vfx.dust(e.x, e.y, 0, 8); break;
        case "appear": this.snd("appear", e.x); this.vfx.dust(e.x, e.y, 0, 6); this.vfx.dust(e.x, e.y - 12, 0, 4); break; // (out of the fog: dust and spray, no glint)
        case "gust": this.snd("gust", e.x); this.vfx.gust(e.x, e.y, e.dir); this.shake(0.3, e.dir); break;
        case "reflect": this.snd("reflect", e.x); break;
        case "shieldRip": this.snd("shieldRip", e.x); this.vfx.parry(e.x, e.y, e.y + 24); this.shake(0.4); break;
        case "cannon": this.snd("cannon", e.x); this.vfx.muzzle(e.x, e.y, e.dir, w.level.floorY); this.vfx.blast(e.x + e.dir * 4, e.y + 9); this.shake(0.6, -e.dir); this.cannonKick = 8; break;
        case "brace": this.snd("brace", e.x); this.vfx.dust(e.x, e.y, -e.dir, 8); this.vfx.block(e.x + e.dir * 6, e.y - 28, e.y); break;
        case "gunLay": this.snd(e.high ? "layHigh" : "telegraphDanger", e.x, 0.9); this.vfx.tell(e.x, e.y - (e.high ? 22 : 10), true); break;
        case "gunTurn": this.snd("gunTrundle", e.x, 0.8); this.vfx.dust(e.x, e.y, 0, 6); break;
        case "restart": this.sndScreen("restart", W / 2); this.deathFade = 0; this.telegraphs.clear(); break;
      }
    }
    // shake decays in sim time; hitstop does not stop it, which is what makes a freeze read as impact
    this.trauma = Math.max(0, this.trauma - SHAKE.decayPerFrame);
    this.kick.x *= 0.55;
    this.kick.y *= 0.55;
    this.shakePhase++;
    if (this.level !== w.level) this.setLevel(w.level);
    // choosing a way aboard: the camera frames the chosen one
    const pick = w.board?.options[w.board.index];
    // a captain drawing his blade off the screen: the camera looks to him a moment, then back to the hero
    if (this.look && --this.look.t <= 0) this.look = null;
    stepCamera(this.cam, pick ? { x: pick.x, y: pick.y, facing: 0 } : this.look ? { x: this.look.x, y: this.look.y, facing: 0 } : w.player, this.worldSize, { w: W, h: H });
    if (this.whiteout > 0) this.whiteout--;
    if (this.inkout > 0) this.inkout--;
    if (this.cannonKick > 0) this.cannonKick--;
    for (const h of w.hazards) if (h.life % 14 === 0) this.vfx.dust(h.x + ((h.life * 7) % (h.half * 2)) - h.half, h.y - 2, 0, 1); // steam off the scald
    // during hitstop the sparks keep moving at half speed: the bodies hold the pose, the clash still breathes
    const frozen = w.player.freeze > 0;
    this.vfx.update(frozen ? 0.5 / 60 : 1 / 60);
    for (const t of this.tracers) t.life--;
    this.tracers = this.tracers.filter((t) => t.life > 0);
    for (const q of this.pops) q.t++;
    this.pops = this.pops.filter((q) => q.t < (q.rows ? 30 : 14));
    if (w.phase === "dead") this.deathFade = Math.min(1, this.deathFade + 0.025);
    if (this.inkIn > 0) this.inkIn--;
  }

  private idAt(w: World, x: number, y: number): number {
    const all: Fighter[] = [w.player, ...w.foes];
    let best = all[0]!;
    for (const f of all) if (Math.abs(f.x - x) + Math.abs(f.y - y) < Math.abs(best.x - x) + Math.abs(best.y - y)) best = f;
    return best.id;
  }

  private playerTag(w: World, p: Player): [string, number] {
    switch (p.state) {
      case "attack": case "finisher": return [p.attack, p.stateT];
      case "recoil": return ["blockhit", p.stateT];
      case "climb": return ["climb", Math.floor(p.climbDist * 1.4)]; // hand over hand with the distance climbed, still when he stops
      case "dead": return ["death", p.stateT];
      case "move": {
        const landed = this.landedAt.get(p.id) ?? -99;
        if (!p.onGround) return [p.vy < 0 ? "jump" : "fall", w.tick];
        if (w.tick - landed < 8) return ["land", w.tick - landed];
        // carried down a heeling deck: braced against the slide, not walking
        if (w.heel.angle !== 0 && Math.abs(p.vx) > 0.15 && Math.abs(p.vx - deckDrift(w)) < 0.2) return ["block", w.tick];
        return Math.abs(p.vx) > 0.4 ? ["run", w.tick] : ["idle", w.tick];
      }
      default: return [p.state, p.stateT];
    }
  }

  private foeTag(w: World, f: Foe): [string, number] {
    switch (f.state) {
      // a swing caught on the hero's guard holds the locked-blades pose through the block freeze
      case "climb": return f.brain.climbT >= 1 ? ["hop", 0] : ["climb", f.stateT]; // holding at the head: a still grip, waiting
      case "rise": return ["climb", f.stateT];

      case "attack": {
        // a vault strike runs its windup fast: the windup pose is played through in the vault's own frames
        const base = f.brain.vault ? foeAttackOf(f, f.attack)?.startup : undefined;
        if (base && f.stateT < VAULT.grip) return ["hop", 0]; // a hand still on the yard, the crouch of coming over
        if (base && base > VAULT.startup) return [f.attack, f.stateT < VAULT.startup ? Math.floor(((f.stateT - VAULT.grip) * base) / (VAULT.startup - VAULT.grip)) : f.stateT + base - VAULT.startup];
        return [f.attack, f.stateT];
      }
      // a swing caught on the hero's guard: locked blades through the freeze, then the rebound
      case "guardhit": return f.blocked && f.freeze > 0 ? [f.attack === "overhead" ? "clashhigh" : "clash", 0] : [f.blocked ? "parried" : "guardhit", f.stateT];
      case "pulled": return ["hurt", f.stateT];
      // through the clash freeze the parried swing holds its strike frame, so the blades visibly meet
      case "parried": {
        const d = foeAttackOf(f, f.attack);
        return f.stateT === 0 && d ? [f.attack === "overhead" ? "clashhigh" : "clash", 0] : ["parried", f.stateT];
      }
      case "hurt": return f.brain.tripped ? ["fallen", f.stateT] : [f.stateLen >= HURT.heavyHitstun ? "hurtheavy" : "hurt", f.stateT];
      case "dead": return ["death", f.stateT];
      case "move": {
        // a ringer at the rope while the great bell is drawn back: hauling on it, arms up and down with the swing
        const b = w.belfry;
        if (b && b.swingAt >= 0 && f === hauler(w)) return ["haul", (w.tick - b.swingAt) % 24]; // (the one whose fists hold the rope's end; the other keeps his bell)
        return Math.abs(f.vx) > 0.25 ? ["walk", w.tick] : ["idle", w.tick];
      }
      default: return [f.state, f.stateT];
    }
  }

  private drawFighter(ctx: CanvasRenderingContext2D, s: Sprite, tag: string, t: number, x: number, y: number, f: Fighter, sheet: "normal" | "flash" | "danger" = "normal") {
    const frame = frameAt(s, tag, t, LOOP.has(tag));
    // hitstop jitter (visual only): the one taking the blow shakes 2 px, the one dealing it 1 px, decaying
    if (f.freeze > 0) {
      const took = f.flash > 0 || ["hurt", "parried", "guardhit", "blockhit", "stagger", "guardbreak", "dead"].includes(f.state);
      const amp = Math.min(took ? 2 : 1, Math.ceil(f.freeze / 3));
      x += (f.freeze % 2 ? 1 : -1) * amp;
      if (!f.onGround) y += (f.freeze % 2 ? -1 : 1) * amp;
    }
    if (f.kind === "player" && (f as Player).invuln > 0 && f.state === "move" && Math.floor((f as Player).invuln / 3) % 2 === 0) return drawSprite(ctx, s, frame, x, y, f.facing, sheet, 0.55);
    drawSprite(ctx, s, frame, x, y, f.facing, f.flash > 0 ? "flash" : sheet);
  }

  draw(ctx: CanvasRenderingContext2D, w: World, prev: Map<number, { x: number; y: number }>, alpha: number): void {
    const s = this.settings;
    // small shakes move only vertically; big ones go both ways (sakurai: the pattern changes with size)
    const sh = shakeOffset(this.trauma, this.shakePhase, s.shake, this.kick.x), co = cameraOffset(this.cam);
    const ox = sh.x + co.x, oy = sh.y + co.y;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (this.level !== w.level) this.setLevel(w.level);
    ctx.fillStyle = C.sky;
    ctx.fillRect(0, 0, W, H);
    ctx.setTransform(1, 0, 0, 1, ox, oy);
    // a generated ship sits on a live sea, so the horizon and the waterline can tilt as she settles by one end
    if (w.level.ship) paintSea(ctx, w.level, -ox, -ox + ctx.canvas.width, w.heel.angle, w.sea, w.tick, this.fogBell);
    ctx.drawImage(this.backdrop, 0, 0);
    if (w.level.ship) paintWaterline(ctx, w.level, -ox, -ox + ctx.canvas.width, w.heel.angle, w.tick);
    if (!w.level.ship) drawLive(ctx, w.tick);
    this.vfx.draw(ctx, "back", -ox, -oy);
    // scalding water on the planks: a pale sheet that steams, thinning as it cools
    for (const h of w.hazards) {
      if (h.fire) {
        // burning planks: an ember strip that flickers, charring at its ends as it dies
        const flick = (w.tick + Math.round(h.x)) >> 2 & 1, x = Math.round(h.x);
        ctx.fillStyle = C.wood1; ctx.fillRect(x - h.half, h.y - 1, h.half * 2 + 1, 2);
        ctx.fillStyle = flick ? C.gold3 : C.gold2; ctx.fillRect(x - h.half + 2, h.y - 2, h.half * 2 - 3, 2);
        ctx.fillStyle = C.red2; ctx.fillRect(x - 2 + flick * 3, h.y - 4, 2, 2);
        continue;
      }
      const k = h.life / THROWN.puddle, half = Math.round(h.half * (0.6 + 0.4 * k));
      ctx.globalAlpha = 0.5 + 0.4 * k; ctx.fillStyle = C.sea4; ctx.fillRect(Math.round(h.x) - half, h.y - 1, half * 2 + 1, 2);
      ctx.fillStyle = C.sea5; ctx.fillRect(Math.round(h.x) - half + 2, h.y - 1, half * 2 - 3, 1); ctx.globalAlpha = 1;
    }
    this.drawYards(ctx, w);
    // a ship taken: he plants his red colours in her planks beside him and they run up the staff, with a bell (the win
    // marked where it happened, where the camera is; second stage, research/audit/newcomer-playtest-2.md)
    if (w.phase === "won" && w.level.ship && !w.hub) {
      const p = w.player, k = Math.min(1, w.phaseT / 30), px = Math.round(p.x - p.facing * 12), foot = Math.round(p.y), fy = Math.round(foot - 12 - 26 * k), wave = (this.frameTicks >> 3) % 2;
      if (w.phaseT === 1) this.snd("taken", p.x);
      ctx.fillStyle = C.ink; ctx.fillRect(px - 1, foot - 42, 3, 42); ctx.fillStyle = C.wood3; ctx.fillRect(px, foot - 41, 1, 41);
      const fx = p.facing > 0 ? px - 13 : px + 2; // (streaming away from him, not over him)
      ctx.fillStyle = C.ink; ctx.fillRect(fx - 1, fy - 1, 14, 10); ctx.fillStyle = C.red2; ctx.fillRect(fx, fy, 12, 8 - wave); ctx.fillStyle = C.red1; ctx.fillRect(fx, fy + 6 - wave, 12, 2); ctx.fillStyle = C.steel3; ctx.fillRect(fx + 5, fy + 2, 3, 3);
    }
    if (w.belfry) this.drawBelfry(ctx, w); // (after the yards: a crate slung there never hides the bell's swing)
    this.drawAims(ctx, w);
    this.drawCargo(ctx, w);
    const gun = w.gun;
    if (gun && !gun.over) {
      // loose from its breeching: it bucks on the planks as it rolls, the parted rope's end trailing after it
      const roll = gun.loose ? Math.abs(gun.vx ?? 0) : 0, buck = roll > 0.6 && (((gun.rolled ?? 0) / 6) | 0) % 2 ? -1 : 0;
      if (gun.loose) for (const [ox, oy] of [[1, 0], [-1, 0], [0, -1], [0, 1]] as const) drawSprite(ctx, this.sprites.cannon!, 0, gun.x + ox, gun.y + buck + oy, gun.facing, "ink"); // (loose, it is outlined dark: never lost in a crowd)
      drawSprite(ctx, this.sprites.cannon!, 0, gun.x - gun.facing * Math.round(this.cannonKick / 2), gun.y + buck, gun.turn > 0 && gun.turn < GUN.turnFrames / 2 ? -gun.facing : gun.facing);
      // laid for its shot: the barrel lifted for the high chainshot, run level for the low roundshot, a glint at its muzzle
      // at the height the ball will fly (the gun itself tells high or low, not only its crew)
      const layer = w.foes.find((f) => f.state === "attack" && (f.attack === "roundshot" || f.attack === "chainshot") && f.stateT < (foeAttackOf(f, f.attack)?.startup ?? 0));
      const lay = w.battery?.lay ? { high: w.battery.lay.high, t: w.tick - w.battery.lay.at } : layer ? { high: layer.attack === "chainshot", t: layer.stateT } : null;
      if (lay && !gun.loose) {
        const high = lay.high, mx = gun.x + gun.facing * 22, my = gun.y - (high ? 20 : 9);
        if (high) { for (let k = 0; k < 10; k++) { ctx.fillStyle = k % 3 ? C.steel2 : C.steel3; ctx.fillRect(Math.round(gun.x + gun.facing * (10 + k)), gun.y - 11 - Math.round(k * 1.2), 3, 2); } } // (the barrel cocked up, in light steel against the dark rail)
        if ((lay.t >> 2) % 2 === 0) { ctx.fillStyle = C.danger; ctx.fillRect(mx - 1, my - 1, 3, 3); ctx.fillStyle = C.gold3; ctx.fillRect(mx, my, 1, 1); }
      }
      if (gun.loose) { ctx.fillStyle = C.wood4; const back = (gun.vx ?? 0) >= 0 ? -1 : 1; for (let k = 0; k < 12; k++) ctx.fillRect(Math.round(gun.x + back * (10 + k)), Math.round(gun.y - 6 + Math.sin((w.tick + k * 3) / 4) * (k / 6)), 1, 1); }
    }
    // chests in the holds (a struck lid jumps), and the coins they spilled, spinning where they lie
    this.drawBattery(ctx, w);
    this.drawShipBell(ctx, w);
    for (const c of w.chests) drawSprite(ctx, this.sprites.chest!, c.open ? 1 : 0, c.x + (c.shake > 4 ? (c.shake % 2 ? 1 : -1) : 0), c.y, 1);
    for (const k of w.coins) if (!k.taken) drawSprite(ctx, this.sprites.coin!, [0, 1, 2, 1][((k.t >> 3) + k.spin) % 4]!, Math.round(k.x), Math.round(k.y), 1);
    for (const b of w.barrels) {
      if (!b.alive) continue;
      // a rolling barrel lies on its side, its staves and hoops turning with the distance it has rolled
      if (Math.abs(b.vx) > 0.2) { this.drawRollingBarrel(ctx, b, w.tick); continue; }
      drawSprite(ctx, this.sprites.barrel!, b.fuse > 0 && Math.floor(b.fuse / 2) % 2 === 0 ? 1 : 0, b.x, b.y, 1);
      if (b.wet) { // soaked powder: the staves run dark and drip (lit, it only fizzles)
        ctx.globalAlpha = 0.6; ctx.fillStyle = C.sea1; ctx.fillRect(b.x - 6, b.y - 14, 12, 13); ctx.globalAlpha = 0.8; ctx.fillStyle = C.sea4; ctx.fillRect(b.x - 4, b.y - 13, 1, 10); ctx.globalAlpha = 1;
        ctx.fillStyle = C.sea4; ctx.fillRect(b.x - 3 + ((b.id * 3) % 6), b.y - 1 + ((w.tick + b.id * 7) % 40 >> 3), 1, 1);
      }
    }

    const lerp = (f: Fighter) => {
      const p = prev.get(f.id) ?? f;
      return { x: Math.round(p.x + (f.x - p.x) * alpha), y: Math.round(p.y + (f.y - p.y) * alpha) };
    };
    // the dead under the living: a body on the planks never hides a man still fighting (stable: each in his own order)
    for (const f of [...w.foes].sort((a, c) => Number(a.state !== "dead") - Number(c.state !== "dead"))) {
      // a drowned man cut down goes back to the fog: thinning on alternate frames a while, then gone
      if (f.state === "dead" && w.belfry?.risen.includes(f.id) && (f.stateT > 90 || (f.stateT > 60 && f.stateT % 2))) continue;
      const at = lerp(f), [tag, t] = this.foeTag(w, f), tg = this.telegraphs.get(f.id);
      const danger = f.state === "attack" && tg && tg.unparryable && !foeAttackOf(f, f.attack)?.wind && (w.tick - tg.tick) < 14 && Math.floor((w.tick - tg.tick) / 3) % 2 === 0;
      // a vanishing shade thins out over its windup: drawn on alternate frames, then gone
      const fade = f.state === "attack" ? foeAttackOf(f, f.attack)?.teleport : undefined;
      if (fade && f.stateT > 6 && (f.stateT > 18 || f.stateT % 2)) continue;
      const bare = !f.brain.shield && this.sprites[`${f.type}-bare`];
      // an elite stands out in a gold rim; once his signature is read it burns bright and pulses: finish him to take it
      const guardUp = f.state === "attack" && foeAttackOf(f, f.attack)?.counter && f.stateT >= STANCE.up && f.stateT < (foeAttackOf(f, f.attack)!.startup + foeAttackOf(f, f.attack)!.active);
      if (f.elite && f.state !== "dead" && !guardUp) {
        const s = (bare || this.sprites[f.type])!, fr = frameAt(s, tag, t, LOOP.has(tag));
        if (f.brain.read) {
          // read: a 2 px bright gold rim and embers rising off him: finish him and it is yours
          for (const [ox, oy] of [[2, 0], [-2, 0], [0, 2], [0, -2], [1, 1], [-1, 1], [1, -1], [-1, -1]] as const) drawSprite(ctx, s, fr, at.x + ox, at.y + oy, f.facing, "goldLit");
          for (let k = 0; k < 4; k++) { const tt = ((w.tick + k * 13) % 40) / 40; ctx.fillStyle = k % 2 ? C.gold3 : C.gold2; ctx.fillRect(Math.round(at.x - 8 + ((k * 7 + f.id * 3) % 16)), Math.round(at.y - f.h - tt * 18), 1, 2); }
        } else for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) drawSprite(ctx, s, fr, at.x + ox, at.y + oy, f.facing, "gold");
      }
      // a drowned man coming up her side: drawn climbing up the hull below the planks until he is over
      if (f.state === "rise") at.y += Math.round(28 * (1 - f.stateT / Math.max(1, f.stateLen)));
      // the abbot's vault: the staff stays planted where he struck it until he is over the top
      const vd = f.state === "attack" ? foeAttackOf(f, f.attack) : undefined;
      if (vd?.leap && !f.onGround && f.vy < 0) {
        // planted in the deck and leant on up to the top of the arc (over the top the sprite carries it, caught up):
        // solid, a point for every pixel of its length, from its foot on the planks to his hands
        const x0 = f.brain.hopX, y0 = f.brain.hopY, x1 = at.x + f.facing * 4, y1 = at.y - 28, n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
        for (let k = 0; k <= n; k++) { const x = Math.round(x0 + ((x1 - x0) * k) / n), y = Math.round(y0 + ((y1 - y0) * k) / n); ctx.fillStyle = C.wood1; ctx.fillRect(x, y, 3, 1); ctx.fillStyle = C.wood2; ctx.fillRect(x + 1, y, 1, 1); }
        ctx.fillStyle = C.green1; ctx.fillRect(Math.round(x1) - 1, Math.round(y1) - 2, 3, 3); // its knob at his hands
      }
      // incense: the abbot's censer smokes at his side while he waits, and trails smoke as it swings
      if (f.type === "abbot" && f.state !== "dead" && (f.brain.passive || f.attack === "censer" && f.state === "attack")) for (let k = 0; k < 3; k++) { const tt = (w.tick + k * 17) % 50; ctx.globalAlpha = 0.6 - tt / 90; ctx.fillStyle = k % 2 ? C.steel3 : C.steel2; ctx.fillRect(Math.round(at.x - f.facing * 9 + Math.sin((w.tick + k * 20) / 8) * 3), Math.round(at.y - 16 - tt / 2), 3, 2); ctx.globalAlpha = 1; }
      // a man standing over the hero without striking steps back a shade: in a knot of bodies the hero and the blow
      // coming read first (sakurai #241)
      const crowding = f.state !== "dead" && f.state !== "attack" && Math.abs(f.x - w.player.x) < 16 && Math.abs(f.y - w.player.y) < 30;
      if (crowding) ctx.globalAlpha = 0.85;
      // a blow that cannot be parried, all through its windup: a red rim round him (a second channel beside the hot point
      // and the sound: shape, not only a colour on a few pixels; research/audit/PROBLEMS.md #4)
      const ud = f.state === "attack" ? foeAttackOf(f, f.attack) : undefined;
      if (ud && !ud.parryable && !ud.wind && f.stateT < ud.startup && (f.stateT >> 2) % 3 !== 2) { const s = (bare || this.sprites[f.type])!, fr = frameAt(s, tag, t, LOOP.has(tag)); for (const [ox, oy] of [[2, 0], [-2, 0], [0, 2], [0, -2], [1, 1], [-1, 1], [1, -1], [-1, -1]] as const) drawSprite(ctx, s, fr, at.x + ox, at.y + oy, f.facing, "ink"); for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) drawSprite(ctx, s, fr, at.x + ox, at.y + oy, f.facing, "danger"); } // (an ink ring outside the red one: it reads in grey too)
      this.drawFighter(ctx, (bare || this.sprites[f.type])!, tag, t, at.x, at.y, f, danger ? "danger" : "normal");
      ctx.globalAlpha = 1;
      // the steel stance up: a steel rim round him, and a gleam running up the blade held across his chest, over and
      // over, from the moment the guard is up (exactly the window a blow is turned in: do not strike into it)
      if (vd?.counter && f.stateT >= STANCE.up && f.stateT < vd.startup + vd.active) {
        const s = this.sprites[f.type]!, fr = frameAt(s, tag, t, false);
        for (const [ox, oy] of [[2, 0], [-2, 0], [0, -2], [1, 1], [-1, 1], [1, -1], [-1, -1]] as const) drawSprite(ctx, s, fr, at.x + ox, at.y + oy, f.facing, "flash", 0.85); // (a solid steel rim, 2 px, in place of his gold one)
        this.drawFighter(ctx, s, tag, t, at.x, at.y, f, "normal");
        const k = (w.tick % 18) / 18, gx = Math.round(at.x + f.facing * (2 + k * 9)), gy = Math.round(at.y - 22 - k * 18);
        ctx.fillStyle = C.steel3; ctx.fillRect(gx - 2, gy, 5, 2); ctx.fillStyle = C.gold3; ctx.fillRect(gx, gy - 1, 2, 1);
      }
      this.drawTelegraph(ctx, w, f, at);
    }
    const p = w.player, pa = lerp(p), [ptag, pt] = this.playerTag(w, p);
    this.lastDrawnX = pa.x; this.heroAt = { x: Math.round(pa.x + ox), y: Math.round(pa.y + oy) };
    if (w.phase === "board") { this.drawBoarding(ctx, w); this.vfx.draw(ctx, "front", -ox, -oy); ctx.setTransform(1, 0, 0, 1, 0, 0); return; }
    this.drawArrival(ctx, w, pa);
    this.drawHook(ctx, p, pa);
    // a 1 px light rim around the hero: he stays findable in a knot of bodies
    { const s = this.sprites.player!, fr = frameAt(s, ptag, pt, LOOP.has(ptag)); for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) drawSprite(ctx, s, fr, pa.x + ox, pa.y + oy, p.facing, "rim"); }
    this.drawFighter(ctx, this.sprites.player!, ptag, pt, pa.x, pa.y, p);
    // a captain's fall is the fight's end: for its first second his body is drawn over the hero who felled him
    for (const f of w.foes) if (f.state === "dead" && f.stateT < 60 && (enemyType(f.type).marks ?? 1) > 1) { const [tag, t] = this.foeTag(w, f), at = lerp(f); this.drawFighter(ctx, this.sprites[f.type]!, tag, t, at.x, at.y, f); }
    // where a lobbed kettle or grenade will land: a shadow on the deck from the moment it leaves the hand, darker as it falls
    for (const b of w.bullets) {
      if ((b.kind !== "kettle" && b.kind !== "grenade") || b.g === undefined || b.vy === 0) continue;
      let x = b.x, y = b.y, vy = b.vy ?? 0, n = 0;
      while (y < groundBelow(w.level, x, b.y) - 2 && n++ < 200) { vy += b.g; x += b.vx; y += vy; }
      const k = Math.max(0.25, Math.min(1, 1 - (w.level.floorY - b.y) / 90)), half = Math.round(THROWN.splash * (0.5 + 0.5 * k)); // grows to the scald zone
      const gy = groundBelow(w.level, x, b.y);
      ctx.globalAlpha = 0.45 + 0.45 * k; ctx.fillStyle = C.ink;
      // on the planks just below the feet line, so the boots never hide it; light ticks mark its ends
      ctx.fillRect(Math.round(x) - half, gy + 1, half * 2 + 1, 3);
      ctx.globalAlpha = 1; ctx.fillStyle = C.wood4; // warm, so they never merge with the hero's cool rim
      ctx.fillRect(Math.round(x) - half - 1, gy + 1, 1, 3); ctx.fillRect(Math.round(x) + half + 1, gy + 1, 1, 3);
    }
    // things in flight: thrown kettles and grenades tumble, musket balls are hot dots
    for (const b of w.bullets) {
      if (b.kind === "roundshot" || b.kind === "chainshot") drawSprite(ctx, this.sprites[b.kind]!, (w.tick >> 2) % 2, b.x, b.y, b.vx < 0 ? -1 : 1);
      else if (b.kind === "dirk") {
        // a thrown dirk turning over in its flight: steel and its brass hilt
        const x = Math.round(b.x), y = Math.round(b.y), turn = (w.tick >> 2) % 2;
        ctx.fillStyle = C.steel3; if (turn) ctx.fillRect(x - 3, y, 6, 1); else ctx.fillRect(x, y - 3, 1, 6);
        ctx.fillStyle = C.gold2; ctx.fillRect(x - 1, y - 1, 2, 2);
      } else if (b.kind === "bolt") {
        // a hex bolt: a green-white mote with a short trail
        const x = Math.round(b.x), y = Math.round(b.y), back = b.vx > 0 ? -1 : 1;
        ctx.fillStyle = C.green1; ctx.fillRect(x + back * 6, y, 5 * -back, 1);
        ctx.fillStyle = C.green2; ctx.fillRect(x - 2, y - 1, 4, 3);
        ctx.fillStyle = C.gold3; ctx.fillRect(x - 1, y, 2, 1);
      } else if (b.kind === "wave" && b.arc) {
        // the lightning run along the planks: a white-blue jagged crawl, flickering, a spark ahead of it
        const x = Math.round(b.x), dir = b.vx > 0 ? 1 : -1, gy = Math.round(b.y) + 4;
        ctx.globalAlpha = 0.45; ctx.fillStyle = C.sea4; ctx.fillRect(Math.min(x, x - dir * 22), gy - 1, 22, 2); ctx.globalAlpha = 1; // the planks lit under it
        for (let k = 0; k < 22; k++) { const px = x - dir * k, h = ((k * 7 + w.tick * 3) % 7); ctx.fillStyle = (w.tick + k) % 3 ? C.steel3 : C.sea5; ctx.fillRect(px, gy - 2 - h, 1, 2 + (k % 3 === 0 ? 2 : 0)); }
        ctx.fillStyle = C.steel3; ctx.fillRect(x - dir * 2, gy - 8, 3, 7); ctx.fillStyle = C.gold3; ctx.fillRect(x + dir, gy - 6, 2, 3); // its bright head
      } else if (b.kind === "wave" && b.great) {
        // the great bell's wave: the planks themselves heave as it runs, a gold crest riding it, dust shaken up behind
        const x = Math.round(b.x), dir = b.vx > 0 ? 1 : -1, gy = Math.round(b.y) + 4;
        for (let dx = -8; dx <= 8; dx++) { const h = Math.round(4 * Math.cos((dx / 8) * Math.PI / 2)); if (h < 1) continue; ctx.fillStyle = C.wood2; ctx.fillRect(x + dx, gy - h, 1, h); ctx.fillStyle = C.wood4; ctx.fillRect(x + dx, gy - h, 1, 1); }
        ctx.fillStyle = C.gold3; ctx.fillRect(x - 1, gy - 6, 3, 1); ctx.fillStyle = C.gold2; ctx.fillRect(x - 2, gy - 5, 5, 1);
        ctx.fillStyle = C.wood3; for (let k = 0; k < 3; k++) ctx.fillRect(x - dir * (11 + k * 4), gy - 2 - ((w.tick + k * 2) % 4), 1, 1);
      } else if (b.kind === "wave") {
        // a ringing wave: a bright crescent running along the planks it was struck on, with a dark wake
        const x = Math.round(b.x), dir = b.vx > 0 ? 1 : -1, k = b.life, gy = Math.round(b.y) + 4;
        ctx.fillStyle = C.sea1; ctx.fillRect(Math.min(x, x - dir * 12), gy - 3, 12, 3);
        ctx.fillStyle = C.sea4; ctx.fillRect(x - dir * 4 - 1, gy - 8, 3, 8); ctx.fillRect(x - dir * 8 - 1, gy - 5, 3, 5);
        ctx.fillStyle = C.sea5; ctx.fillRect(x - 1, gy - 12, 3, 12);
        ctx.fillStyle = k % 4 < 2 ? C.gold3 : C.steel3; ctx.fillRect(x, gy - 13, 1, 3);
      } else if (b.kind === "kettle" || b.kind === "grenade") drawSprite(ctx, this.sprites[b.kind]!, b.kind === "grenade" && b.fuse !== undefined && (b.fuse >> 2) % 2 ? 1 : 0, b.x, b.y + 3, b.vx < 0 ? -1 : 1);
      else if (b.owner !== p.id) { ctx.fillStyle = C.gold3; ctx.fillRect(Math.round(b.x) - 1, Math.round(b.y), 3, 1); }
    }
    this.drawWater(ctx, w);
    if (w.storm) this.drawStorm(ctx, w, -ox);
    this.drawBolt(ctx, -ox);
    for (const t of this.tracers) {
      ctx.fillStyle = t.life > 2 ? C.gold3 : C.gold2;
      if (!t.slope) ctx.fillRect(Math.min(t.x0, t.x1), t.y, Math.abs(t.x1 - t.x0), 1);
      else for (let k = 0; k < Math.abs(t.x1 - t.x0); k++) ctx.fillRect(t.x0 + Math.sign(t.x1 - t.x0) * k, Math.round(t.y + k * t.slope), 1, 1);
    }
    this.drawShellMarks(ctx, w);
    // «Кадило»: a smoked man has the incense round his head, pale puffs curling up off him while it lasts
    for (const f of w.foes) if (f.brain.smokeT > 0 && f.state !== "dead") {
      ctx.globalAlpha = Math.min(0.7, f.brain.smokeT / 40);
      for (let k = 0; k < 4; k++) { const t = (w.tick + k * 11) % 44, x = Math.round(f.x + Math.sin((w.tick + k * 23) / 9) * 5 + (k - 1.5) * 3), y = Math.round(f.y - f.h + 6 - t / 4); ctx.fillStyle = k % 2 ? C.steel3 : C.steel2; ctx.fillRect(x - 2, y - 1, 4, 3); ctx.fillRect(x - 1, y - 2, 2, 1); }
      ctx.globalAlpha = 1;
    }
    // «Рыбацкая сеть»: the net over a held man, a mesh of tarred cord over his body
    for (const f of w.foes) if (f.brain.netT > 0 && f.state !== "dead") {
      const x0 = Math.round(f.x - f.w / 2 - 2), y0 = Math.round(f.y - f.h - 2), x1 = x0 + f.w + 4, y1 = Math.round(f.y);
      ctx.fillStyle = C.wood0;
      for (let x = x0; x <= x1; x += 4) ctx.fillRect(x, y0, 1, y1 - y0);
      for (let y = y0; y <= y1; y += 4) ctx.fillRect(x0, y, x1 - x0 + 1, 1);
    }
    this.vfx.draw(ctx, "front", -ox, -oy);
    this.drawPops(ctx, 0, 0); // (the context is already moved by the camera here)
    for (const f of w.foes) if (!((enemyType(f.type).marks ?? 1) > 1 && !f.brain.passive)) this.drawPostureBar(ctx, f, lerp(f), POSTURE.enemyMax, f.hp / HEALTH.duelist); // (a captain drawn has his bar across the top)
    this.drawPostureBar(ctx, p, pa, POSTURE.playerMax, -1);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.hudTrophies = w.build.trophies; this.hudCharged = w.build.charged; this.hudOffer = w.build.offer ?? null; this.hudChain = w.build.chain;
    if (this.trophyFlash > 0) this.trophyFlash--;
    if (this.hud) { this.drawHud(ctx, p); this.drawCaptainBar(ctx, w); }
    if (this.deathFade > 0) {
      ctx.globalAlpha = this.deathFade * 0.55;
      ctx.fillStyle = C.sea0;
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
      const [tag, t] = this.playerTag(w, p);
      this.drawFighter(ctx, this.sprites.player!, tag, t, pa.x + ox, pa.y + oy, p); // (lit where his body lies: in screen space, as the rest)
      const k = this.deathFade < 0.5 ? w.foes.find((f) => f.id === this.killer) : undefined;
      if (k) { const ka = lerp(k), [kt, kn] = this.foeTag(w, k); this.drawFighter(ctx, this.sprites[k.type]!, kt, kn, ka.x + ox, ka.y + oy, k); } // (and the man who did it, for the first moments)
    }
    if (this.inkout > 0 && s.flash > 0) {
      // (the player's flash level: under half, the black falls short of black, a dimming rather than a cut)
      ctx.fillStyle = C.ink; ctx.globalAlpha = Math.min(1, s.flash * 2);
      ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
      for (const f of [...w.foes, p] as Fighter[]) {
        const at = lerp(f), [tag, t] = f.kind === "player" ? this.playerTag(w, f as Player) : this.foeTag(w, f as Foe);
        const spr = this.sprites[f.kind === "player" ? "player" : (f as Foe).type]!;
        drawSprite(ctx, spr, frameAt(spr, tag, t, LOOP.has(tag)), at.x + ox, at.y + oy, f.facing, "flash");
      }
    }
    if (this.whiteout > 0 && s.flash > 0) {
      ctx.globalAlpha = Math.min(1, 0.35 * s.flash * this.whiteout / 2);
      ctx.fillStyle = this.whiteColor;
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
    }
    if (this.inkIn > 0) { ctx.globalAlpha = this.inkIn / this.inkInOf; ctx.fillStyle = C.ink; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  }

  /** In-world cues on the foe: the stagger mark when its guard is broken (the windup glint is an effect). */
  private drawTelegraph(ctx: CanvasRenderingContext2D, w: World, f: Foe, at: { x: number; y: number }) {
    if (f.state === "stagger") this.drawOpen(ctx, w, at);
    const d = foeAttackOf(f, f.attack);
    // an unparryable windup keeps a hot point on the drawn-back hand until the blade goes live
    if (f.state === "attack" && d && !d.parryable && f.stateT < d.startup) {
      const tell = d.tell ?? [20, -23], x = at.x + f.facing * tell[0], y = at.y + tell[1], r = f.stateT % 8 < 4 ? 2 : 1; // at the weapon point
      if (d.wind) {
        // a wind gathering: pale streaks drawn in towards her hands, no red
        const k = f.stateT / d.startup;
        ctx.fillStyle = C.sea5; for (let i = 0; i < 3; i++) ctx.fillRect(x + f.facing * Math.round((1 - k) * (14 + i * 6)), y - 4 + i * 4, 5, 1);
        ctx.fillStyle = C.steel3; ctx.fillRect(x - 1, y - 1, 3, 3);
        return;
      }
      // where it lands: the planks under its reach burn red, filling towards him as the windup runs out (melee only)
      if (!d.ranged && !d.thrown && !d.cannon && !d.bolt && d.reach[1] > d.reach[0]) {
        const a = at.x + f.facing * d.reach[0], b = at.x + f.facing * d.reach[1], lo = Math.round(Math.min(a, b)), hi = Math.round(Math.max(a, b)), k = Math.min(1, f.stateT / d.startup);
        ctx.fillStyle = C.red0; ctx.fillRect(lo, at.y, hi - lo, 3);
        const n = Math.round((hi - lo) * k); ctx.fillStyle = (f.stateT >> 2) % 2 ? C.danger : C.ink; // (flickering bright and dark against the planks' middle value: seen without colour) ctx.fillRect(f.facing > 0 ? hi - n : lo, at.y, n, 3);
      }
      ctx.fillStyle = C.red1;
      ctx.fillRect(x - r - 1, y, r * 2 + 3, 1);
      ctx.fillRect(x, y - r - 1, 1, r * 2 + 3);
      ctx.fillStyle = C.danger;
      ctx.fillRect(x - 1, y - 1, 3, 3);
      ctx.fillStyle = C.gold3;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  /** The ways aboard: an icon over each (a grapnel for a yard, a plank over the bow, a ragged hole for a breach), the
   * chosen one bobbing in gold with the hero's ghost standing where he will land; the others dim. */
  private drawBoarding(ctx: CanvasRenderingContext2D, w: World) {
    const b = w.board!;
    b.options.forEach((e, i) => {
      const on = i === b.index, bob = on ? Math.round(Math.sin(w.tick / 8) * 2) : 0;
      if (on) {
        const s = this.sprites.player!, fr = frameAt(s, "idle", w.tick, true);
        // his ghost where he will land: a dark outline round a pale body, readable on sky, sea and planks alike
        for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) drawSprite(ctx, s, fr, e.x + ox, e.y + oy, 1, "ink", 0.8);
        drawSprite(ctx, s, fr, e.x, e.y, 1, "normal", 0.55 + 0.3 * Math.abs(Math.sin(w.tick / 12))); // (in his own colours, breathing: him, about to land, not a statue: newcomer-playtest-3)
      }
      ctx.globalAlpha = on ? 1 : 0.45;
      const icon = ENTRY_ICONS[e.kind], x0 = Math.round(e.x - 4), y0 = Math.round(e.y - 58 + bob);
      icon.forEach((row, y) => { for (let x = 0; x < row.length; x++) { const c = row[x]; if (c === ".") continue; ctx.fillStyle = c === "#" ? C.ink : c === "o" ? (on ? C.gold3 : C.gold1) : c === "w" ? (on ? C.wood3 : C.wood1) : C.sea1; ctx.fillRect(x0 + x, y0 + y, 1, 1); } });
      if (on) { ctx.fillStyle = C.gold2; for (const [dx, dy] of [[-8, -2], [6, -2], [-8, 10], [6, 10]] as const) { ctx.fillRect(x0 + 4 + dx, y0 + dy, 3, 1); ctx.fillRect(x0 + 4 + dx + (dx < 0 ? 0 : 2), y0 + dy + (dy < 0 ? 0 : -2), 1, 3); } }
      ctx.globalAlpha = 1;
    });
  }

  /** The Skerries flagship's great bell: a bronze bell on its headstock under the main yard, the rope down to the
   * ringers; drawn back before a stroke and ringing out after it; after the rope runs free, falling, then lying on
   * its side on the planks. A toll's rings spread from it. */
  private drawBelfry(ctx: CanvasRenderingContext2D, w: World): void {
    const b = w.belfry!, t = w.tick;
    const fallen = b.fallAt >= 0 ? Math.min(1, (t - b.fallAt) / BELFRY.fall) : 0;
    let ang = 0;
    if (b.swingAt >= 0) { const k = (t - b.swingAt) / BELFRY.tell; ang = k < 0.85 ? -0.55 * Math.sin((k / 0.85) * Math.PI / 2) : -0.55 + ((k - 0.85) / 0.15) * 0.75; }
    else if (t - b.lastToll < 90 && b.fallAt < 0) ang = 0.35 * Math.exp(-(t - b.lastToll) / 24) * Math.cos((t - b.lastToll) / 5);
    const top = b.y - 24, cy = fallen > 0 ? top + (b.deck - 12 - top) * fallen * fallen : top;
    if (fallen < 1) {
      // the headstock under the yard and the wheel the rope runs on
      ctx.fillStyle = C.wood0; ctx.fillRect(b.x - 14, top - 6, 29, 4); ctx.fillStyle = C.wood2; ctx.fillRect(b.x - 14, top - 6, 29, 1);
      ctx.fillStyle = C.wood1; ctx.fillRect(b.x + 9, top - 10, 7, 7); ctx.fillStyle = C.wood3; ctx.fillRect(b.x + 11, top - 8, 3, 3);
    }
    if (b.fallAt < 0) {
      // the rope off the wheel's rim, down between the two ringers' hands to its cleat on the planks
      // (in a ringer's fists while he hauls on it: up with the swing and down)
      const hand = b.swingAt >= 0 ? hauler(w) : undefined, up = ((t - b.swingAt) % 24) < 12;
      const rx = b.x + 12 + Math.round(Math.sin(ang) * 10), ry = top - 4;
      const cx = hand ? Math.round(hand.x + hand.facing * 5) : b.posts[0] !== b.posts[1] ? Math.round((b.posts[0]! + b.posts[1]!) / 2) : b.posts[0]! + 12, cyd = hand ? Math.round(hand.y - (up ? 46 : 26)) : b.deck - 1;
      ctx.fillStyle = C.wood4;
      for (let y = ry; y <= cyd; y++) ctx.fillRect(Math.round(rx + ((y - ry) / (cyd - ry)) * (cx - rx)), y, 1, 1);
      if (!hand) { ctx.fillStyle = C.wood0; ctx.fillRect(cx - 2, cyd - 1, 5, 2); } // the cleat
    }
    // the bell, pivoting at its crown (on its side once down): each screen pixel looks up the bell's own, so a turned
    // bell has no holes in it; struck, it flashes white for two frames
    const a = fallen >= 1 ? 1.35 : ang + fallen * 1.35, sin = Math.sin(a), cos = Math.cos(a), flash = t - b.lastToll < 2;
    const half = (r: number) => (r < 3 ? 4 : r < 16 ? 6 + Math.floor((r - 3) / 4) : 9 + (r - 16));
    for (let sy = -26; sy <= 26; sy++) for (let sx = -26; sx <= 26; sx++) {
      const u = sx * cos + sy * sin, v = -sx * sin + sy * cos, r = Math.round(v);
      if (r < 0 || r > 22 || Math.abs(u) > half(r) + 0.5) continue;
      ctx.fillStyle = flash ? C.steel3 : r >= 21 ? C.gold0 : u < -half(r) * 0.4 ? C.gold2 : u > half(r) * 0.5 ? C.gold0 : C.gold1;
      ctx.fillRect(Math.round(b.x + sx), Math.round(cy + sy), 1, 1);
    }
    // a toll's rings, from the bell's mouth: thick and bright gold, then pale, then gone
    for (const g of this.rings) {
      const rad = 10 + g.t * 2.4; ctx.globalAlpha = Math.max(0, 1 - g.t / 22); ctx.fillStyle = g.t < 4 ? C.gold3 : g.t < 10 ? C.gold2 : C.sea5;
      for (let k = 0; k < 48; k++) { const th = (k / 48) * Math.PI * 2; ctx.fillRect(Math.round(g.x + Math.cos(th) * rad) - 1, Math.round(g.y + Math.sin(th) * rad * 0.6) - 1, 2, 2); }
      ctx.globalAlpha = 1;
    }
  }

  /** A storm: the light gone grey, rain driven across, a pale flicker crawling on a masthead before the strike, and
   * the bolt itself, jagged from the cloud to the mast. */
  private drawStorm(ctx: CanvasRenderingContext2D, w: World, x0: number) {
    ctx.globalAlpha = 0.2; ctx.fillStyle = C.sea0; ctx.fillRect(x0, 0, W, w.level.h); ctx.globalAlpha = 1;
    ctx.fillStyle = C.sea5;
    for (let k = 0; k < 90; k++) {
      const x = x0 + ((k * 53 + w.tick * 5) % (W + 40)) - 20, y = (k * 37 + w.tick * 9) % (w.level.h + 20) - 10;
      ctx.globalAlpha = 0.35 + (k % 3) * 0.15;
      for (let i = 0; i < 5; i++) ctx.fillRect(Math.round(x - i), Math.round(y + i * 2), 1, 1);
    }
    ctx.globalAlpha = 1;
    if (this.flickerT > 0) {
      this.flickerT--;
      const yd = w.yards.find((y) => y.mastX === this.flickerX), top = yd ? yd.mastTop : 40;
      if ((this.flickerT >> 1) % 3 === 0) { ctx.fillStyle = C.steel3; ctx.fillRect(this.flickerX - 1, top - 4, 3, 3); ctx.fillStyle = C.sea5; ctx.fillRect(this.flickerX + ((w.tick * 7) % 5) - 2, top - 7, 1, 2); }
    }
  }

  /** A lightning bolt, jagged from the cloud down to where it struck (a masthead in a storm, a raised iron blade, the
   * man the hero's «Громоотвод» called it down on): in a storm or out of one. */
  private drawBolt(ctx: CanvasRenderingContext2D, x0: number): void {
    if (this.boltT <= 0) return;
    this.boltT--;
    ctx.fillStyle = C.steel3;
    let x = this.boltX + 14, y = Math.min(0, -x0 * 0);
    while (y < this.boltY) { const ny = Math.min(this.boltY, y + 9), nx = this.boltX + ((y * 13 + this.boltX) % 15) - 7; for (let k = 0; k <= 9; k++) ctx.fillRect(Math.round(x + ((nx - x) * k) / 9), Math.round(y + ((ny - y) * k) / 9), 2, 1); x = nx; y = ny; }
  }

  /** Just aboard by a yard: the line he swung in on, for a moment. */
  private drawArrival(ctx: CanvasRenderingContext2D, w: World, at: { x: number; y: number }) {
    const a = w.arrival;
    if (!a || a.kind !== "yard" || w.tick - a.tick > BOARD.ropeFrames) return;
    ctx.strokeStyle = C.wood4; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(a.x - 46.5, a.y - 150.5); ctx.lineTo(at.x - 3.5, at.y - 36.5); ctx.stroke();
  }

  /** The ship's bell on the hero's own yard: a bronze bell on its bracket, swinging while it rings. */
  private drawShipBell(ctx: CanvasRenderingContext2D, w: World): void {
    const b = w.hub?.bell;
    if (!b) return;
    // the old chest in the hold (an heirloom chest, burst open once struck), and the log on its lectern at the stern
    const c = w.hub!.chest, k = w.hub!.book;
    drawSprite(ctx, this.sprites.chest!, c.open ? 1 : 0, c.x + (c.shake > 4 && !c.shut ? (c.shake % 2 ? 1 : -1) : 0), c.y - (c.shut && c.shake > 4 ? 1 : 0), 1);
    // a voyage kept: the chest barred with an iron band and padlock (struck, its lid lifts a pixel and drops), and his
    // little chart boat hung on the bell's bracket (the bell carries on that voyage)
    if (c.shut) {
      ctx.fillStyle = C.ink; ctx.fillRect(c.x - 8, c.y - 8, 17, 3); ctx.fillStyle = C.steel1; ctx.fillRect(c.x - 8, c.y - 7, 17, 1);
      ctx.fillStyle = C.ink; ctx.fillRect(c.x - 2, c.y - 9, 5, 6); ctx.fillStyle = C.steel2; ctx.fillRect(c.x - 1, c.y - 8, 3, 4); ctx.fillStyle = C.ink; ctx.fillRect(c.x, c.y - 7, 1, 2);
      // (his chart boat, as the chart draws it, hung on a line from the yard beside the bell, sky round it)
      const bx = b.x - 16, by = b.y + 16; // (on the mast's open side: the horizon's ships lie to its right)
      ctx.fillStyle = C.wood1; ctx.fillRect(bx, b.y + 1, 1, by - b.y - 8);
      ctx.fillStyle = C.ink; ctx.fillRect(bx - 5, by, 11, 3); ctx.fillRect(bx, by - 7, 1, 7);
      ctx.fillStyle = C.wood3; ctx.fillRect(bx - 4, by, 9, 2); ctx.fillStyle = C.red2; ctx.fillRect(bx + 1, by - 7, 4, 3);
    }
    ctx.fillStyle = C.wood0; ctx.fillRect(k.x - 1, k.y - 16, 3, 16); ctx.fillRect(k.x - 5, k.y - 2, 11, 2); // its post and foot
    ctx.fillStyle = C.wood1; ctx.fillRect(k.x - 7, k.y - 20, 15, 4); // the desk
    ctx.fillStyle = C.red0; ctx.fillRect(k.x - 6, k.y - 23, 13, 3); ctx.fillStyle = C.gold3; ctx.fillRect(k.x - 5, k.y - 23, 11, 2); // the log, open
    ctx.fillStyle = C.wood3; ctx.fillRect(k.x, k.y - 23, 1, 2);
    const swing = b.ring > 0 ? Math.round(Math.sin(b.ring * 0.45) * Math.min(3, b.ring / 8)) : 0;
    ctx.fillStyle = C.wood1; ctx.fillRect(b.x - 1, b.y, 3, 6); ctx.fillRect(b.x - 4, b.y + 5, 9, 2); // the bracket under the yard
    const x = b.x + swing, y = b.y + 7;
    ctx.fillStyle = C.ink; ctx.fillRect(x - 5, y, 11, 10);
    ctx.fillStyle = C.gold1; ctx.fillRect(x - 4, y + 1, 9, 8);
    ctx.fillStyle = C.gold2; ctx.fillRect(x - 3, y + 1, 4, 6);
    ctx.fillStyle = C.gold0; ctx.fillRect(x - 5, y + 8, 11, 2);
    ctx.fillStyle = C.ink; ctx.fillRect(x - swing, y + 10, 2, 2); // the clapper
  }

  /** The flagship's battery: her mortar and its powder on the quarterdeck; each shell in the air on its arc, and on the
   * planks where it will burst a shadow that tightens and darkens as it comes down (the read: step off it). */
  private drawBattery(ctx: CanvasRenderingContext2D, w: World): void {
    const b = w.boss;
    if (!b) return;
    drawSprite(ctx, this.sprites.mortar!, 0, b.mortar.x, b.mortar.y, 1);
    if (b.phase === 1) drawSprite(ctx, this.sprites.barrel!, b.blowAt >= 0 && (w.tick >> 1) % 2 ? 1 : 0, b.powder.x, b.powder.y, 1); // the powder; lit, it flickers
    // a mortarman's linstock touched to the touch-hole as she fires: a pole from his hand, its match glowing
    if (this.served > 0) {
      this.served--;
      const man = b.crew.map((id) => w.foes.find((f) => f.id === id)).find((f) => f && f.state !== "dead");
      if (man) { ctx.fillStyle = C.wood1; const hx = man.x + Math.sign(b.mortar.x - man.x) * 4, hy = man.y - 26, tx = b.mortar.x - 2, ty = b.mortar.y - 12; for (let k = 0; k <= 12; k++) ctx.fillRect(Math.round(hx + ((tx - hx) * k) / 12), Math.round(hy + ((ty - hy) * k) / 12), 1, 1); ctx.fillStyle = this.served % 4 < 2 ? C.gold3 : C.danger; ctx.fillRect(tx - 1, ty - 1, 3, 3); }
    }
    // the powder room gone up: a column of smoke climbing off her stern for some seconds, the sign she is holed
    if (this.smokeAt && b.phase > 1) {
      const sm = this.smokeAt; sm.t++;
      if (sm.t > 360) this.smokeAt = null;
      else for (let k = 0; k < 9; k++) { const tt = (sm.t + k * 13) % 70, a = Math.max(0, 0.55 - tt / 140 - sm.t / 900); ctx.globalAlpha = a; ctx.fillStyle = k % 3 ? C.steel1 : C.steel0; const r = 3 + tt / 10; ctx.fillRect(Math.round(sm.x - r + Math.sin((tt + k * 9) / 11) * 4), Math.round(sm.y - 10 - tt * 1.2), Math.round(r * 2), Math.round(r * 1.4)); }
      ctx.globalAlpha = 1;
    }
    for (const s of b.shells) {
      const u = s.t / s.flight, sx = b.mortar.x + (s.tx - b.mortar.x) * u, peak = Math.min(b.mortar.y, s.ty) - 150;
      const sy = (1 - u) * (1 - u) * (b.mortar.y - 14) + 2 * (1 - u) * u * peak + u * u * (s.ty - 6);
      drawSprite(ctx, this.sprites.roundshot!, (w.tick >> 2) % 2, Math.round(sx), Math.round(sy), 1);
    }
  }

  /** Where each shell will burst, drawn over the fighters so a man standing on it cannot hide it: a shadow on the planks
   * wide and faint at the launch, tight and dark just before it lands, with flashing danger corners. */
  private drawShellMarks(ctx: CanvasRenderingContext2D, w: World): void {
    for (const s of w.boss?.shells ?? []) {
      const u = s.t / s.flight, r = Math.round(5 + 16 * (1 - u)), tx = Math.round(s.tx), ty = Math.round(s.ty);
      const lit = (w.tick >> 2) % 2 ? C.danger : C.red2;
      ctx.globalAlpha = 0.45 + 0.45 * u; ctx.fillStyle = C.ink; ctx.fillRect(tx - r, ty - 2, r * 2 + 1, 2); // its shadow
      ctx.globalAlpha = 1; ctx.fillStyle = lit;
      for (let x = tx - r; x <= tx + r; x += 3) ctx.fillRect(x, ty - 1, 2, 1); // a dashed line along the planks
      for (const sx of [tx - r - 1, tx + r]) ctx.fillRect(sx, ty - 6, 2, 6); // the bracket posts at its edges
      if (u > 0.6) { ctx.fillRect(tx - 1, ty - 4, 3, 3); } // and its heart, once it is close
    }
  }

  /** A musket laid at another deck: the barrel's sprite stays level, so a dotted line from the muzzle shows the real
   * line of the shot while he holds his aim, firming up as the shot nears. */
  private drawAims(ctx: CanvasRenderingContext2D, w: World) {
    for (const f of w.foes) {
      const d = f.state === "attack" ? foeAttackOf(f, f.attack) : undefined;
      if (!d?.ranged || f.stateT >= d.startup || Math.abs(f.brain.aimSlope) < 0.05) continue;
      const mx = f.x + f.facing * d.ranged.muzzle[0], my = f.y + d.ranged.muzzle[1], k = f.stateT / d.startup;
      ctx.globalAlpha = 0.25 + 0.6 * k; ctx.fillStyle = C.gold2;
      for (let i = 4; i < 150; i += k > 0.75 ? 2 : 4) ctx.fillRect(Math.round(mx + f.facing * i), Math.round(my + i * f.brain.aimSlope), 1, 1);
      ctx.globalAlpha = 1;
    }
  }

  private drawRollingBarrel(ctx: CanvasRenderingContext2D, b: { x: number; y: number; roll: number; fuse: number }, tick: number) {
    const cx = Math.round(b.x), cy = Math.round(b.y) - 7, r = 7, a = b.roll / r;
    for (let yy = -r; yy <= r; yy++) for (let xx = -r; xx <= r; xx++) {
      const d = xx * xx + yy * yy;
      if (d > r * r) continue;
      ctx.fillStyle = d > (r - 1) * (r - 1) ? C.ink : C.wood2;
      ctx.fillRect(cx + xx, cy + yy, 1, 1);
    }
    // staves: two diameters turning; a hoop ring; a red powder mark that comes round
    ctx.fillStyle = C.wood1;
    for (const k of [0, Math.PI / 2]) for (let t = -r + 2; t <= r - 2; t++) ctx.fillRect(cx + Math.round(Math.cos(a + k) * t), cy + Math.round(Math.sin(a + k) * t), 1, 1);
    ctx.fillStyle = C.red2; ctx.fillRect(cx + Math.round(Math.cos(a) * 4), cy + Math.round(Math.sin(a) * 4), 2, 2);
    if (b.fuse > 0 && (tick >> 1) % 2) { ctx.fillStyle = C.gold3; ctx.fillRect(cx - 1, cy - r - 2, 2, 2); }
  }

  /** Flooded compartments: a sheet of sea over whoever is in it, a lit, rippling surface, the sea pouring in at the
   * breach while it rises, and bubbles from anyone holding his breath under it. */
  private drawWater(ctx: CanvasRenderingContext2D, w: World) {
    for (const fl of w.floods) {
      if (fl.level >= fl.floor - 0.5 && w.heel.angle === 0) continue;
      // the water stands level in the world, so on a heeling deck it pools at the low end
      const at = (x: number) => Math.round(waterAt(w, fl, x));
      for (let x = fl.x0; x < fl.x1; x++) {
        const sy = at(x), h = fl.floor - sy;
        if (h <= 0) continue;
        ctx.globalAlpha = 0.42; ctx.fillStyle = C.sea3; ctx.fillRect(x, sy, 1, h); // (a body of water that reads as water against a dark hold, not a line over nothing)
        ctx.globalAlpha = 0.35; ctx.fillStyle = C.sea3; ctx.fillRect(x, sy + 1, 1, Math.min(6, h));
        ctx.globalAlpha = 1; ctx.fillStyle = C.sea5; ctx.fillRect(x, sy + ((x + (w.tick >> 3)) % 13 < 5 ? 0 : 1), 1, 1); // the surface, never still
        if ((x - fl.x0 - ((w.tick >> 2) % 9)) % 9 === 0 && h > 4) { ctx.fillStyle = C.sea4; ctx.fillRect(x, sy + 3 + (x % 3), 3, 1); }
      }
      if (fl.rate > 0 && fl.level > fl.top) {
        // the sea coming in through the stove-in planks low on the hull: a fan of spray over a churned patch
        const bx = fl.breachX, by = fl.floor - 8, side = bx - fl.x0 < fl.x1 - bx ? 1 : -1;
        ctx.fillStyle = C.ink; ctx.fillRect(bx - 3, by - 3, 7, 6);
        for (let k = 0; k < 10; k++) {
          const t = ((w.tick * 3 + k * 17) % 30) / 30, sx = bx + side * (2 + t * 26 + (k % 3) * 2), sy = by - 2 + t * t * 10 - (k % 4);
          if (sy < at(sx)) continue;
          ctx.fillStyle = k % 3 ? C.sea5 : C.sea4; ctx.fillRect(Math.round(sx), Math.round(sy), 2, 1);
        }
      }
      for (const f of [w.player, ...w.foes]) {
        const fy = at(f.x);
        if (f.state === "dead" || f.x < fl.x0 || f.x > fl.x1 || f.y - f.h <= fy + 2) continue;
        // the less air he has, the more he lets go
        const n = f.breath < FLOOD.breath * 0.3 ? 3 : 1;
        for (let k = 0; k < n; k++) { const t = ((w.tick + k * 11 + f.id * 7) % 24) / 24, by = f.y - f.h + 4 - t * Math.min(20, f.y - f.h - fy); if (by > fy) { ctx.fillStyle = C.sea5; ctx.fillRect(Math.round(f.x + f.facing * 3 + Math.sin(t * 6 + k) * 2), Math.round(by), 1, 1); } }
      }
    }
  }

  /** Yards that can come down: the halyard to its pin, the spar and its furled sail, the hook rings on it. A parted
   * halyard leaves the spar sagging on its lifts while its shadow darkens on the deck below; then it drops and lies there. */
  private drawYards(ctx: CanvasRenderingContext2D, w: World) {
    const sail = SAIL(w.level);
    for (const yd of w.yards) {
      const cx = (yd.x0 + yd.x1) / 2, floor = groundBelow(w.level, cx, yd.state === "down" ? yd.y - 1 : yd.y0 + 6);
      // the halyard is bright, tarred rope against the dark shrouds: the line you can cut reads first
      ctx.strokeStyle = C.wood4; ctx.lineWidth = 1;
      const bx = yd.mastX, by = yd.mastTop + 6;
      const rig = w.level.rigging ?? "rope";
      if (yd.state === "up" && rig !== "rope") {
        // chain: grey links; iron: a dark rod and a band on the mast (the blade will ring off either)
        ctx.strokeStyle = rig === "iron" ? C.steel0 : C.steel1;
        ctx.beginPath(); ctx.moveTo(bx + 0.5, by + 0.5); ctx.lineTo(yd.pinX + 0.5, yd.pinY + 0.5); ctx.stroke();
        ctx.fillStyle = rig === "iron" ? C.steel1 : C.steel3; for (let k = 1; k < 16; k += rig === "iron" ? 4 : 2) ctx.fillRect(Math.round(bx + (yd.pinX - bx) * k / 16), Math.round(by + (yd.pinY - by) * k / 16), 1, 1);
        if (rig === "iron") { ctx.fillStyle = C.steel0; ctx.fillRect(bx - 2, by + 4, 5, 3); }
      } else if (yd.state === "up") {
        ctx.beginPath(); ctx.moveTo(bx + 0.5, by + 0.5); ctx.lineTo(yd.pinX + 0.5, yd.pinY + 0.5); ctx.stroke();
        ctx.fillStyle = C.wood1; for (let k = 1; k < 12; k++) ctx.fillRect(Math.round(bx + (yd.pinX - bx) * k / 12), Math.round(by + (yd.pinY - by) * k / 12), 1, 1); // the lay of the rope
      }
      else {
        // the parted ends: one swings from the masthead block, the other hangs off the pin
        const k = Math.min(1, (yd.state === "cut" ? yd.t : YARD.warn) / 10), dx = (yd.pinX - bx) * 0.18;
        ctx.beginPath(); ctx.moveTo(bx + 0.5, by + 0.5); ctx.lineTo(bx + dx * (1 - k) + 0.5, by + 26 + 10 * k + 0.5); ctx.stroke();
        ctx.fillStyle = C.wood4; ctx.fillRect(yd.pinX, yd.pinY, 1, 6);
      }
      // the belaying pin in its rail and the block at the masthead
      ctx.fillStyle = C.wood3; ctx.fillRect(yd.pinX - 3, yd.pinY + 1, 7, 2); ctx.fillStyle = C.wood4; ctx.fillRect(yd.pinX, yd.pinY - 2, 1, 4);
      ctx.fillStyle = C.wood1; ctx.fillRect(bx - 2, by - 2, 4, 4);
      // a cutter reaching for this halyard: pale pulse along the span on the deck and a hot point on the pin
      const reaching = yd.state === "up" && w.foes.some((f) => f.state === "attack" && f.brain.slingId === yd.id && foeAttackOf(f, f.attack)?.cutsRope);
      if (reaching && (w.tick >> 2) % 2) { ctx.globalAlpha = 0.3; ctx.fillStyle = C.ink; ctx.fillRect(yd.x0, floor + 1, yd.x1 - yd.x0, 2); ctx.globalAlpha = 1; ctx.fillStyle = C.danger; ctx.fillRect(yd.pinX - 1, yd.pinY - 3, 3, 3); }
      if (yd.state === "cut" || yd.state === "falling") {
        const k = yd.state === "cut" ? yd.t / YARD.warn : 1;
        ctx.fillStyle = C.ink; ctx.globalAlpha = 0.3 + 0.5 * k;
        ctx.fillRect(yd.x0 - 4, floor + 1, yd.x1 - yd.x0 + 8, 2); ctx.fillRect(yd.x0 - 1, floor, yd.x1 - yd.x0 + 2, 1);
        ctx.globalAlpha = 1;
      }
      // the spar: level while rigged, its ends dipping and shivering on the lifts once cut
      const y = Math.round(yd.y), sag = yd.state === "cut" ? Math.round(1 + 2 * (yd.t / YARD.warn)) : 0, jit = yd.state === "cut" && yd.t % 4 < 2 ? 1 : 0;
      if (yd.state === "down") {
        // lying across the deck, the sail heaped against it, splintered at the ends
        ctx.fillStyle = sail[0]; for (let x = yd.x0 + 4; x < yd.x1 - 4; x += 3) ctx.fillRect(x, y - 3 - ((x * 7) % 3), 3, 3 + ((x * 7) % 3));
        ctx.fillStyle = C.wood1; ctx.fillRect(yd.x0 - 4, y - 4, yd.x1 - yd.x0 + 8, 3);
        ctx.fillStyle = C.wood3; ctx.fillRect(yd.x0 - 4, y - 4, yd.x1 - yd.x0 + 8, 1);
        ctx.fillStyle = C.wood0; ctx.fillRect(yd.x0 - 6, y - 3, 2, 1); ctx.fillRect(yd.x1 + 4, y - 4, 2, 1);
        continue;
      }
      for (let x = yd.x0 - 4; x < yd.x1 + 4; x++) {
        const t = (x - yd.x0) / Math.max(1, yd.x1 - yd.x0), dip = Math.round(sag * Math.abs(t - 0.5) * 2) + (x < cx ? jit : 0);
        // the furled sail: a rolled bundle under the yard, in shadow at its top, gathered into folds of 2-3 px, tied
        // with gaskets, its underside dark (material, not a strip: second stage, fact 3)
        const fold = yd.state === "falling" ? 2 : 4 + Math.round(Math.sin((x - yd.x0) / 9) * 1.5), u = (x - yd.x0 + 40) % 7, gasket = (x - yd.x0 + 40) % 13 === 0;
        ctx.fillStyle = sail[0]; ctx.fillRect(x, y + 5 + dip, 1, fold);
        ctx.fillStyle = sail[1]; ctx.fillRect(x, y + 5 + dip, 1, 1); if (u < 2) ctx.fillRect(x, y + 6 + dip, 1, fold - 2);
        if (u === 2) { ctx.fillStyle = C.steel3; ctx.fillRect(x, y + 6 + dip, 1, 1); }
        if (gasket) { ctx.fillStyle = C.wood1; ctx.fillRect(x, y + 5 + dip, 1, fold); }
        ctx.fillStyle = C.steel1; ctx.fillRect(x, y + 5 + dip + fold, 1, 1);
        ctx.fillStyle = C.wood1; ctx.fillRect(x, y + dip, 1, 4);
        ctx.fillStyle = C.wood3; ctx.fillRect(x, y + dip, 1, 1);
        ctx.fillStyle = C.wood0; ctx.fillRect(x, y + dip + 4, 1, 1);
      }
      if (yd.state !== "up") continue;
      for (const a of w.level.anchors) if (a.x >= yd.x0 - 6 && a.x <= yd.x1 + 6 && Math.abs(a.y - yd.y) < 8) {
        ctx.fillStyle = C.gold1; ctx.fillRect(a.x - 2, a.y - 3, 5, 1); ctx.fillRect(a.x - 2, a.y - 2, 1, 3); ctx.fillRect(a.x + 2, a.y - 2, 1, 3);
        ctx.fillStyle = C.gold2; ctx.fillRect(a.x - 1, a.y - 3, 2, 1);
      }
    }
  }

  /** Slings from the yard with their crates; a cut sling throws a growing shadow on the deck before the drop. */
  private drawCargo(ctx: CanvasRenderingContext2D, w: World) {
    const yard = (w.cargo[0]?.yardY ?? w.level.floorY - 90) + 5;
    for (const c of w.cargo) {
      if (c.state === "gone") continue;
      const deck = groundBelow(w.level, c.x, c.y); // where it will land: the planks under it
      // a cutter reaching for this sling: a pale pulsing shadow on the planks from his first windup frame
      const reaching = c.state === "hanging" && w.foes.some((f) => f.state === "attack" && f.brain.slingId === c.id && foeAttackOf(f, f.attack)?.cutsRope);
      if (reaching && (w.tick >> 2) % 2) { ctx.globalAlpha = 0.3; ctx.fillStyle = C.ink; ctx.fillRect(c.x - 8, deck + 1, 17, 2); ctx.globalAlpha = 1; ctx.fillStyle = C.danger; ctx.fillRect(c.x - 1, yard - 1, 3, 3); }
      if (c.state === "hanging") {
        ctx.fillStyle = C.wood0;
        ctx.fillRect(c.x - 5, yard, 1, c.y - CARGO.h - yard);
        ctx.fillRect(c.x + 5, yard, 1, c.y - CARGO.h - yard);
      }
      if (c.state !== "hanging") {
        const k = c.state === "cut" ? c.t / CARGO.warn : 1, half = Math.round(4 + 8 * k);
        // the shadow sits on the planks and darkens as the drop nears: a telegraph in the world
        ctx.fillStyle = C.ink;
        ctx.globalAlpha = 0.3 + 0.5 * k;
        ctx.fillRect(c.x - half, deck + 1, half * 2 + 1, 2);
        ctx.fillRect(c.x - half + 2, deck, half * 2 - 3, 1);
        ctx.fillRect(c.x - half + 3, deck + 3, half * 2 - 5, 1);
        ctx.globalAlpha = 1;
      }
      drawSprite(ctx, this.sprites.crate!, 0, c.x, c.y, 1);
    }
  }

  /** A broken guard shows a pulsing gold mark on the chest: strike now. */
  private drawOpen(ctx: CanvasRenderingContext2D, w: World, at: { x: number; y: number }) {
    const r = 2 + (Math.floor(w.tick / 6) % 2), x = at.x, y = at.y - 26;
    ctx.fillStyle = C.ink;
    for (let i = -r - 1; i <= r + 1; i++) ctx.fillRect(x - (r + 1 - Math.abs(i)), y + i, (r + 1 - Math.abs(i)) * 2 + 1, 1);
    ctx.fillStyle = C.gold2;
    for (let i = -r; i <= r; i++) ctx.fillRect(x - (r - Math.abs(i)), y + i, (r - Math.abs(i)) * 2 + 1, 1);
    ctx.fillStyle = C.gold3;
    ctx.fillRect(x, y - 1, 1, 2);
  }

  private drawHook(ctx: CanvasRenderingContext2D, p: Player, at: { x: number; y: number }) {
    const h = p.hook;
    if (!h) return;
    const hx = at.x + p.facing * 6, hy = at.y - 30;
    ctx.strokeStyle = C.wood0;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(hx + 0.5, hy + 0.5);
    ctx.lineTo(Math.round(h.x) + 0.5, Math.round(h.y) + 0.5);
    ctx.stroke();
    ctx.fillStyle = C.steel2;
    ctx.fillRect(Math.round(h.x) - 1, Math.round(h.y) - 1, 3, 3);
    ctx.fillStyle = C.steel3;
    ctx.fillRect(Math.round(h.x), Math.round(h.y) - 1, 1, 1);
  }

  /** Posture grows from the centre over the head; for foes a thin health line sits under it. */
  /** A captain in the fight (one with deathblow marks, drawn): a long bar across the top, his health and his balance,
   * and a gold pip for each deathblow he still has to take. No name, no text. */
  private drawCaptainBar(ctx: CanvasRenderingContext2D, w: World): void {
    const f = w.foes.find((o) => (enemyType(o.type).marks ?? 1) > 1 && !o.brain.passive && o.state !== "dead");
    if (!f) return;
    // the health shown climbs back up over a second after a mark (the bar refilling is the news), falls at once
    this.captainHp = f.hp < this.captainHp ? f.hp : Math.min(f.hp, this.captainHp + T_REFILL);
    const T = enemyType(f.type), x0 = W / 2 - 70, y = 12, k = Math.max(0, this.captainHp) / T.hp, q = Math.min(1, f.posture / POSTURE.enemyMax);
    ctx.fillStyle = C.ink; ctx.fillRect(x0 - 1, y - 1, 142, 7);
    ctx.fillStyle = C.red0; ctx.fillRect(x0, y, 140, 3); ctx.fillStyle = C.red2; ctx.fillRect(x0, y, Math.round(140 * k), 3);
    ctx.fillStyle = C.steel0; ctx.fillRect(x0, y + 4, 140, 1); ctx.fillStyle = q > 0.75 ? C.gold3 : C.gold2; ctx.fillRect(x0 + 70 - Math.round(70 * q), y + 4, Math.round(140 * q), 1);
    for (let i = 0; i < (T.marks ?? 1); i++) {
      const px = x0 + 146 + i * 8, on = i < f.brain.marks;
      ctx.fillStyle = C.ink; ctx.fillRect(px - 1, y - 1, 7, 7);
      ctx.fillStyle = on ? C.gold2 : C.steel0; ctx.fillRect(px + 2, y, 1, 5); ctx.fillRect(px, y + 2, 5, 1); ctx.fillRect(px + 1, y + 1, 3, 3);
      if (on) { ctx.fillStyle = C.gold3; ctx.fillRect(px + 2, y + 1, 1, 1); }
    }
  }

  private drawPostureBar(ctx: CanvasRenderingContext2D, f: Fighter, at: { x: number; y: number }, max: number, hp: number) {
    if (f.state === "dead" || (f.posture < 1 && hp < 0)) return;
    if (hp >= 0 && f.posture < 1 && hp >= 1) return;
    // foes carry posture over the head, the hero under the feet: two bars never merge at duelling distance
    // (second stage: 3 px posture and 2 px health in an ink frame, read against sky, sails and planks alike; the 1 px
    // lines before were under what is seen at a glance, research/audit/PROBLEMS.md #5)
    const half = 13, y = f.kind === "player" ? at.y + 3 : at.y - f.h - 13, k = Math.min(1, f.posture / max), n = Math.round(half * k), full = half * 2 + 1;
    ctx.fillStyle = C.ink;
    ctx.fillRect(at.x - half - 1, y - 1, full + 2, hp >= 0 ? 8 : 5);
    ctx.fillStyle = C.steel0;
    ctx.fillRect(at.x - half, y, full, 3);
    ctx.fillStyle = k > 0.75 ? C.gold3 : C.gold2;
    ctx.fillRect(at.x - n, y, n * 2 + 1, 3);
    if (hp >= 0) {
      ctx.fillStyle = C.red0;
      ctx.fillRect(at.x - half, y + 4, full, 2);
      ctx.fillStyle = C.red2;
      ctx.fillRect(at.x - half, y + 4, Math.round(full * hp), 2);
    }
  }

  /** The signs that are not threats, each its own (the mint glint is the foes' telegraph only, sakurai #132): a gold
   * twinkle for a coin, a chest, a bell, a tempered blade; a charm's or a blow's own icon, rising, for a charm that
   * fired over his head or a blow read. */
  private pops: { x: number; y: number; t: number; rows?: readonly string[] }[] = [];
  private pop(x: number, y: number, kind: "spark" | "icon", rows?: readonly string[]) { this.pops.push({ x, y, t: 0, rows: kind === "icon" ? rows ?? [] : undefined }); }
  private drawPops(ctx: CanvasRenderingContext2D, ox: number, oy: number) {
    for (const q of this.pops) {
      const x = Math.round(q.x + ox), y = Math.round(q.y + oy);
      if (q.rows) {
        const lift = Math.min(6, q.t >> 1), w = q.rows[0]?.length ?? 9, x0 = x - (w >> 1), y0 = y - lift - 5;
        if (q.t > 24 && q.t % 2) continue; // (it blinks out)
        ctx.fillStyle = C.ink; ctx.fillRect(x0 - 1, y0 - 1, w + 2, q.rows.length + 2);
        q.rows.forEach((row, j) => { for (let k = 0; k < row.length; k++) { const c = ICON_COLORS[row[k]!]; if (c) { ctx.fillStyle = c; ctx.fillRect(x0 + k, y0 + j, 1, 1); } } });
      } else {
        const r = q.t < 4 ? q.t : Math.max(0, 7 - (q.t >> 1)); // (out to its size, then shrinking away)
        ctx.fillStyle = C.gold3; ctx.fillRect(x, y - r, 1, r * 2 + 1); ctx.fillRect(x - r, y, r * 2 + 1, 1);
        ctx.fillStyle = C.gold2; if (r > 1) { ctx.fillRect(x - 1, y - 1, 1, 1); ctx.fillRect(x + 1, y + 1, 1, 1); ctx.fillRect(x + 1, y - 1, 1, 1); ctx.fillRect(x - 1, y + 1, 1, 1); }
      }
    }
  }

  private heartWas = -1; private heartHit = 0; private heartHitFrom = 0; private heartHitTo = 0;
  private chainNext = 0;
  /** The chain under the hearts while a combo runs (and a moment after): its slots, the next one lit; the build's main
   * axis seen where it is used (sakurai #252). It fades out when the blade rests. */
  private drawChainStrip(ctx: CanvasRenderingContext2D) {
    if (this.chainShow <= 0 || !this.hudChain.length) return;
    ctx.globalAlpha = Math.min(1, this.chainShow / 15);
    this.hudChain.forEach((s, i) => {
      const x = 6 + i * 14, y = 32, next = i === this.chainNext;
      ctx.fillStyle = next ? C.gold3 : s && isChainMod(s) ? C.gold1 : C.wood1; ctx.fillRect(x - 1, y - 1, 15, 15);
      ctx.fillStyle = C.ink; ctx.fillRect(x, y, 13, 13);
      if (s) chainIcon(ctx, s, x + 1, y + 1);
    });
    ctx.globalAlpha = 1;
  }

  private drawHud(ctx: CanvasRenderingContext2D, p: Player) {
    this.drawChainStrip(ctx);
    const most = Math.ceil((p.maxHp ?? HEALTH.player) / HEART);
    // a heart that loses health blinks white a moment (which one went is seen, not counted); the last one beats
    if (this.heartWas >= 0 && p.hp < this.heartWas) { this.heartHit = 18; this.heartHitFrom = Math.floor(Math.max(0, p.hp) / HEART); this.heartHitTo = Math.ceil(this.heartWas / HEART) - 1; }
    this.heartWas = p.hp;
    if (this.heartHit > 0) this.heartHit--;
    drawHearts(ctx, p.hp, p.maxHp ?? HEALTH.player, 10, 10, (i) =>
      this.heartHit > 0 && i >= this.heartHitFrom && i <= this.heartHitTo && (this.heartHit >> 2) % 2 === 0 ? C.steel3
        : p.hp > 0 && p.hp <= HEART && i === 0 && this.frameTicks % 40 < 5 ? C.danger : null);
    // on his last heart the screen's edge reddens and beats with it (low health seen where the eyes are, not only in
    // a corner: research/audit/critic-stage2.md)
    if (p.hp > 0 && p.hp <= HEART) {
      const beat = this.frameTicks % 40, a = beat < 6 ? 0.5 : beat < 14 ? 0.32 : 0.22;
      for (let k = 0; k < 6; k++) { ctx.globalAlpha = a * (1 - k / 6); ctx.fillStyle = k < 2 ? C.red1 : C.red0; ctx.fillRect(k, k, W - k * 2, 1); ctx.fillRect(k, 269 - k, W - k * 2, 1); ctx.fillRect(k, k, 1, 270 - k * 2); ctx.fillRect(W - 1 - k, k, 1, 270 - k * 2); }
      ctx.globalAlpha = 1;
    }
    // the flintlock: bright when loaded, dull when it needs a reload
    const x = 10 + most * HEART_STEP + 1, y = 7;
    ctx.fillStyle = C.ink;
    ctx.fillRect(x - 1, y - 1, 12, 5);
    ctx.fillRect(x - 1, y + 2, 5, 5);
    ctx.fillStyle = p.loaded ? C.steel3 : C.steel0;
    ctx.fillRect(x, y, 10, 2);
    ctx.fillStyle = p.loaded ? C.wood3 : C.wood0;
    ctx.fillRect(x, y + 2, 3, 4);
    if (p.loaded) { ctx.fillStyle = C.gold2; ctx.fillRect(x, y + 5, 3, 1); }
    // the trophy techniques taken: up to two small icons, the up slot first; a new one glints for a moment. A third,
    // taken with both full, hangs beside them, bobbing in a pulsing frame, until a throw puts it in a slot
    // the up slot sits above the down slot, as the hands find them; a spent one keeps its dark backing and dims its face
    const icon = (id: TrophyId, tx: number, ty: number, rim: string, spent = false) => {
      ctx.fillStyle = C.ink; ctx.fillRect(tx - 1, ty - 1, 11, 11);
      if (spent) ctx.globalAlpha = 0.35;
      ctx.fillStyle = rim; ctx.fillRect(tx - 1, ty - 1, 11, 1); ctx.fillRect(tx - 1, ty + 9, 11, 1);
      TROPHY_ICONS[id].forEach((row, j) => { for (let k = 0; k < row.length; k++) { const c = row[k]; if (c !== ".") { ctx.fillStyle = c === "#" ? C.steel3 : c === "o" ? C.gold2 : C.wood3; ctx.fillRect(tx + k, ty + j, 1, 1); } } });
      ctx.globalAlpha = 1;
    };
    const glint = this.trophyFlash > 0 && (this.trophyFlash >> 2) % 2 === 1;
    this.hudTrophies.forEach((id, i) => icon(id, x + 18, 4 + i * 13, glint && !this.hudOffer && i === this.hudTrophies.length - 1 ? C.gold3 : C.gold1, this.hudCharged[i] === false));
    if (this.hudOffer) {
      const ox = x + 18 + 15, oy = 4 + 6 + (this.frameTicks >> 4) % 2; // beside the pair, between up and down
      icon(this.hudOffer, ox, oy, (this.frameTicks >> 3) % 2 || glint ? C.gold3 : C.gold2);
      ctx.fillStyle = C.gold3; ctx.fillRect(ox - 1, oy - 1, 1, 11); ctx.fillRect(ox + 9, oy - 1, 1, 11); // a whole frame: it is not his yet
    }
  }
}
