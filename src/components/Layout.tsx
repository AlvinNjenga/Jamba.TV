import { ExternalLink } from './ExternalLink'
import { useEffect, useState } from 'react'
import { Menu, Radio, X, Youtube } from 'lucide-react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { useCms } from '../content/CmsContent'
import { site } from '../content/site'

export function Layout() {
  const { programmes } = useCms()
  const location = useLocation()
  const [openLocation, setOpenLocation] = useState<string>()
  const menuOpen = openLocation === location.key

  useEffect(() => {
    if (location.hash) {
      document.getElementById(location.hash.slice(1))?.scrollIntoView()
    } else {
      window.scrollTo(0, 0)
    }
  }, [location])

  return <>
    <a className="skip" href="#main">Thiĩ kũrĩ ũhoro mũnene</a>
    <header className="header">
      <div className="shell header-inner">
        <Link className="brand" to="/" aria-label="Mũcĩĩ wa Jamba TV"><img src={`${import.meta.env.BASE_URL}media/logo.jpg`} alt="Jamba TV" width="1061" height="257" /></Link>
        <nav aria-label="Mĩrango mĩnene" id="main-navigation" className={menuOpen ? 'nav open' : 'nav'} onKeyDown={(event) => {
          if (event.key === 'Escape') {
            setOpenLocation(undefined)
            document.getElementById('menu-toggle')?.focus()
          }
        }}>
          <NavLink to="/" end onClick={() => setOpenLocation(undefined)}>Mũcĩĩ</NavLink>
          <Link to="/#programmes" onClick={() => setOpenLocation(undefined)}>Mĩbango</Link>
          <NavLink to="/live" onClick={() => setOpenLocation(undefined)}>TV</NavLink>
          <ExternalLink href={site.youtube}>YouTube</ExternalLink>
          <ExternalLink href={site.tiktok}>TikTok</ExternalLink>
          <ExternalLink href={site.facebook}>Facebook</ExternalLink>
        </nav>
        <Link className="button primary nav-watch" to="/live" aria-label="Wĩrorere Jamba TV"><Radio size={17} /> Wĩrorere</Link>
        <button id="menu-toggle" className="menu-toggle" type="button" aria-label={menuOpen ? 'Hinga mĩrango' : 'Hingũra mĩrango'} aria-controls="main-navigation" aria-expanded={menuOpen} onClick={() => setOpenLocation(menuOpen ? undefined : location.key)}>
          {menuOpen ? <X /> : <Menu />}
        </button>
      </div>
    </header>
    <main id="main" tabIndex={-1}><Outlet /></main>
    <footer className="footer">
      <div className="shell footer-grid">
        <div><Link className="brand" to="/"><img src={`${import.meta.env.BASE_URL}media/logo.jpg`} alt="Mũcĩĩ wa Jamba TV" width="1061" height="257" /></Link><p>{site.description}</p></div>
        <nav aria-label="Mĩbango ya Jamba TV"><h2>Mĩbango</h2>{programmes.map((item) => <Link key={item.slug} to={`/programmes/${item.slug}`}>{item.name}</Link>)}</nav>
        <nav aria-label="Mĩrango ĩngĩ"><h2>Rora</h2><Link to="/">Mũcĩĩ</Link><Link to="/live">Wĩrorere Jamba TV</Link><ExternalLink href={site.youtube}><Youtube size={17} /> YouTube</ExternalLink><ExternalLink href={site.tiktok}>TikTok</ExternalLink></nav>
        <div><h2>Aria na ithuĩ</h2>{site.email ? <a href={`mailto:${site.email}`}>{site.email}</a> : <p>Tũgaheana njĩra cia gũtwaria hĩndĩ ĩngĩ.</p>}</div>
      </div>
      <div className="shell copyright">© {new Date().getFullYear()} Jamba TV</div>
    </footer>
  </>
}

export function Metadata({ title, description }: { title: string; description: string }) {
  return <><title>{`${title} | Jamba TV`}</title><meta name="description" content={description} /></>
}
