# Food guide content rules

These rules govern every entry in `src/data/foods/*.json` and `src/data/meals.json`.
They come from the official pages listed in `src/data/sources.ts` (read 2026-12-16).
Audience: US parents. Plain language, second person, short sentences.

## Originality

- Write everything in your own words.
- Do not consult, copy, or paraphrase any commercial baby-feeding site or app. Base content on the rules below and general, well-established food knowledge.

## Schema (TypeScript type `Food` in `src/data/types.ts`)

```jsonc
{
  "id": "sweet-potato",          // exactly the id from the master list
  "name": "Sweet potato",        // sentence case
  "emoji": "🍠",                 // one emoji; generic is fine (🥬, 🫘, 🐟, 🌾)
  "category": "vegetable",       // fruit | vegetable | grain | meat | egg-soy | legume | dairy | seafood | nut-seed | other
  "minAgeMonths": 6,             // 6, or 12 for foods that must wait (honey; cow's milk as a drink)
  "allergens": [],               // milk | egg | peanut | tree-nut | wheat | soy | fish | shellfish | sesame
  "ironRich": false,
  "chokingRisk": "low",          // low | moderate | high  (how risky the food is if served wrong)
  "summary": "1-2 sentences: what it is like for babies and why it's a good food.",
  "serve": [                     // 2-4 steps, ascending ages from: 6, 9, 12, 18, 24
    { "age": 6,  "how": "..." },
    { "age": 9,  "how": "..." },
    { "age": 12, "how": "..." }
  ],
  "choking": "Food-specific ways to lower choking risk (1-3 sentences).",
  "allergyNotes": "Required when allergens is non-empty. Optional otherwise (e.g. acidic foods can redden skin around the mouth, which is usually irritation, not allergy).",
  "nutrition": "One sentence: key nutrients.",
  "tips": ["0-3 short practical tips"],
  "pairsWith": ["2-4 ids from the master list"],
  "sources": ["1+ ids from sources.ts that support this entry"]
}
```

Each `serve.how` gives BOTH a spoon option (puree/mash) and a finger-food option where
both make sense, e.g. "Spoon: ... Finger food: ...". Keep each `how` under ~60 words.

## Texture and size rules (CDC solids, AAP BLW, AAP choking)

- Start solids at about 6 months. Never before 4 months.
- 6 months: smooth or mashed textures, or soft finger foods. Finger foods are
  finger-shaped pieces about the size of a small baby carrot (AAP), soft enough to mash
  with gums (squishes easily between your thumb and finger). NEVER round, coin-shaped
  slices of vegetables, fruit, or meat.
- 9 months: thicker, lumpier textures; as the pincer grasp develops, soft small pieces.
- Pieces for infants and young children: no larger than 1/2 inch (AAP).
- Cook hard fruits and vegetables (e.g. carrot, apple) until they mash easily with a fork.
- Remove all fat, skin, and bones from poultry, meat, and fish. Shredded or ground meat
  works well. Do not offer tough or large chunks of meat.
- Remove seeds and hard pits from fruit.
- Cylindrical foods (sausage, string cheese, baby carrots): short, thin strips, never rounds.
- Small round foods (grapes, cherries, berries, cherry tomatoes): cut into small pieces
  (quarter lengthwise); flattening/smashing soft berries is fine for young babies.
  AAP: keep round, firm foods fully chopped until at least age 4.
- Whole grain kernels (wheat berries, barley, etc.): cook and finely grind or mash.

### CDC choking-hazard list (never recommend these forms)

Fruits/vegetables: whole corn kernels (cooked or raw); uncut cherry/grape tomatoes;
pieces of hard raw vegetables or fruit (raw carrot, raw apple); whole pieces of canned
fruit; uncut grapes, berries, cherries, or melon balls; uncooked dried fruit or vegetables
(e.g. raisins).
Proteins: whole or chopped nuts and seeds; chunks or spoonfuls of nut/seed butters; tough
or large chunks of meat; hot dogs, meat sticks, sausages; large chunks of cheese, especially
string cheese; bones in meat or fish; whole beans.
Grains: cookies, granola bars; chips, pretzels, popcorn; crackers or breads with seeds,
nut pieces, or whole grain kernels; whole cooked grain kernels; plain wheat germ.
Sweets: hard/round candy, jelly beans, caramels, gummies, fruit snacks, gum, marshmallows.

Raw hard produce: offer it cooked soft, or finely grated raw. Do not suggest raw chunks or
sticks for children under 4. Beans: mash, or flatten each bean, never whole.
Nut and seed butters: thin them (mix into puree/yogurt/cereal, or thin with breast milk,
formula, or water), or spread very thinly on toast strips. Never chunks or spoonfuls.
Whole or chopped nuts: never before age 4 (AAP). Use finely ground nuts mixed into food.
Seeds (chia, hemp, flax): finely ground, or (chia) fully soaked into a gel and mixed into wet food.

## Foods to avoid or limit (CDC, AAP)

- Honey: not before 12 months (botulism), in any form, including mixed into food.
- Cow's milk as a drink: not before 12 months (also soy/goat milk drinks). Yogurt and
  cheese, and milk used in cooking, are fine before 12 months. After 12 months, AAP says no
  more than 16-24 oz of milk a day. Do NOT state a whole vs low-fat recommendation.
