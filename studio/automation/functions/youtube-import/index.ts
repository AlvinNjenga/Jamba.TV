import {documentEventHandler} from '@sanity/functions'
import {createClient} from '@sanity/client'
import {refresh, type Video} from '../shared'

export const handler = documentEventHandler<Video>(async ({context, event}) => {
  if (!event.data._id.startsWith('drafts.')) return
  const client = createClient({...context.clientOptions, projectId: '53h034h5', dataset: 'production',
    apiVersion: '2025-02-19', useCdn: false, perspective: 'raw'})
  const doc = await client.getDocument<Video>(event.data._id)
  if (doc?._type === 'video' && doc.source?.url === event.data.source?.url &&
      doc.source?.request === event.data.source?.request) await refresh(client, [doc])
})
