import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { sanity } from './sanity'
import { thumbnailFor } from './youtube'

export type Programme = { slug: string; name: string; category: string; description: string; image: string; alt: string; showWatchLive: boolean; tone: string }
export type Video = { id: string; title: string; label: string; image: string; programme?: string; youtubeId: string; date?: string; featured: boolean }
type Content = { programmes: Programme[]; videos: Video[]; homepage: { automatic: boolean; main?: string; supporting?: string[] } | null }
const empty: Content = { programmes: [], videos: [], homepage: null }
const Context = createContext({ ...empty, status: 'loading' as 'loading' | 'ready' | 'error', retry: () => {} })
const query = `{
  "programmes": *[_type == "programme" && active == true && defined(slug.current)] | order(displayOrder asc, name asc) {
    "slug": slug.current, name, category, description, "image": cover.asset->url, "alt": coalesce(cover.alt,name), showWatchLive
  },
  "videos": *[_type == "video" && defined(source.id)] {
    "id": _id, "youtubeId": source.id, "programme": programme->slug.current,
    "label": coalesce(programme->name,"Kuuma Jamba TV"), featured,
    "title": coalesce(title, select(youtube.id == source.id && dateTime(youtube.fetchedAt) > dateTime(now()) - 2592000 => youtube.title)),
    "date": coalesce(publishedAt, select(youtube.id == source.id && dateTime(youtube.fetchedAt) > dateTime(now()) - 2592000 => youtube.publishedAt)),
    "image": thumbnail.asset->url
  },
  "homepage": *[_id == "homepage"][0]{automatic,"main":featuredVideo._ref,"supporting":supportingVideos[]._ref}
}`

export function CmsProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<Content>(empty)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    setStatus('loading')
    sanity.fetch<Content>(query, {}, { signal: controller.signal }).then(result => {
      const programmes = result.programmes.map(p => ({
        ...p, tone: p.slug === 'makihanika' ? 'bulletin' : ['kirema','wendo-express'].includes(p.slug) ? 'conversation' : 'documentary',
      }))
      const videos = result.videos.filter(v => v.title && /^[A-Za-z0-9_-]{11}$/.test(v.youtubeId))
        .map(v => ({ ...v, image: v.image || thumbnailFor(v.youtubeId) }))
        .sort((a,b) => (b.date || '').localeCompare(a.date || '') || a.id.localeCompare(b.id))
      setContent({ ...result, programmes, videos })
      setStatus('ready')
    }).catch(() => { if (!controller.signal.aborted) setStatus('error') })
    return () => controller.abort()
  }, [attempt])
  return <Context.Provider value={{ ...content, status, retry: () => setAttempt(n => n + 1) }}>{children}</Context.Provider>
}

export const useCms = () => useContext(Context)

export function ContentStatus({ emptyMessage = 'Video nĩikũoneka haha rĩrĩa ikoneka.' }: { emptyMessage?: string }) {
  const { status, retry } = useCms()
  if (status === 'loading') return <p role="status">Twetereire…</p>
  if (status === 'error') return <div role="alert"><p>Ũhoro ndũonekire.</p><button className="button outline" onClick={retry}>Geria rĩngĩ</button></div>
  return <p>{emptyMessage}</p>
}

export function homepageVideos(content: Content) {
  if (!content.homepage || content.homepage.automatic) return content.videos.slice(0, 4)
  return [content.homepage.main, ...(content.homepage.supporting || [])]
    .map(id => content.videos.find(v => v.id === id)).filter((v): v is Video => !!v)
}
