import { useEffect, useRef, useState } from 'react'
import { RefreshCw, Volume2 } from 'lucide-react'

const origin = 'https://meshcast.io'

export function MeshcastPlayer({ source, onPlaying }: {
  source: string
  onPlaying: (playing: boolean) => void
}) {
  const frame = useRef<HTMLIFrameElement>(null)
  const [attempt, setAttempt] = useState(0)
  const [waiting, setWaiting] = useState(true)
  const [showSound, setShowSound] = useState(true)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => setWaiting(false), 10000)
    function receive(event: MessageEvent) {
      if (event.origin !== origin || event.source !== frame.current?.contentWindow ||
          event.data?.action !== 'video-loaded') return
      window.clearTimeout(timer)
      setReady(true)
      onPlaying(true)
    }
    window.addEventListener('message', receive)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('message', receive)
    }
  }, [attempt, onPlaying])

  function retry() {
    onPlaying(false)
    setReady(false)
    setShowSound(true)
    setWaiting(true)
    setAttempt(value => value + 1)
  }

  if (!source) return <p role="status">Video ndĩrĩ ho rĩu.</p>
  // Meshcast signals video-loaded after play() succeeds. Start muted for autoplay.
  const viewer = new URL(source)
  viewer.searchParams.set('muted', '1')

  return <>
    <div className="player-frame">
      <iframe key={attempt} ref={frame} src={viewer.href} title="Jamba TV – Meshcast"
        aria-hidden={!ready} tabIndex={ready ? 0 : -1}
        allow="autoplay; picture-in-picture; fullscreen" />
      {!ready && <div className="broadcast-slate">
        <img src={`${import.meta.env.BASE_URL}media/logo.jpg`} alt="Jamba TV" />
        <div role="status">
          <strong>{waiting ? 'Terera video ĩambĩrĩrie…' : 'Tabarĩra ndĩrĩ ho rĩu.'}</strong>
          {!waiting && <p>Geria ríngí eterera hanini.</p>}
        </div>
      </div>}
    </div>
    <div className="player-tools">
      {ready && showSound && <button type="button" className="player-retry" onClick={() => {
        frame.current?.contentWindow?.postMessage({ speaker: false }, origin)
        setShowSound(false)
      }}><Volume2 size={17} aria-hidden="true" /> Ĩgũra mũgambo</button>}
      <button className="player-retry" type="button" onClick={retry}>
        <RefreshCw size={15} aria-hidden="true" /> Geragia rĩngĩ
      </button>
    </div>
  </>
}
