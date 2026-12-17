import { useEffect, useRef, useState } from 'react'
import { InstallBanner } from '../components/InstallBanner'
import { ALLERGEN_LABELS } from '../data/foods'
import { SOURCES } from '../data/sources'
import { ALLERGENS, type Allergen } from '../data/types'
import { relativeDay, todayISO } from '../lib/dates'
import { DEFAULT_DATA, newId, normalize, useStore } from '../store'

export function Settings() {
  const { data, update, replaceAll } = useStore()
  const fileRef = useRef<HTMLInputElement>(null)
  const [persisted, setPersisted] = useState<boolean | null>(null)
  const [msg, setMsg] = useState<string | null>(null)
  const [custom, setCustom] = useState<{ name: string; emoji: string; allergens: Allergen[] }>({ name: '', emoji: '🍽️', allergens: [] })

  useEffect(() => {
    navigator.storage?.persisted?.().then(setPersisted).catch(() => setPersisted(null))
  }, [])

  const exportData = async () => {
    const json = JSON.stringify(data, null, 2)
    const name = `first-bites-backup-${todayISO()}.json`
    const file = new File([json], name, { type: 'application/json' })
    try {
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: 'First Bites backup' })
      } else {
        const url = URL.createObjectURL(file)
        const a = document.createElement('a')
        a.href = url
        a.download = name
        a.click()
        setTimeout(() => URL.revokeObjectURL(url), 1000)
      }
      update((d) => ({ ...d, settings: { ...d.settings, lastBackupAt: todayISO() } }))
      setMsg('Backup created.')
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setMsg(`Backup failed: ${(e as Error).message}`)
    }
  }

  const importData = async (f: File) => {
    try {
      const parsed = normalize(JSON.parse(await f.text()))
      if (!confirm(`Replace everything on this device with this backup (${parsed.entries.length} log entries)?`)) return
      replaceAll(parsed)
      setMsg(`Restored ${parsed.entries.length} entries.`)
    } catch (e) {
      setMsg(`Couldn't read that file: ${(e as Error).message}`)
    }
  }

  const addCustom = () => {
    const name = custom.name.trim()
    if (!name) return
    update((d) => ({
      ...d,
      customFoods: [...d.customFoods, { id: `custom:${newId()}`, name, emoji: custom.emoji.trim() || '🍽️', allergens: custom.allergens }],
    }))
    setCustom({ name: '', emoji: '🍽️', allergens: [] })
  }

  return (
    <div className="page">
      <header className="page-head">
        <h1>Settings</h1>
      </header>

      <section className="card">
        <h2>Baby</h2>
        <label className="field">
          <span>Name</span>
          <input type="text" value={data.baby.name} onChange={(e) => update((d) => ({ ...d, baby: { ...d.baby, name: e.target.value } }))} />
        </label>
        <label className="field">
          <span>Birthday</span>
          <input
            type="date"
            max={todayISO()}
            value={data.baby.birthDate ?? ''}
            onChange={(e) => update((d) => ({ ...d, baby: { ...d.baby, birthDate: e.target.value || null } }))}
          />
        </label>
      </section>

      <section className="card">
        <h2>Goals & reminders</h2>
        <label className="field">
          <span>Foods goal</span>
          <input
            type="number"
            min={10}
            max={500}
            value={data.settings.goal}
            onChange={(e) => update((d) => ({ ...d, settings: { ...d.settings, goal: Math.max(1, Number(e.target.value) || 100) } }))}
          />
        </label>
        <label className="field">
          <span>Remind me to re-offer an allergen after (days)</span>
          <input
            type="number"
            min={1}
            max={60}
            value={data.settings.allergenReminderDays}
            onChange={(e) =>
              update((d) => ({ ...d, settings: { ...d.settings, allergenReminderDays: Math.max(1, Number(e.target.value) || 7) } }))
            }
          />
        </label>
        <p className="muted small">AAP says to keep allergens in the diet regularly but doesn't give a number. Ask your pediatrician what fits your baby.</p>
      </section>

      <section className="card">
        <h2>Your own foods</h2>
        <p className="muted small">Add foods that aren't in the guide so you can log them. They count toward your goal.</p>
        <div className="row gap">
          <input className="emoji-input" aria-label="Emoji" value={custom.emoji} onChange={(e) => setCustom({ ...custom, emoji: e.target.value })} />
          <input className="grow" type="text" placeholder="Food name" value={custom.name} onChange={(e) => setCustom({ ...custom, name: e.target.value })} />
        </div>
        <div className="chips">
          <span className="muted small">Contains:</span>
          {ALLERGENS.map((a) => (
            <button
              key={a}
              className={`chip ${custom.allergens.includes(a) ? 'on' : ''}`}
              onClick={() =>
                setCustom({ ...custom, allergens: custom.allergens.includes(a) ? custom.allergens.filter((x) => x !== a) : [...custom.allergens, a] })
              }
            >
              {ALLERGEN_LABELS[a]}
            </button>
          ))}
        </div>
        <button className="btn" onClick={addCustom} disabled={!custom.name.trim()}>
          Add food
        </button>
        {data.customFoods.length > 0 && (
          <ul className="plain-list">
            {data.customFoods.map((c) => (
              <li key={c.id} className="row between">
                <span>
                  {c.emoji} {c.name}
                  {c.allergens.length > 0 && <span className="muted small"> · {c.allergens.map((a) => ALLERGEN_LABELS[a]).join(', ')}</span>}
                </span>
                <button
                  className="link-btn danger-text"
                  onClick={() => {
                    const used = data.entries.some((e) => e.foodId === c.id)
                    if (confirm(used ? `${c.name} is in your log. Remove it and its log entries?` : `Remove ${c.name}?`))
                      update((d) => ({ ...d, customFoods: d.customFoods.filter((x) => x.id !== c.id), entries: d.entries.filter((e) => e.foodId !== c.id) }))
                  }}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <InstallBanner variant="settings" />

      <section className="card">
        <h2>Backup</h2>
        <p className="small">
          Everything is saved only on this device, in this browser. Clearing browser data or deleting the app erases it, so export a backup now and then
          (for example, to Files, iCloud Drive, or Google Drive).
        </p>
        <p className="muted small">
          Last backup: {data.settings.lastBackupAt ? relativeDay(data.settings.lastBackupAt) : 'never'}
          {persisted !== null && ` · Protected storage: ${persisted ? 'yes' : 'not granted (add the app to your home screen)'}`}
        </p>
        <div className="row gap">
          <button className="btn primary" onClick={exportData}>
            Export backup
          </button>
          <button className="btn" onClick={() => fileRef.current?.click()}>
            Restore…
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) importData(f)
              e.target.value = ''
            }}
          />
        </div>
        {msg && <p className="small">{msg}</p>}
      </section>

      <section className="card">
        <h2>About</h2>
        <p className="small">
          First Bites is a free, personal app. Food guidance is written for this app from the public health sources below, as of December 2026. It is
          general information, not medical advice: talk with your pediatrician about your baby, especially if they have eczema, food allergies, or trouble
          eating. Not affiliated with any commercial baby-feeding app.
        </p>
        <h3>Sources</h3>
        <ul className="small">
          {Object.values(SOURCES).map((s) => (
            <li key={s.id}>
              <a href={s.url} target="_blank" rel="noreferrer">
                {s.org}: {s.title}
              </a>{' '}
              <span className="muted">({s.updated})</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="card">
        <h2>Reset</h2>
        <button
          className="btn danger"
          onClick={() => {
            if (confirm('Erase all logs, foods, and settings on this device? This cannot be undone.') && confirm('Really erase everything?')) {
              replaceAll({ ...DEFAULT_DATA, settings: { ...DEFAULT_DATA.settings, disclaimerAccepted: true } })
            }
          }}
        >
          Erase all data
        </button>
      </section>
    </div>
  )
}
