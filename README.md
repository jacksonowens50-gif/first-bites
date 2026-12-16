# First Bites

A free, personal baby-food guide and tracker: a home-made alternative to paid starting-solids apps.
It is a phone web app (PWA): open it in the phone's browser, add it to the home screen, and it works
offline like an app. All data stays on the phone.

## Features

- **Food guide**: 100 common first foods. Each has the earliest age, how to serve it at each stage
  (spoon and finger-food options), choking risk and how to lower it, allergen notes, nutrition,
  pairings, and its sources. Search and filter by type, allergen, iron-rich, tried or not, and
  "OK for my baby's age".
- **Log**: log a meal (several foods at once) with how much they liked each one and any
  reaction. A calendar shows logged days, new-food days, and reaction days. Entries can be edited.
- **100 foods checklist**: progress toward a goal you can change, on Home and in Foods → Checklist.
- **Allergen tracker**: the 9 major US allergens (milk, egg, peanut, tree nuts, wheat, soy, fish,
  shellfish, sesame). It shows not tried, up to date, offer again, or reaction noted, with a
  re-offer reminder interval that you set.
- **Meal ideas**: 30 simple meals. Filter to meals made only of foods your baby has tried, or
  meals with exactly one new food.
- **Backup**: export and restore a JSON file from Settings.

## Content and safety

Food content is original, written for this app from US public guidance (CDC, AAP/HealthyChildren,
FDA/EPA, NIH ODS), read on 2026-12-16. The rules it follows are in
[docs/content-rules.md](docs/content-rules.md) and the sources in
[src/data/sources.ts](src/data/sources.ts). It is general information, not medical advice.

`npm run check:content` validates every food and meal and prints each serving sentence that
mentions a hazard word (whole, raw, round, nuts, honey...) for a person to review. The build
runs the validation part automatically.

## Run it

```bash
npm install
npm run dev        # local dev server
npm run build      # production build into dist/
npm run preview    # serve the built app locally
```

To use it on a phone, `dist/` must be served over HTTPS from any static host. Then open the URL
on the phone and choose "Add to Home Screen".

## Editing content

- Foods: `src/data/foods/*.json` (type `Food` in `src/data/types.ts`).
- Meals: `src/data/meals.json` (type `MealIdea`).
- Then run `npm run check:content`.

## Data and backups

Everything is stored in the browser's localStorage on the device (key `first-bites:v1`).
Clearing site data or deleting the home-screen app erases it, and iOS may clear storage for
sites that go unused for a while, so export a backup from Settings now and then.
