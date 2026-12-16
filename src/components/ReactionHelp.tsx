import { SOURCES } from '../data/sources'

/** Severe-reaction signs and actions, from AAP's Anaphylaxis page (updated Oct 8, 2026). */
export function SevereReactionCallout({ compact }: { compact?: boolean }) {
  return (
    <div className="callout danger small">
      <strong>Severe reaction? Call 911.</strong> Signs include trouble breathing, wheezing or coughing, swelling of the lips or tongue, trouble
      swallowing or hoarseness, pale or bluish skin, vomiting or diarrhea with other symptoms, and, in babies, sudden drooling, unusual sleepiness,
      or inconsolable crying. If epinephrine has been prescribed, give it right away, then call 911.
      {!compact && (
        <>
          {' '}
          <a href={SOURCES['aap-anaphylaxis'].url} target="_blank" rel="noreferrer">
            AAP: Anaphylaxis
          </a>
        </>
      )}
    </div>
  )
}

export function MildReactionNote() {
  return (
    <p className="small">
      <strong>Milder signs</strong> after a new food, such as rash, vomiting, or diarrhea: stop offering that food and call your pediatrician before
      trying it again (
      <a href={SOURCES['aap-allergens'].url} target="_blank" rel="noreferrer">
        AAP
      </a>
      ).
    </p>
  )
}
