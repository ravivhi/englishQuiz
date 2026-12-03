# Pet art for the remaining characters (englishQuiz)

The characters page in englishQuiz (index.html) has 🥚 pets.

## How a pet works

- Each pet has 6 PNGs in `images/pets/`:
  - `egg-<id>.png`
  - `baby-<id>.png`
  - `pet-<id>.png`: the young stage
  - `adult-<id>.png`: the grown stage
  - `food-<id>.png`
  - `toy-<id>.png`
- Each PNG is transparent and trimmed, with the longest side exactly 256 px.
- 23 pets are done. Their art comes from the generator in `images/pets/src/`:
  - `lib.mjs`, `animals.mjs` and `things.mjs` draw the egg, baby, food and toy.
  - `evolve.mjs` draws the young and grown stages.
  - `render.mjs` and `render-evolve.mjs` render the SVGs to PNG with puppeteer-core and Chrome.
- Read those files first and match the style: pastel colours, glossy highlights, big shiny eyes, soft outlines and floor shadows.
- Look at the existing PNGs to see the bar, for example dog, lion and dragon.

## The three stages (the user asked for this exactly)

- **Baby: very cute.** Chibi, a big head and big eyes, sitting.
- **Young: COOL.**
  - Teen proportions and a confident face: a smirk, a wink or sunglasses.
  - One cool accessory: sunglasses, a backwards cap, headphones, a bandana, a hoodie or a sweatband.
  - A lively pose: a thumbs-up, a wave or a paw on the hip.
- **Grown: VERY STRONG.**
  - A muscular hero with brave eyes, eyebrows and a confident grin.
  - A power pose and hero gear: a cape, armor, a belt, wristbands or a crown.
  - Bigger signature features.
  - Powerful but friendly for young kids, never scary. This applies even to the vampire, ghost, monster, shark, wolf and others: keep them cute and funny.
- **Every stage must clearly be the same character:** same main colours and signature marks.
- **Egg:** an egg with the character's markings, or a sleeping baby face, like the existing eggs.
  - For people and fantasy characters, make it a magic egg in their colours with their sign: a wizard hat, a crown, a star and so on.
- **People and fantasy characters** (wizard, fairy, princess, …) are kids in the baby stage, cool teens in the young stage, and heroic grown-ups in the grown stage.

## Food and toy

- Each character has a food and a toy that fit it, each drawn as its own PNG.

## Rules (several agents work at the same time)

- **New code goes in a NEW file:** `images/pets/src/more-<batch>.mjs`, plus your own render script if you need one.
  - You may import from `lib.mjs`, `animals.mjs`, `things.mjs` and `evolve.mjs`.
  - Do NOT edit those shared files, and do NOT re-render any existing id.
- **Write your data to `images/pets/drawn-<batch>.json`**, NOT `drawn.json`. One entry per id:
  - `{ id, food, toy, color, spark, taps, toyMove, sizes }`
  - `food` and `toy`: short Hebrew names, no nikud.
  - `color`: a pastel background hex.
  - `spark`: 1–2 emoji that fit the character.
  - `taps`: 3 of: jump, spin, dance, tumble, flip, float, wiggle, squish.
  - `toyMove`: the best fit for its toy, one of:

    | toyMove | What it does |
    |---|---|
    | bubbles | a toy beside it makes bubbles |
    | roll | a ball rolls across and it chases it |
    | jumpOver | a ball rolls at it and it jumps over |
    | open | a box opens with gems |
    | fly | a kite or balloon flies up |
    | bounce | a ball bounces on its head |
    | stars | a toy beside it sends rings of stars |
    | toss | it throws the toy up and catches it |
    | ride | it rides the toy (a skateboard or boat under it) |
    | notes | the toy plays music notes |

  - `sizes`: `{egg:[w,h], baby, pet, adult, food, toy}`, read from the PNGs.
- **Make a contact sheet** for your batch: one row per id with egg | baby | young | grown | food | toy. Save it to `<scratchpad>/pets-more-<batch>.png`, where `<scratchpad>` is `C:\Users\RAVIV~1.HIL\AppData\Local\Temp\claude\df2e4d789d97d23f\0193129d-8f7d-4a3d-a1ae-7b3a1e18f6a7\scratchpad`.
  - Look at it, fix weak ones, and be honest in your report about which are weakest.
- **Don't** commit, push, or touch `index.html`, `sw.js` or the tests.