- Juice: none before 12 months. Prefer whole fruit.
- No added sugars before 24 months (e.g. flavored yogurt, cookies). No sweetened drinks.
- Limit salt: choose low-sodium or no-salt-added canned foods; rinse canned beans; avoid
  processed meats (lunch meat, ham, sausages, hot dogs). Lower-sodium cheeses are better.
- Unpasteurized milk, yogurt, cheese, and juice: never.
- Caffeine (tea, coffee, soda): avoid before 24 months.
- Fish: only FDA/EPA "Best Choices" or "Good Choices". Never king mackerel, marlin, orange
  roughy, shark, swordfish, tilefish (Gulf of Mexico), or bigeye tuna. For ages 1-3, a
  serving is about 1 oz, about 2 servings a week from Best Choices. Canned light tuna
  (incl. skipjack) is a Best Choice; albacore/white and yellowfin tuna are Good Choices (1
  serving a week). The FDA page has no serving guidance for under-1s; say "small amounts".
- Rice (arsenic, FDA): fine as part of a varied diet; do not make rice cereal the only or
  first cereal; offer oat, barley, multigrain. Cooking rice in excess water (6-10 parts
  water to 1 part rice) and draining cuts inorganic arsenic about 40-60% (but also some
  nutrients). Rinsing has little effect.
- Eggs: serve fully cooked (no runny yolk or white).
- Cook meat, poultry, fish, shellfish, and eggs thoroughly.

## Allergens (AAP)

- No benefit to delaying allergenic foods. Introduce them around 6 months once baby has
  handled a few first foods, in small amounts, then increase gradually.
- Keep each one in the diet routinely in age-appropriate portions once tolerated. AAP gives
  examples (about 2 tsp peanut butter thinned; about 1/3 of a well-cooked egg) but no set
  weekly count. Do not invent a frequency; say "keep offering it regularly".
- Babies with severe, persistent eczema, or who have had an immediate allergic reaction to
  any food (especially egg), are high risk for peanut allergy: talk to the pediatrician
  first about how and when to introduce allergenic foods.
- Watch after each new food for rash, vomiting, or diarrhea; stop and call the pediatrician
  if they appear. Severe signs (trouble breathing, swelling of lips/tongue, etc.) need 911.
- Coconut is NOT on the FDA tree nut list anymore (FDA FAQ, 2025). Mark coconut
  `allergens: []` and mention that some children still react to it.
- Interval between new foods: CDC says wait 3-5 days; AAP says at least a day. Don't
  pick one inside food entries.

## Iron

- Iron needs jump at about 6 months: 11 mg/day at 7-12 months, 7 mg/day at 1-3 years (NIH ODS).
- Heme iron (meat, poultry, seafood) is absorbed best. For plant iron (beans, lentils, tofu,
  leafy greens, fortified infant cereal), pair with a vitamin C food (CDC).
- Mark `ironRich: true` only for meaningfully iron-rich foods: red meat, dark poultry meat,
  liver, sardines, beans/lentils/chickpeas, tofu, iron-fortified infant cereal, cooked
  spinach/kale, egg is NOT iron-rich for this purpose. When unsure, false.

## Liver

Very high in vitamin A. Say: serve small amounts, not daily, and ask your pediatrician how
often. Do not give a specific number.

## Master food id list (100)

Fruits & other: apple, apricot, avocado, banana, blackberry, blueberry, cantaloupe, cherry,
coconut, date, grape, kiwi, mango, orange, papaya, peach, pear, pineapple, plum, prune,
raspberry, strawberry, watermelon, hummus, honey

Vegetables: asparagus, beet, bell-pepper, broccoli, brussels-sprouts, butternut-squash,
cabbage, carrot, cauliflower, celery, corn, cucumber, eggplant, green-beans, kale, mushroom,
okra, onion, parsnip, peas, potato, pumpkin, spinach, sweet-potato, tomato, zucchini

Grains & proteins: infant-cereal, oats, rice, quinoa, barley, millet, bread, pasta,
couscous, corn-tortilla, polenta, beef, chicken, turkey, pork, lamb, chicken-liver, egg,
tofu, edamame, black-beans, chickpeas, lentils, kidney-beans, white-beans, split-peas

Dairy, seafood, nuts & seeds: yogurt, cheddar-cheese, cottage-cheese, ricotta, cows-milk,
butter, salmon, cod, sardine, canned-light-tuna, tilapia, trout, shrimp, crab,
peanut-butter, almond-butter, cashew-butter, walnut, tahini, sunflower-seed-butter,
chia-seeds, hemp-seeds, flaxseed

Notes for specific ids: `infant-cereal` = iron-fortified infant cereal (oat, barley,
multigrain). `bread` = wheat bread/toast without seeds or whole kernels. `pasta` = wheat
pasta. `hummus` = chickpeas + tahini (sesame), low-salt. `cows-milk` = whole milk as a drink
(minAgeMonths 12; note cooking use before 12 months is fine). `honey` = minAgeMonths 12.
`walnut` = finely ground walnuts (tree nut). `canned-light-tuna` = canned light/skipjack.
