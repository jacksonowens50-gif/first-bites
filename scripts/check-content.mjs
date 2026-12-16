// Validate the food guide and meal ideas, and list sentences that mention known
// choking or age hazards so a person can review them.
//
//   node scripts/check-content.mjs          # validate + print hazard review list
//   node scripts/check-content.mjs --quiet  # validate only
//
// Exits non-zero on schema errors. The hazard list is for human review, not a failure.

import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const quiet = process.argv.includes('--quiet')
const read = (p) => JSON.parse(readFileSync(join(root, p), 'utf8'))

const files = ['fruits', 'vegetables', 'grains-proteins', 'dairy-seafood-nuts'].map((f) => `src/data/foods/${f}.json`)
const foods = files.flatMap((f) => read(f).map((x) => ({ ...x, _file: f })))
const meals = read('src/data/meals.json')

const sourcesTs = readFileSync(join(root, 'src/data/sources.ts'), 'utf8')
const SOURCE_IDS = new Set([...sourcesTs.matchAll(/^\s{2}'([a-z-]+)': \{/gm)].map((m) => m[1]))
const ALLERGENS = new Set(['milk', 'egg', 'peanut', 'tree-nut', 'wheat', 'soy', 'fish', 'shellfish', 'sesame'])
const CATEGORIES = new Set(['fruit', 'vegetable', 'grain', 'meat', 'egg-soy', 'legume', 'dairy', 'seafood', 'nut-seed', 'other'])
const SERVE_AGES = [6, 9, 12, 18, 24]

const errors = []
const err = (where, msg) => errors.push(`${where}: ${msg}`)
const ids = new Set()

for (const f of foods) {
  const w = `${f._file} ${f.id}`
  if (ids.has(f.id)) err(w, 'duplicate id')
  ids.add(f.id)
  for (const k of ['id', 'name', 'emoji', 'summary', 'choking', 'nutrition']) if (typeof f[k] !== 'string' || !f[k].trim()) err(w, `missing ${k}`)
  if (!CATEGORIES.has(f.category)) err(w, `bad category ${f.category}`)
  if (![6, 12].includes(f.minAgeMonths)) err(w, `bad minAgeMonths ${f.minAgeMonths}`)
  if (!Array.isArray(f.allergens) || f.allergens.some((a) => !ALLERGENS.has(a))) err(w, `bad allergens ${f.allergens}`)
  if (f.allergens?.length && !f.allergyNotes) err(w, 'allergens without allergyNotes')
  if (typeof f.ironRich !== 'boolean') err(w, 'ironRich not boolean')
  if (!['low', 'moderate', 'high'].includes(f.chokingRisk)) err(w, `bad chokingRisk ${f.chokingRisk}`)
  if (!Array.isArray(f.serve) || f.serve.length < 2 || f.serve.length > 4) err(w, 'serve needs 2-4 steps')
  else {
    let prev = 0
    for (const s of f.serve) {
      if (!SERVE_AGES.includes(s.age) || s.age <= prev) err(w, `serve ages must ascend from ${SERVE_AGES}`)
      if (typeof s.how !== 'string' || !s.how.trim()) err(w, 'empty serve.how')
      prev = s.age
    }
    if (f.serve[0].age < f.minAgeMonths) err(w, `first serve step (${f.serve[0].age}) is before minAgeMonths (${f.minAgeMonths})`)
  }
  if (!Array.isArray(f.pairsWith)) err(w, 'pairsWith missing')
  if (!Array.isArray(f.sources) || !f.sources.length) err(w, 'sources missing')
  else for (const s of f.sources) if (!SOURCE_IDS.has(s)) err(w, `unknown source ${s}`)
  if (f.tips !== undefined && !Array.isArray(f.tips)) err(w, 'tips must be an array')
}
for (const f of foods) for (const p of f.pairsWith ?? []) if (!ids.has(p)) err(`${f.id}`, `pairsWith unknown id ${p}`)

const mealIds = new Set()
for (const m of meals) {
  const w = `meals ${m.id}`
  if (mealIds.has(m.id)) err(w, 'duplicate id')
  mealIds.add(m.id)
  if (![6, 9, 12, 18].includes(m.minAgeMonths)) err(w, `bad minAgeMonths ${m.minAgeMonths}`)
  if (!Array.isArray(m.foods) || m.foods.length < 1) err(w, 'no foods')
  for (const id of m.foods ?? []) {
    if (!ids.has(id)) err(w, `unknown food ${id}`)
    const food = foods.find((f) => f.id === id)
    if (food && food.minAgeMonths > m.minAgeMonths) err(w, `${id} is ${food.minAgeMonths}+ months but meal is ${m.minAgeMonths}+`)
  }
  for (const s of m.sources ?? []) if (!SOURCE_IDS.has(s)) err(w, `unknown source ${s}`)
}

console.log(`${foods.length} foods, ${meals.length} meals, ${SOURCE_IDS.size} sources`)
if (errors.length) {
  console.log(`\n${errors.length} error(s):`)
  for (const e of errors) console.log('  -', e)
}

if (!quiet) {
  // Phrases tied to CDC/AAP hazard items. Every hit is printed in context for review.
  const HAZARDS = [
    /\bwhole\b/i,
    /\bround(s|ed)?\b|\bcoins?\b|\bdiscs?\b/i,
    /\braw\b/i,
    /\bspoonfuls?\b|\bchunks?\b|\bcubes?\b/i,
    /\bnuts?\b(?! butter)/i,
    /\bseeds?\b/i,
    /\bhoney\b/i,
    /\bjuice\b/i,
    /\bsalt(ed)?\b|\bsugar\b|\bsweeten/i,
    /\bcow'?s milk\b|\bmilk to drink\b|\bdrink\b/i,
    /\bstick(s)?\b|\bsausage|\bhot dog/i,
    /\bskin\b|\bbones?\b|\bpits?\b/i,
    /\bunpasteur|\braw milk\b|\brunny\b|\bundercook/i,
  ]
  const sentences = (t) => t.split(/(?<=[.!?])\s+/)
  const hits = []
  const scan = (where, text) => {
    for (const s of sentences(text)) if (HAZARDS.some((re) => re.test(s))) hits.push(`${where}: ${s}`)
  }
  for (const f of foods) {
    for (const s of f.serve ?? []) scan(`${f.id} [${s.age}]`, s.how)
    for (const t of f.tips ?? []) scan(`${f.id} [tip]`, t)
  }
  for (const m of meals) scan(`meal ${m.id} [${m.minAgeMonths}]`, m.how)
  console.log(`\n${hits.length} serving sentences mention a hazard word (review each):`)
  for (const h of hits) console.log('  ', h)
}

process.exit(errors.length ? 1 : 0)
