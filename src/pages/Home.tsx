import { ExternalLink } from '../components/ExternalLink'
import { ArrowDown, ArrowUpRight, Facebook, Music2, Radio, Youtube } from 'lucide-react'
import { Link } from 'react-router'
import { ProgrammeCarousel, VideoCard } from '../components/Cards'
import { Metadata } from '../components/Layout'
import { ContentStatus, homepageVideos, useCms } from '../content/CmsContent'
import { broadcast } from '../content/broadcast'
import { site } from '../content/site'

export function Home() {
  const [featuredVideo, ...homeVideos] = homepageVideos(useCms())
  return <>
    <Metadata title="TV ya Gĩkũyũ" description={site.description} />
    <section className="hero">
      <div className="hero-art"><img className="hero-image" src={`${import.meta.env.BASE_URL}media/simon-kibe-suit.jpg`} alt="Simon Kibe akĩaria na maikorofoni" fetchPriority="high" width="1280" height="720" /></div>
      <div className="shell hero-inner">
        <h1>Gũkũ nĩkuo<br />mũcĩĩ.</h1>
        <p className="hero-host">Simon Kibe, mwambĩrĩria na mũtongoria wa Jamba TV</p>
        <p>Ũthuthuria, mĩario na tabarĩra cia o mũthenya, na rũthiomi rwa Gĩkũyũ.</p>
        <div className="actions">
          <Link className="button primary" to="/live"><Radio size={19} /> Wĩrorere Jamba TV</Link>
          <Link className="button outline" to="#programmes">Rora mĩbango <ArrowDown size={17} /></Link>
        </div>
      </div>
    </section>
    <div className="broadcast-rail">
      <div className="shell rail-inner">
        <span className="status"><i /> Thibĩrĩ</span>
        <span className="rail-copy">{broadcast.demo ? 'Rora kĩonereria' : 'Wĩrorere Jamba TV'}</span>
        <Link to="/live">Thiĩ kũrora <ArrowUpRight size={17} /></Link>
      </div>
    </div>
    <section id="programmes" className="section shell">
      <ProgrammeCarousel />
    </section>
    <section className="section video-section">
      <div className="shell">
        <div className="section-heading"><h2>Jamba TV kũrĩ YouTube</h2><ExternalLink href={site.youtube}><Youtube size={19} /> Rora video ciitũ <ArrowUpRight size={16} /></ExternalLink></div>
        {featuredVideo ? <div className="video-layout">
          <VideoCard key={featuredVideo.id} episode={featuredVideo} featured />
          <div className="video-list">{homeVideos.map((episode) => <VideoCard key={episode.id} episode={episode} />)}</div>
        </div> : <ContentStatus />}
      </div>
    </section>
    <section className="shell home-live">
      <img src={`${import.meta.env.BASE_URL}media/studio.webp`} alt="" loading="lazy" width="720" height="480" />
      <div>
        <h2>Wĩrorere Jamba TV</h2>
        <p>{broadcast.demo ? 'Rora kĩonereria kĩa Jamba TV.' : 'TV ya Gĩkũyũ kuuma Kenya.'}</p>
        <Link className="button primary" to="/live"><Radio size={18} /> Wĩrorere Jamba TV</Link>
      </div>
    </section>
    <section className="section shell about-layout">
      <div><h2>Ũhoro wa Jamba TV</h2><p>{site.description}</p></div>
      <div id="connect" className="connect">
        <h2>Tũrũmĩrĩre</h2>
        <div className="actions">
          <ExternalLink className="button outline" href={site.tiktok}><Music2 size={18} /> TikTok <ArrowUpRight size={17} /></ExternalLink>
          <ExternalLink className="button outline" href={site.facebook}><Facebook size={18} /> Facebook <ArrowUpRight size={17} /></ExternalLink>
        </div>
      </div>
    </section>
  </>
}
