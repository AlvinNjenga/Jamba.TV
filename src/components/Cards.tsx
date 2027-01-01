import { ExternalLink } from './ExternalLink'
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { ContentStatus, useCms, type Programme, type Video } from '../content/CmsContent'
import { site } from '../content/site'

export function ProgrammeCarousel() {
  const { programmes } = useCms()
  const track = useRef<HTMLDivElement>(null)
  const position = useRef(0)
  const [snap, setSnap] = useState<{ target: number } | null>(null)
  const [offset, setOffset] = useState(0)
  const [paused, setPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [reading, setReading] = useState(false)
  const [focused, setFocused] = useState(false)
  const [mobile, setMobile] = useState(() => matchMedia('(max-width: 690px)').matches)
  const rotating = programmes.length >= 5 && !paused && !reading && !focused

  useEffect(() => {
    const query = matchMedia('(max-width: 690px)')
    const resize = () => setMobile(query.matches)
    query.addEventListener('change', resize)
    return () => query.removeEventListener('change', resize)
  }, [])

  // Keep one spare card on each side. Reorder only at the halfway point.
  useLayoutEffect(() => {
    function draw(value: number) {
      position.current = value
      const nearest = Math.round(value)
      if (nearest !== offset) setOffset(nearest)
      else track.current?.style.setProperty('--shift', String(value - offset - 1))
    }

    draw(position.current)
    if (!snap && !rotating) return
    let frame: number
    let last = performance.now()
    function tick(now: number) {
      const elapsed = Math.min(64, Math.max(0, now - last))
      last = now
      if (snap) {
        const remaining = snap.target - position.current
        if (Math.abs(remaining) < .002 || matchMedia('(prefers-reduced-motion: reduce)').matches) {
          draw(snap.target)
          setSnap(null)
          return
        }
        draw(snap.target - remaining * Math.exp(-elapsed / 65))
      } else {
        draw(position.current + elapsed / 10000)
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [offset, rotating, snap])

  function move(step: number) {
    setSnap(previous => ({ target: (previous?.target ?? Math.round(position.current)) + step }))
  }

  const count = programmes.length
  if (count < 5) return <><div className="section-heading"><h2>Mĩbango iitũ</h2></div><ProgrammeGrid /></>
  return <>
    <div className="section-heading carousel-heading">
      <h2>Mĩbango iitũ</h2>
      <div className="carousel-controls">
        <button aria-label="Move left" lang="en" onClick={() => move(-1)}><ArrowLeft /></button>
        <button aria-label={paused ? 'Start rotation' : 'Pause rotation'} lang="en"
          onClick={() => setPaused(!paused)}>{paused ? <Play size={16} /> : <Pause size={16} />}</button>
        <button aria-label="Move right" lang="en" onClick={() => move(1)}><ArrowRight /></button>
      </div>
    </div>
    <div className="carousel-window" onPointerEnter={event => setReading(event.pointerType === "mouse")} onPointerLeave={() => setReading(false)}
      onFocus={event => {
        setFocused(true)
        if (event.target.matches(":focus-visible")) setSnap({ target: offset })
      }} onBlur={() => setFocused(false)} aria-live={rotating ? 'off' : 'polite'}>
      <div ref={track} className="carousel-track">
        {programmes.map((_, index) => {
          const programme = programmes[(index - 1 - offset % count + count) % count]
          return <ProgrammeCard key={programme.slug} programme={programme} hidden={index === 0 || index > (mobile ? 1 : 3)} />
        })}
      </div>
    </div>
  </>
}

export function ProgrammeGrid() {
  const { programmes } = useCms()
  if (!programmes.length) return <ContentStatus emptyMessage="Mĩbango nĩĩkũoneka haha rĩrĩa ĩkoneka." />
  return <div className="programme-grid">{programmes.map(programme =>
    <ProgrammeCard key={programme.slug} programme={programme} />,
  )}</div>
}

function ProgrammeCard({ programme, hidden }: { programme: Programme; hidden?: boolean }) {
  return (
    <Link to={`/programmes/${programme.slug}`} tabIndex={hidden ? -1 : undefined} aria-hidden={hidden || undefined} className={`programme-card ${programme.tone}`}>
      <img src={programme.image} alt="" loading={hidden === undefined ? "lazy" : "eager"} width="720" height="480" />
      <div className="programme-copy">
        <span className="category">{programme.category}</span>
        <h3 lang="ki">{programme.name}</h3>
        <p>{programme.description}</p>
      </div>
      <ArrowUpRight className="card-arrow" size={22} aria-hidden="true" />
    </Link>
  )
}

export function VideoCard({ episode, featured = false }: { episode: Video; featured?: boolean }) {
  const [embedded, setEmbedded] = useState(false)
  const watchUrl = episode.youtubeId ? `https://www.youtube.com/watch?v=${episode.youtubeId}` : undefined
  const canEmbed = featured && episode.youtubeId
  return <article className={featured ? 'video-card featured' : 'video-card'}>
    <div className="video-image">
      {embedded && canEmbed
        ? <iframe title={episode.title} src={`https://www.youtube-nocookie.com/embed/${episode.youtubeId}?autoplay=1`} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
        : <img src={episode.image} alt="" loading="lazy" width="720" height="480" />}
      {!embedded && canEmbed && <button type="button" className="play-icon" onClick={() => setEmbedded(true)} aria-label={`Rora ${episode.title} haha`}><Play size={22} fill="currentColor" /></button>}
    </div>
    <div className="video-copy">
      <span className="category">{episode.label}</span>
      <h3>{episode.title}</h3>
      {episode.date && <time dateTime={episode.date}>{new Intl.DateTimeFormat('en-KE', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(episode.date))}</time>}
      {watchUrl ? <ExternalLink href={watchUrl}>Rora kũrĩ YouTube <ArrowUpRight size={15} /></ExternalLink> : <><small>Video ya kũgeria</small><ExternalLink href={site.youtube}>Rora video ciitũ <ArrowUpRight size={15} /></ExternalLink></>}
    </div>
  </article>
}
