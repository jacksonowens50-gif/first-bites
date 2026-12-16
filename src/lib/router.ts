import { useEffect, useState } from 'react'

// A tiny hash router: "#/foods/avocado" -> ["foods", "avocado"].
// Hash routes work on any static host and keep the phone's back button working.

function parse(): string[] {
  return window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent)
}

export function useRoute(): string[] {
  const [route, setRoute] = useState(parse)
  useEffect(() => {
    const on = () => {
      setRoute(parse())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return route
}

export function go(path: string): void {
  window.location.hash = path.startsWith('/') ? path : `/${path}`
}

export function href(path: string): string {
  return `#${path.startsWith('/') ? path : `/${path}`}`
}
