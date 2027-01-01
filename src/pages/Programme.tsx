import { ExternalLink } from '../components/ExternalLink'
import { ArrowUpRight, Radio } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { VideoCard } from '../components/Cards'
import { Metadata } from '../components/Layout'
import { ContentStatus, useCms } from '../content/CmsContent'
import { site } from '../content/site'

export function ProgrammePage() {
  const { slug } = useParams()
  const { programmes, videos, status } = useCms()
  const programme = programmes.find((item) => item.slug === slug)
  if (!programme && status !== 'ready') return <section className="section shell"><ContentStatus /></section>
  if (!programme) return <NotFound />
  const episodes = videos.filter(episode => episode.programme === programme.slug)
  const featured = episodes.find(episode => episode.featured) || episodes[0]
  const rest = episodes.filter(episode => episode.id !== featured?.id)

  return <>
    <Metadata title={programme.name} description={programme.description} />
    <section className={`programme-hero ${programme.tone}`}>
      <div className="shell programme-hero-inner">
        <div>
          <Link className="breadcrumb" to="/#programmes">Mĩbango yothe</Link>
          <h1 lang="ki">{programme.name}</h1>
          <p>{programme.description}</p>
          {programme.showWatchLive && <Link className="button primary" to="/live"><Radio size={18} /> Wĩrorere Jamba TV</Link>}
        </div>
        <img src={programme.image} alt={programme.alt} width="720" height="480" fetchPriority="high" />
      </div>
    </section>
    <section className="section shell">
      <div className="section-heading"><h2>Video</h2><ExternalLink href={site.youtube}>Tũrũmĩrĩre kũrĩ YouTube <ArrowUpRight size={17} /></ExternalLink></div>
      {featured ? <div className="video-layout"><VideoCard key={featured.id} episode={featured} featured /><div className="video-list">{rest.map((episode) => <VideoCard key={episode.id} episode={episode} />)}</div></div> : <p>Video nĩikũoneka haha rĩrĩa ikoneka.</p>}
    </section>
  </>
}

export function NotFound() {
  return <section className="section shell"><Metadata title="Ũhoro ũyũ ndũonekire" description="Rora mĩbango ya Jamba TV." /><h1>Ũhoro ũyũ ndũonekire</h1><p>Caria mũbango kana ũcoke mũcĩĩ.</p><Link className="button primary" to="/">Coka mũcĩĩ</Link></section>
}
