import { writeFile } from 'node:fs/promises'

const videoIdPattern = /^[A-Za-z0-9_-]{11}$/
const channelHandle = '@JAMBATVKENYA-d5r'
const statusLifetime = 40 * 60 * 1000

async function youtube(resource, params, key) {
  const url = new URL(`https://www.googleapis.com/youtube/v3/${resource}`)
  url.search = new URLSearchParams(params).toString()
  const response = await fetch(url, {
    headers: { 'X-Goog-Api-Key': key },
    signal: AbortSignal.timeout(8000),
  })
  if (!response.ok) throw new Error(`YouTube ${resource} returned HTTP ${response.status}`)
  const { items } = await response.json()
  if (!Array.isArray(items)) throw new Error(`Invalid YouTube ${resource} response`)
  return items
}

async function findLiveVideo(key) {
  if (!key) throw new Error('Missing YOUTUBE_API_KEY')

  const [channel] = await youtube('channels', { part: 'id', forHandle: channelHandle, fields: 'items(id)' }, key)
  if (!channel?.id) throw new Error('Could not resolve the Jamba TV channel')

  const matches = await youtube('search', {
    part: 'snippet', channelId: channel.id, type: 'video', eventType: 'live',
    videoEmbeddable: 'true', order: 'date', maxResults: '10', fields: 'items(id/videoId)',
  }, key)
  const ids = matches.map(item => item.id?.videoId).filter(id => videoIdPattern.test(id))
  if (!ids.length) return null

  const videos = await youtube('videos', {
    part: 'snippet,status,liveStreamingDetails', id: ids.join(','),
    fields: 'items(id,snippet(channelId,liveBroadcastContent),status(embeddable,privacyStatus),liveStreamingDetails(actualStartTime,actualEndTime))',
  }, key)
  const live = videos.filter(video => ids.includes(video.id) && video.snippet?.channelId === channel.id &&
    video.snippet.liveBroadcastContent === 'live' && video.status?.embeddable === true &&
    video.status.privacyStatus === 'public' && video.liveStreamingDetails?.actualStartTime &&
    !video.liveStreamingDetails.actualEndTime)
  live.sort((a, b) => Date.parse(b.liveStreamingDetails.actualStartTime) - Date.parse(a.liveStreamingDetails.actualStartTime))
  return live[0]?.id ?? null
}

const videoId = await findLiveVideo(process.env.YOUTUBE_API_KEY)
const status = videoId ? { videoId, expiresAt: Date.now() + statusLifetime } : { videoId: null }
await writeFile(new URL('../dist/live-status.json', import.meta.url), JSON.stringify(status) + '\n')
console.log(videoId ? 'Published current YouTube live status.' : 'No public, embeddable YouTube broadcast is live.')
