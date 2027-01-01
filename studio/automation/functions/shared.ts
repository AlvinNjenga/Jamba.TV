import type {SanityClient} from '@sanity/client'
import {youtubeId} from '../../schemaTypes/youtube.ts'

export type Video = {
  _id: string
  _rev: string
  source?: {url?: string; request?: string}
  youtube?: {id: string; fetchedAt: string}
}

type Item = {
  id: string
  snippet: {title: string; description: string; channelTitle: string; publishedAt: string;
    thumbnails: Record<string, {url: string}>}
  contentDetails?: {duration: string}
}

export async function lookup(ids: string[]) {
  const key = process.env.YOUTUBE_API_KEY
  if (!key) throw new Error('Missing YouTube configuration')
  const url = new URL('https://www.googleapis.com/youtube/v3/videos')
  url.search = new URLSearchParams({part: 'snippet,contentDetails', id: ids.join(','),
    fields: 'items(id,snippet(title,description,channelTitle,publishedAt,thumbnails),contentDetails(duration))'}).toString()
  const response = await fetch(url, {headers: {'X-Goog-Api-Key': key}, signal: AbortSignal.timeout(9000)})
  if (!response.ok) throw new Error('YouTube returned HTTP ' + response.status)
  const {items} = await response.json() as {items: Item[]}
  return new Map(items.map(({id, snippet, contentDetails}) => {
    const thumbnail = ['maxres','standard','high','medium','default'].map(k => snippet.thumbnails[k]?.url).find(Boolean)
    return [id, {_type: 'youtubeMetadata', id, title: snippet.title, description: snippet.description,
      publishedAt: snippet.publishedAt, channel: snippet.channelTitle, thumbnail,
      duration: contentDetails?.duration, fetchedAt: new Date().toISOString()}]
  }))
}

export async function refresh(client: SanityClient, docs: Video[]) {
  const ids = [...new Set(docs.map(d => youtubeId(d.source?.url)).filter((id): id is string => !!id))]
  let results: Awaited<ReturnType<typeof lookup>> | undefined
  try {
    if (ids.length) results = await lookup(ids)
  } catch {
    console.warn('YouTube lookup failed. Retrying on the next refresh.')
  }
  // The editor can select a programme or type a title while YouTube responds.
  // Re-read revisions on conflict, but never apply results to a changed source.
  await commit(docs, 2)
  async function commit(batch: Video[], attempts: number): Promise<void> {
    const transaction = client.transaction()
    for (const doc of batch) {
      const id = youtubeId(doc.source?.url)
      const data = id && results?.get(id)
      const patch = client.patch(doc._id).ifRevisionId(doc._rev)
      if (data) {
        patch.set({youtube: data}).unset(['lookupError'])
      } else {
        const unavailable = !id || !!results
        const expired = !doc.youtube || Date.parse(doc.youtube.fetchedAt) <= Date.now() - 29 * 86400000
        if (unavailable || expired || id !== doc.youtube?.id) patch.unset(['youtube'])
        if (id) patch.set({lookupError: unavailable ? 'Video unavailable. Check its visibility and URL.' :
          'YouTube could not be reached. Refresh or enter the title and date manually.'})
        else patch.unset(['lookupError'])
      }
      transaction.patch(patch)
    }
    try {
      await transaction.commit()
    } catch (err) {
      if ((err as {statusCode?: number}).statusCode !== 409 || !attempts) throw err
      const latest = await client.getDocuments<Video>(batch.map(doc => doc._id))
      const safe = latest.filter((doc, i): doc is NonNullable<typeof doc> => !!doc &&
        doc.source?.url === batch[i].source?.url && doc.source?.request === batch[i].source?.request &&
        doc.youtube?.fetchedAt === batch[i].youtube?.fetchedAt)
      if (safe.length) await commit(safe, attempts - 1)
    }
  }
}
