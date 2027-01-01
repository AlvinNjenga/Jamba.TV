import { useEffect, useState } from 'react'

type LiveStatus = { videoId: string; expiresAt: number }

const endpoint = `${import.meta.env.BASE_URL}live-status.json`
const refreshInterval = 5 * 60 * 1000

export function useYouTubeLive(enabled: boolean) {
  const [status, setStatus] = useState<LiveStatus>()
  const [checked, setChecked] = useState(false)

  useEffect(() => {
    if (!enabled) return
    const controller = new AbortController()
    let next: number | undefined

    async function refresh() {
      window.clearTimeout(next)
      try {
        const response = await fetch(`${endpoint}?slot=${Math.floor(Date.now() / refreshInterval)}`, {
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(8000)]),
        })
        if (!response.ok) return
        const result = await response.json() as Partial<LiveStatus> | null
        const { videoId, expiresAt } = result ?? {}
        if (controller.signal.aborted) return
        setStatus(typeof videoId === 'string' && /^[A-Za-z0-9_-]{11}$/.test(videoId) &&
          typeof expiresAt === 'number' && Number.isFinite(expiresAt) && expiresAt > Date.now()
          ? { videoId, expiresAt } : undefined)
      } catch {
        // A previously verified broadcast can continue until its status expires.
      } finally {
        if (!controller.signal.aborted) {
          setChecked(true)
          const delay = refreshInterval - (Date.now() % refreshInterval)
          next = window.setTimeout(refresh, delay)
        }
      }
    }

    void refresh()
    return () => {
      controller.abort()
      window.clearTimeout(next)
    }
  }, [enabled])

  useEffect(() => {
    if (!status) return
    const expiration = window.setTimeout(() => setStatus(current => current === status ? undefined : current),
      Math.max(0, status.expiresAt - Date.now()))
    return () => window.clearTimeout(expiration)
  }, [status])

  return {
    checking: enabled && !checked,
    videoId: enabled && status && status.expiresAt > Date.now() ? status.videoId : undefined,
  }
}
