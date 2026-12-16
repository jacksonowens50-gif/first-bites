import { ALLERGEN_EMOJI, ALLERGEN_LABELS } from '../data/foods'
import type { Allergen, ChokingRisk } from '../data/types'

export function AllergenBadge({ a }: { a: Allergen }) {
  return (
    <span className="badge badge-allergen" title={`Common allergen: ${ALLERGEN_LABELS[a]}`}>
      {ALLERGEN_EMOJI[a]} {ALLERGEN_LABELS[a]}
    </span>
  )
}

export function IronBadge() {
  return <span className="badge badge-iron">Iron-rich</span>
}

const RISK_LABEL: Record<ChokingRisk, string> = {
  low: 'Low choking risk',
  moderate: 'Moderate choking risk',
  high: 'High choking risk',
}

export function ChokingBadge({ risk, short }: { risk: ChokingRisk; short?: boolean }) {
  return (
    <span className={`badge badge-choke-${risk}`} title={RISK_LABEL[risk]}>
      {short ? `Choking: ${risk}` : RISK_LABEL[risk]}
    </span>
  )
}
