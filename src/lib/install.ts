import { useSyncExternalStore } from 'react'

// Works out whether First Bites is running from the home screen, which phone and browser
// it is on, and (on Android Chrome) holds the browser's install prompt so a button can show it.

export type Platform =
  | 'ios-safari' // iPhone or iPad in Safari: Share, then Add to Home Screen
  | 'ios-other' // iPhone or iPad in another browser or an app's built-in browser: open in Safari first
  | 'android' // Android in Chrome or another full browser
  | 'android-inapp' // Android inside an app's built-in browser: open in Chrome first
  | 'other' // computer

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export function isInstalled(): boolean {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: fullscreen)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  )
}

export function detectPlatform(): Platform {
  const ua = navigator.userAgent
  // iPadOS reports itself as a Mac, so a Mac with a touch screen is an iPad.
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)
  const inApp = /FBAN|FBAV|FB_IAB|Instagram|Line\/|GSA\/|Snapchat|LinkedInApp|Pinterest/i.test(ua)
  if (ios) return inApp || /CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo/i.test(ua) ? 'ios-other' : 'ios-safari'
  if (/Android/i.test(ua)) return inApp || /; wv\)/.test(ua) ? 'android-inapp' : 'android'
  return 'other'
}

// Chrome can fire beforeinstallprompt before React mounts, so listen from module load.
let deferred: BeforeInstallPromptEvent | null = null
let installedNow = false
let version = 0
const listeners = new Set<() => void>()
const notify = () => {
  version++
  listeners.forEach((l) => l())
}

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault() // show our own Install button instead of Chrome's small bar
  deferred = e as BeforeInstallPromptEvent
  notify()
})
window.addEventListener('appinstalled', () => {
  deferred = null
  installedNow = true
  notify()
})

export function useInstallPrompt() {
  useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => version,
  )
  return {
    canPrompt: deferred !== null,
    installedNow,
    prompt: async () => {
      const e = deferred
      if (!e) return
      deferred = null
      await e.prompt()
      await e.userChoice
      notify()
    },
  }
}

const DISMISS_KEY = 'first-bites:install-dismissed'
const DISMISS_DAYS = 7

export function bannerDismissed(): boolean {
  try {
    const at = Number(localStorage.getItem(DISMISS_KEY))
    return at > 0 && Date.now() - at < DISMISS_DAYS * 24 * 60 * 60 * 1000
  } catch {
    return false
  }
}

export function dismissBanner() {
  try {
    localStorage.setItem(DISMISS_KEY, String(Date.now()))
  } catch {
    // Storage full or blocked: the banner just comes back next time.
  }
}

export function appUrl(): string {
  return location.origin + location.pathname
}
