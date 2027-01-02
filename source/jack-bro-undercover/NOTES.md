# Jack Bro: Undercover

One page, built from `src/` with `bash build.sh ../../jack-bro-undercover/index.html`. Uses Three.js r128 from cdnjs.

- `06-gfx.js` levels, lights, baked textures, sky. `07-post.js` picture effects and the ray tracer. `10-body.js` heads, hands, hair. `28-jacket.js` clothes with bones. `29-gun.js` the pistol. `45-systems.js` police, guards, helpers. `50-story.js` the seven missions and the menu.
- `22-world.js` the big city: 67 by 67 blocks (5.09 km a side). Every block has a plan from its number; only blocks near the player are built, the rest are simple boxes. `23-spots.js` restaurants, homes, car shop, party places, Halvern. `36-garage.js` cars to buy. `55-life.js` free life: money, phone, jobs, homes, food, parties, speedometer. `56-halvern.js` the creations and Tock.
- The phone has a secret code that gives money. Only a scrambled number of the word is in the source; never write the word into the repo.
- `54-pepper.js` Pepper, the same dog as in The Quiet Floor. `60-tools.js` kinds of play for missions (tail, race, shadow, photos, code, sneak, seek, fight, home). `61-long.js` the missions as chapters; the game saves after each one (`save.p`).
- The game keeps its speed in `tune()`: first simpler effects, then a smaller picture, and it goes up again.
- Story rules: Theo never finds out that his dad is an agent. There are no bad guys after Crown.
- Tests (set `THREE` to a local three.min.js, `bash build.sh` first): `node dev/play.js low 1 7` lets a bot play the story, `dev/look.js`, `dev/face.js` and `dev/levels.js` take pictures. `dev/life.js` tests the free life, `dev/find.js` finds the object behind a pixel.

Cars (36-garage.js): `CARS` has 17 cars in price order. The owner does not want more cars: add things to do instead.

Graphics programs: always write decimals in vec3(0.,0.,1.), never vec3(0,0,1). Windows (Direct3D) cannot choose between whole and decimal numbers and the whole game stays white (found on an RTX 5060, 2027-01-01).

Big Jobs: `60f-big.js` (runner, seven jobs) and `60g-under.js` (three undercover missions, guards, darts, fire, getaway). Test: `node dev/big.js low party,fac,save,truck,glass,hot,tanks,vault,storm,moon 0` (last number: risk 0 to 2; PIC=1 pictures, FAIL=1 giving up). `60c-pizza.js`, `60d-sky.js`, `60e-den.js` came from the scheduled updates.

Physics: `24-props.js` (street things, `prop()`), `38-physics.js` (rigid bodies with impulses, cars, springs). Tests: `node dev/phys.js low` (crash into every kind), `PIC=1 node dev/phys.js high` (pictures), `PIC=1 CARS=sedan,van` (cars up close), `PIC=1 FOLK=1` (people). Shop windows: `19-shops.js` paints an atlas of 8 shops x 2 layers.

## Neuro Gun and cursor lock (2027-01-01)

- INSANE RISK in the sneaking jobs: Neuro Gun (`neuro()`, `freezeG`), a guard can not move for 180 s. Other risks: 20 sleepy darts.
- `L` locks and frees the cursor (`LK`, `lockSet`, `lockStep` in `40-play.js`); saved in `jbuLock`.
- Test one shot: `GUN=1 node dev/big.js low fac 2`.

## Bounce light on INSANE (2027-01-01)

- `PM.gi`, `giT`, `giB`, `PM.eye` in `07-post.js`, `giAt` in `06-gfx.js`. Only when `Q.rt > 2`.
- Measured on an RTX 5060 at 2235 x 1266: 15 to 20 ms (goal 45 to 55 FPS). Awnings hang under the shop signs now.

## Tuning garage (2027-01-01)

- `60i-tune.js`: parts, paint, patterns, nitro. Opens at Bear Motors and from the phone (Cars, Tune).
- `dev/car.js` takes close pictures of a tuned car, `dev/tune.js` tests the garage.

## Rocket Two, mission 9, speed modes (2027-01-01)

- `62-rocket.js`: flying car (Y), weapons for missions, mission 9 (five parts). `dev/m9.js low 1,2,3,4,5,free,code` plays everything.
- `60i-tune.js`: speed modes 1 to 7 (`capV`), nitro adds on top.

## Engine Lab, race track, bigger city, islands (2027-01-01)

- `63-lab.js`, `64-track.js`, `65-isles.js`. `dev/race.js low lab,ui,0:comet` tests them.
- City size: `B0`, `B1` in `20-city.js`; the shader numbers 3164, 3308, -38, 44 must fit.
- The story uses your own car (`storyCar` in `60i-tune.js`).

## Speeds (v18)
- Shop cars have top speeds like real cars (36-garage): small car 95, Blue Comet 140, super cars about 200, hyper cars 250 to 300, Rocket One 360, Rocket Two 500 mph.
- The Engine Lab adds at most 110 mph to any car (`LABUP`, 63-lab): Blue Comet 250, Rocket Two 610.
- Every cup has approved cars and a speed limit (64-track, `CUPS`: `ok`, `lim`). Rockets never race.

## v19: The Chase and giant tracks
- Mission 10 "The Chase" (`src/66-chase.js`): four parts (city, city, mountain trail, Five Mile Circle). Test: `MI=10 node dev/m9.js low 1,2,3,4`.
- Nobody sits in the truck or in the robot cars. Car weapons only hit machines.
- All races are one lap: Bear Ring 7.3 miles, Five Mile Circle 5 miles, Mountain Trail 5.8 miles.

## v21: Home and Air Force
- `68-home.js`: new home with a TV, real view from the window, furniture.
- `69-air.js`: aircraft shop, shock weapons, robot sky army, eight missions and an endless battle. All enemies are robots without people.

## v25: Money
- `70-money.js`: companies, contracts, air mail, air races. No gambling in this game.
- `71-stocks.js`: Bear Street, a stock exchange for pretend money with invented companies: candles, limit and stop orders, shorts, margin, earnings, dividends.

## v27: Apartment 13C
- `72-quiet.js`: the family flat, built from the plan of The Quiet Floor, and the front door of the house on the street.

## v28: The zoo and the birds
- `73-birds.js`: Turbo the ostrich and the Red-Tailed Hawk, with feathers that grow on any shape (`coat`).
- `74-zoo.js`: the zoo, its animals, the secret valley and the scenes with Max from Halvern.
- Tests: `dev/bird.js`, `dev/zoo.js`.
