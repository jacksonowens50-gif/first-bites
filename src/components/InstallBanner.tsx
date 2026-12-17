import { useState } from 'react'
import { appUrl, bannerDismissed, detectPlatform, dismissBanner, isInstalled, useInstallPrompt } from '../lib/install'
import { href } from '../lib/router'
import { useStore } from '../store'

// iOS-style Share glyph: a square with an arrow pointing up.
function ShareIcon() {
  return (
    <svg
      className="share-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      role="img"
      aria-label="Share"
    >
      <path d="M8 9H6a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V10a1 1 0 0 0-1-1h-2" />
      <path d="M12 15V3M8 7l4-4 4 4" />
    </svg>
  )
}

/**
 * How to add First Bites to the home screen, for the phone and browser it's open in.
 * `banner` sits on Home, hides once installed or on a computer, and can be put off for a week.
 * `settings` is the Settings card, which always shows.
 */
export function InstallBanner({ variant }: { variant: 'banner' | 'settings' }) {
  const { data } = useStore()
  const { canPrompt, installedNow, prompt } = useInstallPrompt()
  const [hidden, setHidden] = useState(() => variant === 'banner' && bannerDismissed())
  const [copied, setCopied] = useState<boolean | null>(null)
  const platform = detectPlatform()
  const banner = variant === 'banner'

  if (isInstalled()) {
    return banner ? null : (
      <section className="card">
        <h2>Install on your phone</h2>
        <p className="small">✅ Installed. You're using First Bites from your home screen.</p>
      </section>
    )
  }
  if (banner && (hidden || platform === 'other')) return null

  const hasData = data.entries.length > 0 || data.baby.name !== '' || data.baby.birthDate !== null

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(appUrl())
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }
  const linkBox = (
    <>
      <code className="url">{appUrl()}</code>
      <div className="row gap">
        <button className="btn" onClick={copyLink}>
          Copy link
        </button>
        {copied === true && <span className="small">Copied</span>}
        {copied === false && <span className="small">Couldn't copy. Press and hold the link above instead.</span>}
      </div>
    </>
  )

  let body
  if (installedNow) {
    body = <p>✅ Installed. Open First Bites from the new icon on your home screen.</p>
  } else if (platform === 'ios-safari') {
    body = (
      <>
        <ol className="steps">
          <li>
            Tap the Share button <ShareIcon /> (a square with an arrow). Don't see it? Tap <strong>⋯</strong> first.
          </li>
          <li>
            Scroll down and tap <strong>Add to Home Screen</strong>.
          </li>
          <li>
            Leave <strong>Open as Web App</strong> on if you see it, then tap <strong>Add</strong>.
          </li>
          <li>Open First Bites from the new icon.</li>
        </ol>
        <p className="small muted">On iPhone, the icon and this Safari tab keep separate logs, so use the icon from now on.</p>
        {hasData && (
          <p className="small">
            You've already added info here. To bring it along, {banner ? <a href={href('/settings')}>export a backup</a> : 'export a backup below'}{' '}
            first, then tap Restore in Settings inside the installed app.
          </p>
        )}
      </>
    )
  } else if (platform === 'ios-other') {
    body = (
      <>
        <p>
          To install, open this page in <strong>Safari</strong>: copy the link, paste it into Safari's address bar, then follow the steps that show up
          there.
        </p>
        {linkBox}
      </>
    )
  } else if (platform === 'android' && canPrompt) {
    body = (
      <>
        <p>It opens like an app, full screen, and works offline.</p>
        <button className="btn primary" onClick={prompt}>
          Install app
        </button>
      </>
    )
  } else if (platform === 'android') {
    body = (
      <ol className="steps">
        <li>
          Tap the <strong>⋮</strong> menu in the top-right corner.
        </li>
        <li>
          Tap <strong>Add to Home screen</strong> or <strong>Install app</strong>.
        </li>
        <li>
          Choose <strong>Install</strong>, not "Create shortcut".
        </li>
        <li>Open First Bites from the new icon.</li>
      </ol>
    )
  } else if (platform === 'android-inapp') {
    body = (
      <>
        <p>
          This page is open inside another app. To install, open it in <strong>Chrome</strong>: tap that app's menu (⋮ or ⋯) and choose{' '}
          <strong>Open in Chrome</strong> or <strong>Open in browser</strong>. Or copy the link and paste it into Chrome.
        </p>
        {linkBox}
      </>
    )
  } else {
    body = (
      <>
        <p className="small">Open this link on your phone, then follow the steps that show up there to add First Bites to the home screen.</p>
        {linkBox}
      </>
    )
  }

  if (!banner) {
    return (
      <section className="card">
        <h2>Install on your phone</h2>
        {body}
      </section>
    )
  }
  return (
    <section className="install" aria-label="Install First Bites">
      <h2>📲 Add First Bites to your home screen</h2>
      {body}
      <div>
        <button
          className="link-btn small"
          onClick={() => {
            dismissBanner()
            setHidden(true)
          }}
        >
          Not now
        </button>
      </div>
    </section>
  )
}
