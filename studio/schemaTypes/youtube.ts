export function youtubeId(input: unknown): string | undefined {
  if (typeof input !== 'string') return
  try {
    const url = new URL(input)
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.port) return
    const host = url.hostname.replace(/^www\./, '')
    const parts = url.pathname.replace(/\/$/, '').split('/')
    let id
    if (host === 'youtu.be' && parts.length === 2) id = parts[1]
    if (['youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtube-nocookie.com'].includes(host)) {
      if (url.pathname === '/watch') id = url.searchParams.get('v')
      if (parts.length === 3 && ['shorts','embed','live'].includes(parts[1])) id = parts[2]
    }
    return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : undefined
  } catch {
    return
  }
}

export function programmeSlug(name: string) {
  return name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

export type Metadata = {
  id: string
  title: string
  description: string
  thumbnail: string
  publishedAt: string
  fetchedAt: string
  duration?: string
  channel?: string
}

export function currentMetadata(url: unknown, data?: Metadata) {
  if (data?.id && data.id === youtubeId(url) &&
      Date.parse(data.fetchedAt) > Date.now() - 30 * 86400000) return data
}
