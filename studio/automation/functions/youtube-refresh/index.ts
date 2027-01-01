import {scheduledEventHandler} from '@sanity/functions'
import {createClient} from '@sanity/client'
import {refresh, type Video} from '../shared'

export const handler = scheduledEventHandler(async ({context}) => {
  const client = createClient({projectId: '53h034h5', dataset: 'production',
    apiVersion: '2025-02-19', token: context.clientOptions?.token, useCdn: false, perspective: 'raw'})
  const due = new Date(Date.now() - 25 * 86400000).toISOString()
  let cursor = ''
  while (true) {
    const docs = await client.fetch<Video[]>(`*[_type == "video" && _id > $cursor &&
      !(_id in path("versions.**")) && defined(youtube) && youtube.fetchedAt < $due]
      | order(_id)[0...50]{_id,_rev,source,youtube{id,fetchedAt}}`, {cursor, due})
    if (!docs.length) return
    await refresh(client, docs)
    cursor = docs[docs.length - 1]._id
  }
})
