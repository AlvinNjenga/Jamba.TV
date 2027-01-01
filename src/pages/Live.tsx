import { useEffect, useRef, useState } from 'react'
import { Metadata } from '../components/Layout'
import { ProgrammeGrid } from '../components/Cards'
import { broadcast } from '../content/broadcast'
import { MeshcastPlayer } from '../components/MeshcastPlayer'
import { YouTubeLivePlayer } from '../components/YouTubeLivePlayer'
import { useYouTubeLive } from '../content/useYouTubeLive'

function BroadcastPlayer({ onPlaying }: { onPlaying: (playing: boolean) => void }) {
  const player = useRef<HTMLVideoElement>(null)
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const video = player.current
    if (!video) return
    let disposed = false
    let disposeAdapter: (() => void) | undefined
    const markReady = () => setState('ready')
    const markError = () => { setState('error'); onPlaying(false) }
    const markPlaying = () => onPlaying(true)
    const markStopped = () => onPlaying(false)
    video.addEventListener('canplay', markReady)
    video.addEventListener('error', markError)
    video.addEventListener('playing', markPlaying)
    video.addEventListener('ended', markStopped)
    video.addEventListener('emptied', markStopped)
    const timeout = window.setTimeout(() => {
      if (video.readyState < 3) markError()
    }, 20000)

    if (!broadcast.source) markError()
    else if (broadcast.kind === 'mp4' || video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = broadcast.source
      video.load()
    } else {
      void import('hls.js').then(({ default: Hls }) => {
        if (disposed) return
        if (!Hls.isSupported()) { markError(); return }
        const hls = new Hls()
        disposeAdapter = () => hls.destroy()
        hls.on(Hls.Events.ERROR, (_, data) => {
          if (data.fatal) { hls.destroy(); disposeAdapter = undefined; markError() }
        })
        hls.loadSource(broadcast.source)
        hls.attachMedia(video)
      }).catch(() => { if (!disposed) markError() })
    }

    return () => {
      disposed = true
      window.clearTimeout(timeout)
      video.removeEventListener('canplay', markReady)
      video.removeEventListener('error', markError)
      video.removeEventListener('playing', markPlaying)
      video.removeEventListener('ended', markStopped)
      video.removeEventListener('emptied', markStopped)
      disposeAdapter?.()
      video.removeAttribute('src')
      video.load()
    }
  }, [attempt, onPlaying])

  return <div className="player-frame" aria-busy={state === 'loading'}>
    <video ref={player} controls={state !== 'error'} playsInline preload="auto" poster={`${import.meta.env.BASE_URL}media/studio.webp`} aria-label={broadcast.demo ? 'Video ya kũgeria' : 'Tabarĩra ya Jamba TV'} />
    {state === 'loading' && <p className="player-loading" role="status">Terera video ĩambĩrĩrie…</p>}
    {state === 'error' && <div className="player-message">
      <p role="status">Video ndĩrĩ ho rĩu.</p>
      <button className="button outline" type="button" onClick={() => { setState('loading'); setAttempt(attempt + 1) }}>Geragia rĩngĩ</button>
    </div>}
  </div>
}

export function Live() {
  const [playing, setPlaying] = useState(false)
  const [failedVideo, setFailedVideo] = useState<string>()
  const youtube = useYouTubeLive(broadcast.kind === 'meshcast' && !broadcast.demo)
  const youtubeId = youtube.videoId !== failedVideo ? youtube.videoId : undefined
  useEffect(() => { if (youtubeId) setPlaying(false) }, [youtubeId])

  let player = broadcast.kind === 'meshcast'
    ? <MeshcastPlayer source={broadcast.source} onPlaying={setPlaying} />
    : <BroadcastPlayer onPlaying={setPlaying} />
  if (youtubeId) player = <YouTubeLivePlayer key={youtubeId} videoId={youtubeId} onUnavailable={setFailedVideo} />
  if (youtube.checking) player = <div className="player-frame" aria-busy="true">
    <p className="player-loading" role="status">Terera video ĩambĩrĩrie…</p>
  </div>

  return <>
    <Metadata title="Wĩrorere Jamba TV" description="Wĩrorere Jamba TV. TV ya Gĩkũyũ kuuma Kenya." />
    <div className="live-surface">
      <section className="section shell">
        <div className="live-header">
          <img src={`${import.meta.env.BASE_URL}media/logo.jpg`} alt="Jamba TV" width="1061" height="257" />
          <div><h1>Wĩrorere Jamba TV</h1><p>TV ya Gĩkũyũ kuuma Kenya.</p></div>
          {(broadcast.kind !== 'meshcast' || youtubeId || playing) && <span className="status"><i /> {broadcast.demo ? 'Kĩonereria kĩa kũgeria' : youtubeId || playing ? 'Ĩraoneka rĩu' : 'Tabarĩra'}</span>}
        </div>
        {player}
      </section>
    </div>
    <section className="section shell"><div className="section-heading"><h2>Rora mĩbango iitũ</h2></div><ProgrammeGrid /></section>
  </>
}
