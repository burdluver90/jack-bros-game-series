# Jack Bro: Undercover

One page, built from `src/` with `bash build.sh ../../jack-bro-undercover/index.html`. Uses Three.js r128 from cdnjs.

- `06-gfx.js` levels, lights, baked textures, sky. `07-post.js` picture effects and the ray tracer. `10-body.js` heads, hands, hair. `28-jacket.js` clothes with bones. `29-gun.js` the pistol. `45-systems.js` police, guards, helpers. `50-story.js` the seven missions and the menu.
- Tests (set `THREE` to a local three.min.js, `bash build.sh` first): `node dev/play.js low 1 7` lets a bot play the story, `dev/look.js`, `dev/face.js` and `dev/levels.js` take pictures.
