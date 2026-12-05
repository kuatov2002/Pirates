# G3: 30 generated ships reviewed by eye

Sheet: docs/reviews/G3/ships-30.png (`node scripts/ship-gallery.mjs --count 30`, every ship whole, half size), types in rotation merchant / warship / fireship / cog / ghost.

## First pass (before fixes)
- All five types read as the same brown hull; only length and mast count differ. Fix: per-type style (hull wood, sail colour, trim, pennant, belly): warship dark hull with a gold strake and gun ports, fireship tar-black hull with sooty sails, cog bellied clinker hull with cream sails and a green pennant, ghost sea-green hull eaten through with tattered sails, merchant light oak.
- The hero spawned on a platform over the bow (cog castles even inside a block). Fix: start on the first standable spot at the bow, on the highest deck there (pathability re-run: 1000/1000).
- Holds look alike (dark room, ribs, crate stair). Kept for now: the stair is load-bearing for pathability; variation comes from clutter, barrels in magazines, enemies. Revisit with flooding (G3 tag hold) when holds get water.

## Second pass (after fixes)
- Types tell apart at thumbnail size by hull colour and silhouette.
- Remaining monotony: the sky and sea are identical for every ship; they change per sea in G7 (Baltic, skerries fog, storm strait).
