import { useEffect, useRef, useState } from 'react'
import { Volume2 } from 'lucide-react'

type Player = { destroy: () => void; mute: () => void; unMute: () => void; playVideo: () => void }
type PlayerApi = { Player: new (frame: HTMLIFrameElement, options: {
  events: {
    onReady: (event: { target: Player }) => void
    onError: () => void
    onAutoplayBlocked: () => void
    onStateChange: (event: { data: number }) => void
  }
}) => Player }

const youtube = window as Window & { YT?: PlayerApi; onYouTubeIframeAPIReady?: () => void }
let apiRequest: Promise<PlayerApi> | undefined

function loadPlayerApi() {
  if (youtube.YT?.Player) return Promise.resolve(youtube.YT)
  if (!apiRequest) {
    apiRequest = new Promise<PlayerApi>((resolve, reject) => {
      const script = document.createElement('script')
      const previous = youtube.onYouTubeIframeAPIReady
      const timeout = window.setTimeout(fail, 10000)
      function cleanup() {
        window.clearTimeout(timeout)
        if (youtube.onYouTubeIframeAPIReady === ready) youtube.onYouTubeIframeAPIReady = previous
      }
      function fail() {
        cleanup()
        script.remove()
        reject(new Error('YouTube player API unavailable'))
      }
      function ready() {
        if (!youtube.YT?.Player) { fail(); return }
        cleanup()
        resolve(youtube.YT)
        previous?.()
      }
      youtube.onYouTubeIframeAPIReady = ready
      script.src = 'https://www.youtube.com/iframe_api'
      script.onerror = fail
      document.head.append(script)
    }).catch(error => {
      apiRequest = undefined
      throw error
    })
  }
  return apiRequest
}

export function YouTubeLivePlayer({ source, onPlaying, onUnavailable }: {
  source: string
  onPlaying: (playing: boolean) => void
  onUnavailable: () => void
}) {
  const container = useRef<HTMLDivElement>(null)
  const player = useRef<Player>(null)
  const [showSound, setShowSound] = useState(false)

  useEffect(() => {
    const host = container.current
    if (!host) return
    const frame = document.createElement('iframe')
    const url = new URL(source)
    url.searchParams.set('enablejsapi', '1')
    url.searchParams.set('origin', window.location.origin)
    url.searchParams.set('playsinline', '1')
    frame.src = url.href
    frame.title = 'Jamba TV – YouTube Live'
    frame.referrerPolicy = 'strict-origin-when-cross-origin'
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'

    let disposed = false
    let startedMuted = false
    let stopAutoplay: (() => void) | undefined
    let retryMuted: (() => void) | undefined
    const fail = () => { if (!disposed) onUnavailable() }
    const timeout = window.setTimeout(fail, 15000)
    loadPlayerApi().then(api => {
      if (disposed) return
      host.append(frame)
      player.current = new api.Player(frame, {
        events: {
          onReady: ({ target }) => {
            if (disposed) return
            window.clearTimeout(timeout)
            let mostlyVisible = false
            let pendingPlayback: 'sound' | 'muted' | undefined = 'sound'
            const startPlayback = () => {
              if (!stopAutoplay || !pendingPlayback || !mostlyVisible || document.visibilityState !== 'visible') return
              const playback = pendingPlayback
              pendingPlayback = undefined
              if (playback === 'sound') {
                retryMuted = () => {
                  retryMuted = undefined
                  pendingPlayback = 'muted'
                  startPlayback()
                }
                target.unMute()
              } else {
                stopAutoplay()
                startedMuted = true
                target.mute()
              }
              target.playVideo()
            }
            const observer = new IntersectionObserver(([entry]) => {
              mostlyVisible = entry.intersectionRatio >= 0.51
              startPlayback()
            }, { threshold: 0.51 })
            stopAutoplay = () => {
              observer.disconnect()
              document.removeEventListener('visibilitychange', startPlayback)
              stopAutoplay = undefined
              retryMuted = undefined
            }
            observer.observe(frame)
            document.addEventListener('visibilitychange', startPlayback)
          },
          onError: fail,
          onAutoplayBlocked: () => retryMuted?.(),
          onStateChange: ({ data }) => {
            if (disposed) return
            if (data === 1) {
              stopAutoplay?.()
              onPlaying(true)
              if (startedMuted) {
                startedMuted = false
                setShowSound(true)
              }
            }
            if (data === 0) fail()
          },
        },
      })
    }).catch(fail)

    return () => {
      disposed = true
      window.clearTimeout(timeout)
      stopAutoplay?.()
      player.current?.destroy()
      player.current = null
      frame.remove()
    }
  }, [source, onPlaying, onUnavailable])

  return <>
    {showSound && <button className="button primary player-sound" type="button" lang="en" onClick={() => {
      player.current?.unMute()
      setShowSound(false)
    }}><Volume2 size={18} aria-hidden="true" /> Turn on sound</button>}
    <div className="player-frame" ref={container} />
  </>
}
