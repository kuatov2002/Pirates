# Pixel-art environment art direction for side-view 2D games (ships, levels, backdrops) and how to do it procedurally

Scope note: sources below were actually opened unless marked "(search snippet only)" or "(unverified, from memory)". About 18 tool calls were made. Several named games (Blasphemous, Celeste, Owlboy, Katana Zero, Eastward, The Last Night, Children of Morta, Hyper Light Drifter, Iconoclasts, Hollow Knight) produced no openable primary source in this pass; see Gaps.

## 1. How acclaimed games make environments match characters (palette roles, value hierarchy)

### Takeaway
The best-documented case, Dead Cells, uses an explicit contrast hierarchy: collision geometry has the most contrast against the background, interactables sit in the middle, and threats (enemies, projectiles) get the highest saturation and brightness. Backgrounds blend into each other without hard breaks. Parallax backgrounds are drawn in grayscale and colored by a gradient map per biome, which keeps a biome coherent and lets the same art be recolored. That is directly reproducible in code.

### Cited Findings
- Dead Cells art direction (Gwenaël Massé, Motion Twin) rests on three pillars: a saturated palette, Celtic architecture and alchemy. Saturation is pushed mainly in the midtones. The team chose not to copy the desaturated, high-contrast look of Souls-like games, partly for readability and pace. — [Game Developer: Art Design Deep Dive, giving back colors to cryptic worlds in Dead Cells](https://gamedeveloper.com/production/art-design-deep-dive-giving-back-colors-to-cryptic-worlds-in-i-dead-cells-i-)
- Interior levels use complementary palettes for a confined feel. Outdoor levels use analogous palettes for nuance. — [same](https://gamedeveloper.com/production/art-design-deep-dive-giving-back-colors-to-cryptic-worlds-in-i-dead-cells-i-)
- Contrast hierarchy rule: collisions should contrast as strongly as possible with the background. Background colors should blend into each other without visible breaks. Interactive elements (ladders, platforms) sit at a contrast level between background and obstacles. Enemies, projectiles and spells get higher saturation, contrast and brightness. — [same](https://gamedeveloper.com/production/art-design-deep-dive-giving-back-colors-to-cryptic-worlds-in-i-dead-cells-i-)
- Gameplay objects share a consistent visual structure, and key points of interest get stronger shapes and brightness. Distinct materials (copper, glass, runes) mark crucial gameplay elements apart from the background. — [same](https://gamedeveloper.com/production/art-design-deep-dive-giving-back-colors-to-cryptic-worlds-in-i-dead-cells-i-)
- Production: parallax background textures are painted in grayscale, then a gradient map applies color. Changing the gradient map changes a biome's palette. A fire-toned area was recolored blue in this way after it clashed with an adjacent biome. — [same](https://gamedeveloper.com/production/art-design-deep-dive-giving-back-colors-to-cryptic-worlds-in-i-dead-cells-i-)
- Interior decoration is placed procedurally: backgrounds are split into variable-size sections, and each decoration type has placement rules (example: torches must sit near an alcove or door). — [same](https://gamedeveloper.com/production/art-design-deep-dive-giving-back-colors-to-cryptic-worlds-in-i-dead-cells-i-)
- Every Dead Cells level includes "unsettling background details" that contrast a warm, peaceful setting with signs of the creatures living there. That is narrative detail, not just texture. — [same](https://gamedeveloper.com/production/art-design-deep-dive-giving-back-colors-to-cryptic-worlds-in-i-dead-cells-i-)
- Dead Cells characters are 3D models rendered to 2D sprites with an in-house tool; models and animation were made in 3DS Max by one person. — [80.lv interview with the developers of Dead Cells](https://80.lv/articles/interview-with-the-developers-of-dead-cells) (search snippet only). The pipeline's stated goal was great-looking pixel art without hand-drawing every retake (Thomas Vasseur's dev blog) — Game Developer / JikGuard repost (search snippet only; my fetch of the JikGuard URL returned an unrelated page).
- A related 80.lv write-up of Dan Moran's video explains a normal-mapped-sprite strategy for 3D-to-pixel pipelines, with the shader on GitHub (Broxxar/PixelArtPipeline). It says the shader also helps hand-drawn sprites. — [80.lv: Case study, Dead Cells character art pipeline](https://80.lv/articles/case-study-dead-cells-character-art-pipeline)
- Sea of Stars has a full dynamic lighting system, worked on by one developer (Jeakim Hamel) since 2018, and tied to day/night powers. — [MobileSyrup interview with Thierry Boulanger](https://mobilesyrup.com/2023/09/11/sea-of-stars-level-design-sabotage-studio-thierry-boulanger-interview/) (search snippet only)

### Inferences
- For «Солёная сталь», the Dead Cells contrast ladder maps cleanly: (1) enemies, the player and threat telegraphs are brightest and most saturated; (2) walkable deck edges and collision get the strongest value contrast against what is behind them; (3) interactables (ropes to cut, hooks, cannons) sit at mid contrast; (4) hull interior, far rigging and backdrop sit lowest and blend. The "primitive shapes" problem is likely partly that hull and deck are painted at the same contrast and saturation as characters, so they compete as flat shapes.
- Grayscale-then-gradient-map is the most code-friendly idea here. Generate every ship or backdrop texture as a value (0..N index) image, then map it through a per-sea ramp (Baltic grey-blue, Skerries fog, Storm Strait). One generator serves three seas, and the value structure can be checked in grayscale before coloring.
- Rule-based decoration placement (Dead Cells torches next to alcoves) is the model for ship detail passes: lanterns near hatches, coiled rope near belaying pins and mast feet, barrels against bulkheads, cleats along gunwales.

### Gaps
- No primary source opened for Blasphemous, Celeste (Pedro Medeiros / Amora Bettany), Owlboy, Katana Zero, Eastward, The Last Night, Children of Morta, Hyper Light Drifter, Iconoclasts or Hollow Knight environment rules. saint11.org/pixel_articles could not be confirmed in this pass.
- I could not open Vasseur's 3D pipeline article. Specific rules (render at native size without anti-aliasing, cel-shading tone count, normal-map baking) are commonly attributed to it, but here they are unverified, from memory.
- No source gave numeric value or saturation targets per layer for any commercial game.

## 2. Material rendering at small scale: ramps, hue shifting, clusters, outlines, texture

### Takeaway
The concrete, sourced rules are about ramps and clusters. Use 9-swatch ramps with a positive hue shift up to about 20 degrees per step, so colors warm as they brighten. Saturation peaks mid-ramp and never hits 0 or 100. Keep chunky clusters, never put busy textures next to each other, and outline only exteriors, leaving outlines off where objects touch. Material-specific tutorials (wood, sails, rope, water) were not found in openable sources.

### Cited Findings
- Ramp construction (Raymond Schlitter / Slynyrd): 9 swatches per ramp; a hue shift of +20 degrees between adjacent swatches ("20 is about as high as I go"); 8 ramps offset by 45 degrees cover the wheel. — [Slynyrd Pixelblog 1: Color Palettes](https://www.slynyrd.com/blog/2018/1/10/pixelblog-1-color-palettes)
- Brightness rises steadily along the ramp, usually starts above 0 (unless black is wanted), and its steps shrink near 100%. — [same](https://www.slynyrd.com/blog/2018/1/10/pixelblog-1-color-palettes)
- Saturation peaks around the middle swatch (not a hard rule) and never reaches 0% or 100%. It takes larger steps at the ends and smaller in the middle. Darker colors carry more saturation. Avoid high saturation together with high brightness. — [same](https://www.slynyrd.com/blog/2018/1/10/pixelblog-1-color-palettes)
- Positive hue shift "usually results in more natural colors, warming as they become brighter". Without hue shift, ramps look flat and are hard to combine with each other. — [same](https://www.slynyrd.com/blog/2018/1/10/pixelblog-1-color-palettes)
- Desaturated neutrals: duplicate the middle of the palette (without its lightest and darkest columns), then desaturate it. Warm desaturated colors pair well with vivid hues. — [same](https://www.slynyrd.com/blog/2018/1/10/pixelblog-1-color-palettes)
- Cluster rules for side-view tiles: work in three passes (color blocking; rough clusters blended into color fields; fine detail with highlights and stronger shading). Keep some chunky clusters, because too much detail looks blurry or noisy. Distribute visual weight evenly and let clusters cross tile edges to hide seams. Repeat key shapes, and do not let key clusters touch other key clusters (corner-to-corner is fine). Don't put busy textures next to each other; use negative space. — [Slynyrd Pixelblog 28: Side View Tiles](https://www.slynyrd.com/blog/2020/5/21/pixelblog-28-side-view-tiles)
- Keep the palette small: too many colors blur a texture, and strong contrast inside a repeating pattern reads as noise (Sly16, 16 colors). — [same](https://www.slynyrd.com/blog/2020/5/21/pixelblog-28-side-view-tiles)
- Give the outer face of a side-view tile a tilt toward the background to suggest depth; ground tops read roughly as a 3/4 view from above. Corner tiles tilt on two outer sides (cabinet projection). Add extra edge and plant tiles so a top is not an "abrupt flat top", while collision bounds stay clean. — [same](https://www.slynyrd.com/blog/2020/5/21/pixelblog-28-side-view-tiles)
- Any tile that repeats often in a row needs at least one variant. — [same](https://www.slynyrd.com/blog/2020/5/21/pixelblog-28-side-view-tiles)
- Light from directly above lets left and right tiles be mirrored; this works only with a symmetric or ambiguous light source. — [same](https://www.slynyrd.com/blog/2020/5/21/pixelblog-28-side-view-tiles)
- Avoid color bleed (merging with neighbors) on sprites and interactive objects. It is acceptable on passive background elements "so long as the object remains readable". Use subtle outlines, especially on background layers. Let tiles such as grass overlap a walking character's feet so the character looks part of the environment. — [same](https://www.slynyrd.com/blog/2020/5/21/pixelblog-28-side-view-tiles)
- Outlines (skeddles, Lospec): the default is a 1 px, fully connected line. Outline only the outside edge to keep contrast with the background and leave room for internal detail. Extend the exterior outline inward a short way to suggest separate parts instead of drawing a full internal line. Add internal lines only where contrast is missing. Leave outlines off where an object touches another (a hand on a stick, feet on the ground), or it looks like it floats. Diagonals should use equal segment lengths, and curves use their longest segments at top, bottom, left and right. — [Lospec: Pixel Art Outlines Tutorial](https://lospec.com/articles/pixel-art-outlines)
- Grass scale by distance: 1 px wide short vertical streaks; thick blades in the near plane, clusters of 1 to 2 px tall at most in the next, no individual blades farther away. Keep cluster scale consistent within each plane. — [Slynyrd Pixelblog 62: Landscape Backgrounds](https://www.slynyrd.com/blog/2026/5/27/pixelblog-62-landscape-backgrounds)
- Sand is textured with wispy "s" and "c" shapes, and a swirly sky texture adds haze. — [same](https://www.slynyrd.com/blog/2026/5/27/pixelblog-62-landscape-backgrounds)
- Dithered, darker tones can be added to distant areas for atmospheric depth, and the hand-made feel comes from drawing details by hand. — [Slynyrd Pixelblog 40: 3D Pixel Art Animation](https://www.slynyrd.com/blog/2022/9/25/pixelblog-40-3d-animation)
- Dead Cells hand-painted its normal maps in Photoshop because plugins produced results that were "too flat, blurry, or embossed"; layer opacity was tuned for background legibility. — [Game Developer, Dead Cells colors](https://gamedeveloper.com/production/art-design-deep-dive-giving-back-colors-to-cryptic-worlds-in-i-dead-cells-i-)

### Inferences
- Ramp generator in code: for each material (hull oak, deck pine, tarred rope, canvas, iron, brass, sea, stone), build a 5 to 7 step ramp from a mid swatch, with brightness rising, hue moving warm by about 8 to 20 degrees per step, and saturation highest in the middle. Shared hue-shift rules make materials sit together even across seas. Compare it with the character sprites' existing palette: match their ramp lengths and hue-shift direction so environments obey the same color logic as the hand-made characters.
- Planks (inference from the cluster rules, not a sourced wood tutorial): long horizontal clusters that are 2 to 3 px tall at the 480x270 scale, a dark seam line with a lit edge on one side only (the light side), staggered butt joints so seams never align vertically on adjacent strakes (the "key clusters must not touch" rule), and sparse nail or treenail dots. Grain only on near planes; far hull areas get flat bands.
- Every module edge that meets another module should either hide the seam with clusters crossing it (Pixelblog 28) or carry a deliberate structural joint (a frame, a wale, a rail), never an arbitrary straight cut.
- The rule "don't outline where objects touch" applies to the deck–character contact: deck lines under feet shouldn't carry a dark outline. Outlines on ship parts should be exterior-only and lighter or colored on background layers.

### Gaps
- No openable sourced tutorial for sails (folds, light through canvas), rope and rigging at 1 px, wet surfaces, metal fittings or water and waves in pixel art. Saint11 tutorials and Pixel Logic (Michael Azzi) cover these, but neither was opened, so specifics are unverified.
- Selective outlining (sel-out) and colored outlines were not in the opened Lospec article (it defers colors to its Part 2).
- No sourced rule on banding or anti-aliasing beyond the general advice above.

## 3. Parallax and depth: layer count, per-layer value and saturation shift, sky, weather

### Takeaway
Depth comes mainly from color: each receding plane gets less saturated, lighter (in daylight or haze), its hue drifts toward the sky color, and it uses fewer colors and less detail. Several simple layers beat one or two detailed ones. Parallax speeds should be whole-pixel rates per frame, and looping layers should avoid dominant points of interest.

### Cited Findings
- Depth is "primarily conveyed by color choice". The closest plane is the most saturated, with the strongest contrast between light and shadow. Each receding plane loses saturation, gains lightness (daylight and haze) and moves its hue toward the sky color (warm near grass shifting to blue). The distant mountain color is reused from a sky band. — [Slynyrd Pixelblog 62](https://www.slynyrd.com/blog/2026/5/27/pixelblog-62-landscape-backgrounds)
- Construction order: solid horizontal bars for the horizon; split ground and sky into more bands; add mountain layers from the farthest plane; reuse colors between planes; add a haze band at the base of mountains; add clouds nearest first. The palette is 16 colors or fewer (each example scene uses 15). — [same](https://www.slynyrd.com/blog/2026/5/27/pixelblog-62-landscape-backgrounds)
- Clouds: the nearest have the most contrast and detail; cloud layers reuse each other's colors; the farthest clouds are baked into the sky gradient with linear texture variation that blends the gradation. — [same](https://www.slynyrd.com/blog/2026/5/27/pixelblog-62-landscape-backgrounds)
- Haze variant (desert): haze pales the sky and strengthens the color shift with distance. Shadows go from dark red near, to lighter violet on distant dunes, to faded blue beyond. — [same](https://www.slynyrd.com/blog/2026/5/27/pixelblog-62-landscape-backgrounds)
- Less extreme size and detail scaling between layers reduces implied viewing distance (the forest scene). — [same](https://www.slynyrd.com/blog/2026/5/27/pixelblog-62-landscape-backgrounds)
- Far objects are less saturated and use fewer colors; objects nearer the horizon line read as farther away. — [Slynyrd Pixelblog 11: Landscape Pixeling](https://www.slynyrd.com/blog/2018/11/16/pixelblog-11-landscape-pixeling)
- Haze or heavy cloud softens cast shadows, while clear air keeps them hard and dark (Pixelblog 6). — [Slynyrd blog search](https://www.slynyrd.com/blog) (search snippet only)
- Use several simple background layers rather than one or two detailed ones; a few are enough for convincing depth with parallax. Background tiles should add context without compromising the readability of the foreground. Background elements may overlap and bleed, but the shape must stay implied. A small palette limits how many depth layers you can build. — [Slynyrd Pixelblog 28](https://www.slynyrd.com/blog/2020/5/21/pixelblog-28-side-view-tiles)
- Parallax speeds: every layer moves at a whole-pixel rate per frame. The farthest layer starts at 1 px per frame and each nearer layer takes the next faster rate. The slowest he uses is 1 px every 2 frames, because slower "can look a bit jittery". A loop width with many divisors (96 = 1, 2, 3, 4, 6, 8, 12, 16, 24, 32, 48) gives many usable rates. Repeated layers can look monotonous, and balanced layers "without dominant points of interest help hide the loop". Any animated element on a layer must have a frame count that divides the loop length. — [Slynyrd Pixelblog 23: Parallax Scrolling](https://www.slynyrd.com/blog/2019/11/12/pixelblog-23-parallax-scrolling)
- Dead Cells outdoor depth combines analogous palettes, parallax layers, particles that add density to the air, and foreground clouds; fog, mist, smoke and lighting are tuned as variables in an in-house tool. — [Game Developer, Dead Cells colors](https://gamedeveloper.com/production/art-design-deep-dive-giving-back-colors-to-cryptic-worlds-in-i-dead-cells-i-)

### Inferences
- A sea backdrop at 480x270 could use about 4 to 6 layers: sky gradient band (with the farthest clouds baked in), far coast or skerries (one flat value, hue equal to a sky band), mid coast, far sea band, near swell, plus a foreground layer (spray, fog wisps or rain) in front of the ship. Each step back: saturation down, lightness up (day and fog) or toward the sky value (storm), hue toward the sky.
- Per sea, the "sky color" differs, so the same rule produces different results: Baltic pulls toward grey-blue; Skerries pulls everything strongly toward a pale fog value, using fewer layers with less size difference (short implied distance); Storm Strait pulls toward a dark slate, with hard lightning frames briefly reversing the value order.
- Integer-rate parallax matters given CLAUDE.md's "no subpixel camera" rule: layers should move at whole-pixel ratios of the camera, or they will jitter.
- The ship's background half (far rail, far rigging, lower hold walls) should be treated as its own depth layer: shifted toward the backdrop's haze color and lower in contrast than the near rail and the deck the characters stand on.

### Gaps
- No sourced numbers for weather layers (rain angle, density, fog band heights) in pixel games.
- No sourced rule on blur versus atmospheric perspective in pixel art (blur generally isn't used in strict pixel art, but I found no citation).
- No source opened for sea, waves or reflections in pixel art (Pixelblog 11 did not cover water).

## 4. Lighting in 2D pixel games

### Takeaway
Sourced material is thin. Dead Cells uses hand-painted normal maps on backgrounds that react to torches and spells, and its "3D lighting" is part of its "retro-modern" style. Other projects use normal maps (and sometimes roughness or metalness) on sprites with hidden geometry for shadows. Slynyrd's tiles assume light from directly above so tiles can mirror.

### Cited Findings
- Dead Cells' style is described as "retro-modern": pixel art and square level design plus heavy saturation, particles, normal maps and "3D lighting". Normal maps react to light sources such as torches and spells. They were hand-painted because plugin results were too flat, blurry or embossed. — [Game Developer, Dead Cells colors](https://gamedeveloper.com/production/art-design-deep-dive-giving-back-colors-to-cryptic-worlds-in-i-dead-cells-i-)
- Michael Vicente's experiment applies albedo, normal maps, roughness and metalness to pixel sprites; he paints the normal maps by hand and uses hidden geometry for shadow casting and receiving, aiming for rotating lights, contact shadows and day/night while keeping a pixel-perfect look. — [80.lv: Exploring next-gen pixel art with real-time dynamic lighting](https://80.lv/articles/exploring-next-gen-pixel-art-with-real-time-dynamic-lighting)
- Normal-mapped sprites in a 3D-to-pixel pipeline: Dan Moran's shader (Broxxar/PixelArtPipeline). — [80.lv case study](https://80.lv/articles/case-study-dead-cells-character-art-pipeline)
- Light from directly above makes left and right tiles mirrorable. — [Slynyrd Pixelblog 28](https://www.slynyrd.com/blog/2020/5/21/pixelblog-28-side-view-tiles)
- Lighting sets mood: bright blue skies read energetic, warm dawn contemplative, fiery sunsets romantic. — [Slynyrd Pixelblog 11](https://www.slynyrd.com/blog/2018/11/16/pixelblog-11-landscape-pixeling)

### Inferences
- The cheapest way to make generated ships look lit like the hand-made characters is to bake one shared light direction into every generator: top light, slightly from the side the characters' sprites are lit from. Top faces of rails, deck edges and yards get the light ramp step; undersides of the deck overhang, beneath rails and the hull just under the wale get the shadow step. This is fake ambient occlusion: darken pixels inside 1 to 2 px of any concave junction (deck meets bulwark, mast meets deck, hull meets waterline).
- Because the game's lights are code, a value-indexed ship image (section 1) can also be relit cheaply, for example by shifting the ramp index during lightning flashes or at a lantern, instead of using normal maps. This is less risky than adding a normal-map pipeline.

### Gaps
- No primary source on Children of Morta, Sea of Stars or Eastward lighting internals; Sprite Lamp was not opened. Rim-light conventions in pixel art are unsourced here.

## 5. Procedural pixel art that does not look random or geometric

### Takeaway
Sourced, working approaches are: (a) Dave Bollinger's template-mask method (a 2D mask whose cells are randomized, then mirrored, then outlined), widely ported; (b) Dead Cells' grayscale-plus-gradient-map recoloring and rule-based decoration placement; (c) Slynyrd's cluster and tile-variant rules, which can be encoded as generator constraints. Academic work treats pixelization as a joint palette-and-placement optimization, not downsample-then-quantize. No published procedural pixel ship (sailing ship) generator was found.

### Cited Findings
- Bollinger-style generators: "The sprites are generated by using a two dimensional mask. The values in the mask are then randomized and mirrored." — [zfedoran/pixel-sprite-generator on GitHub](https://github.com/zfedoran/pixel-sprite-generator)
- Azlen's generator (based on Bollinger's Pixel Spaceships) adds a drawn template, X/Y mirroring and a node-based palette, because HSL range sliders could not make a purple-to-yellow palette without passing through blue, teal and green. — [Azlen: sprite generator](https://azlen.github.io/projects/sprite_generator)
- Mask cell meanings in the zfedoran port (-1 always border, 0 always empty, 1 random empty or body, 2 random body or border), plus automatic outline and color variation with brightness by position: unverified, from memory; the README I opened does not state them.
- Gerstner et al. (GMU) solve pixelization as a joint optimization of feature mapping and a reduced palette, and argue that downsampling then median-cut quantization loses detail and looks blurry. — [Pixelated Image Abstraction (PDF)](https://cragl.cs.gmu.edu/pixelate/pixelated_image_abstraction.pdf) (search snippet only)
- Dead Cells: grayscale background textures recolored by gradient maps, and decorations placed by per-type rules within variable-size background sections. — [Game Developer, Dead Cells colors](https://gamedeveloper.com/production/art-design-deep-dive-giving-back-colors-to-cryptic-worlds-in-i-dead-cells-i-)
- Tile rules that hide repetition: variants for any often-repeated tile, clusters crossing tile edges, even visual weight, no busy textures next to each other. — [Slynyrd Pixelblog 28](https://www.slynyrd.com/blog/2020/5/21/pixelblog-28-side-view-tiles)
- Loops hide better when a layer has no dominant point of interest. — [Slynyrd Pixelblog 23](https://www.slynyrd.com/blog/2019/11/12/pixelblog-23-parallax-scrolling)

### Inferences
A procedural recipe for ship modules (bow, waist, mast, quarterdeck, hold), synthesized from the sourced rules above. It is a proposal, not a sourced pipeline:
1. Shape pass: build the silhouette from module shapes, then break straight lines with structure, not noise: sheer (deck line rising toward bow and stern), tumblehome, wales, a rubbing strake, gunports, channels and deadeyes at the mast. A ship looks "built" when its lines follow construction logic.
2. Value pass: render into an index buffer (values 0..N), not RGB. Lit tops get +1, undersides and concave junctions get −1 (fake AO), the far side of the ship and the hold get a global −1 or a shift toward haze.
3. Texture pass with rules: planks as horizontal strakes with staggered butt joints, seams 1 px dark with a 1 px lit edge on the light side only. Grain clusters near the camera only. A seeded hash per plank picks a small set of variants (knot, patch, darker board) rather than per-pixel noise, so variation comes in cluster-sized units.
4. Wear and grime pass: masks driven by placement rules, not uniform noise. Darker water line and algae band at the waterline, tar streaks under scuppers and deadeyes, lighter scuffs where feet walk (deck center), rust drips below iron fittings, salt bleaching on upper strakes. Each rule writes ±1 index steps within a small area, so wear stays in the palette.
5. Detail placement pass (Dead Cells style): props placed by rules (lantern by a hatch, coiled rope by a belaying pin, buckets by the mast, barrels against bulkheads), from the hand-made prop sprites, so the hand-made style ends up spread over the generated hull.
6. Color pass: map the index buffer through per-material, per-sea ramps built with Slynyrd's rules. The same ship then reads as Baltic, Skerries or Storm Strait just by changing ramps and the haze target.
7. Outline pass: exterior-only, 1 px; colored or lighter on background layers; none where the deck meets characters or where props rest on the deck.
- Snapping generated shapes to cluster rules (minimum cluster sizes of 2 to 3 px, no isolated single pixels except intended highlights, staircase diagonals with equal segment lengths per the Lospec rules) is probably what moves output from "geometric primitives" to "drawn".

### Gaps
- Dave Bollinger's original page, Noita's GDC talk on per-pixel materials, Spelunky's room templates, Dead Cells level-tile generation and Red Blob Games / procjam articles were not opened. Any claim about them is unverified.
- No published procedural generator for sailing ships or rigging in pixel art was found.
- Wave Function Collapse and autotiling (bitmask 16/47) for side-view tiles were not researched in this pass.

## 6. Methods to judge coherence (value, silhouette, side-by-side)

### Takeaway
Check value structure first: the focal action should sit on the strongest value contrast. A grayscale view, a 1x-scale squint and a silhouette fill are cheap tests. In Dead Cells terms, collisions and threats must win contrast against everything behind them.

### Cited Findings
- Sketch three blobs of dark, mid and light value at 1x scale. If the focal action doesn't sit on the strongest value contrast, the background is working against the character. — GamineAI composition rules (search snippet only; [gamineai.com](https://gamineai.com/blog/10-pixel-art-composition-rules-readability-in-game-2026)); a secondary blog, treat with care.
- Readability depends on the local background directly behind a character, not the whole-frame average. — GamineAI UI readability (search snippet only)
- Collisions should contrast as strongly as possible with the background; threats get more saturation, contrast and brightness. — [Game Developer, Dead Cells colors](https://gamedeveloper.com/production/art-design-deep-dive-giving-back-colors-to-cryptic-worlds-in-i-dead-cells-i-)
- Distant areas use fewer colors and less contrast; the near plane carries the strongest light/shadow contrast. — [Slynyrd Pixelblog 11](https://www.slynyrd.com/blog/2018/11/16/pixelblog-11-landscape-pixeling), [Slynyrd Pixelblog 62](https://www.slynyrd.com/blog/2026/5/27/pixelblog-62-landscape-backgrounds)

### Inferences
- Automatable checks that fit the project's `npm run capture` and verify flow: (1) render a capture frame in grayscale (luma) and measure the luma difference between character pixels and the background pixels within an N px ring around them; it should exceed a threshold and be larger than contrast inside the backdrop. (2) Count distinct colors per depth layer; it should fall with distance. (3) Measure saturation per layer; it should fall with distance. (4) Count isolated single pixels (orphans) in generated textures; they should be near zero outside highlights. (5) Run a palette-membership check: every environment pixel belongs to the shared ramps, which also share hue-shift direction with the characters' palette.
- Side-by-side: put a hand-made character sprite next to a generated ship section at 1x and compare ramp length, outline treatment and cluster size. Mismatched cluster scale (a 1 px pattern on the hull next to 2 to 3 px clusters on the character) is a likely cause of the "geometric" look.

### Gaps
- No primary artist source (GDC talk or interview) on formal coherence-review methods was opened. The value-blob test comes from a secondary blog.
