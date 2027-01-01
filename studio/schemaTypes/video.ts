import {defineField, defineType, type ValidationContext} from 'sanity'
import {SourceInput} from './SourceInput'
import {currentMetadata, youtubeId, type Metadata} from './youtube'

type Source = {url?: string; id?: string}
const getClient = (ctx: ValidationContext) => ctx.getClient({apiVersion: '2025-02-19'})
  .withConfig({useCdn: false, perspective: 'raw'})

function otherIds(ctx: ValidationContext) {
  const id = ctx.document?._id.replace(/^drafts\./, '')
  return [id, 'drafts.' + id]
}

export const youtubeSource = defineType({
  name: 'youtubeSource', type: 'object', components: {input: SourceInput},
  fields: [defineField({name: 'url', type: 'string'}), defineField({name: 'id', type: 'string'}),
    defineField({name: 'request', type: 'string'})],
})

export const youtubeMetadata = defineType({
  name: 'youtubeMetadata', type: 'object',
  fields: ['id','title','description','thumbnail','channel','duration','publishedAt','fetchedAt']
    .map(name => defineField({name, type: 'string'})),
})

export const video = defineType({
  name: 'video', title: 'Video', type: 'document',
  fields: [
    defineField({name: 'source', type: 'youtubeSource', title: 'YouTube URL',
      validation: r => r.required().custom(async (value, ctx) => {
        const source = value as Source | undefined
        const id = youtubeId(source?.url)
        if (!id || id !== source?.id) return 'Paste a valid YouTube video URL.'
        const duplicate = await getClient(ctx).fetch(
          '*[_type == "video" && source.id == $id && !(_id in $self)][0]._id', {id, self: otherIds(ctx)})
        return !duplicate || 'This YouTube video already exists. Edit its existing record.'
      })}),
    defineField({name: 'programme', type: 'reference', to: [{type: 'programme'}],
      description: 'Leave blank for announcements and other standalone videos.'}),
    defineField({name: 'featured', title: 'Feature on programme page', type: 'boolean', initialValue: false,
      validation: r => r.custom(async (featured, ctx) => {
        if (!featured) return true
        const ref = (ctx.document?.programme as {_ref?: string})?._ref
        if (!ref) return 'Select a programme or switch off featuring.'
        const other = await getClient(ctx).fetch(
          '*[_type == "video" && programme._ref == $ref && featured && !(_id in $self)][0]._id',
          {ref, self: otherIds(ctx)})
        return !other || 'Another video is featured. Unfeature and publish that video first.'
      })}),
    defineField({name: 'title', type: 'string', title: 'Website title',
      description: 'Leave blank to use the YouTube title.'}),
    defineField({name: 'description', type: 'text', title: 'Website description', rows: 4,
      description: 'Leave blank to use the YouTube description.'}),
    defineField({name: 'publishedAt', type: 'datetime', title: 'Publication date and time',
      description: 'Defaults to the original YouTube publication date.'}),
    defineField({name: 'thumbnail', type: 'image', title: 'Custom thumbnail', options: {hotspot: true}}),
    defineField({name: 'youtube', type: 'youtubeMetadata', hidden: true, readOnly: true}),
    defineField({name: 'lookupError', type: 'string', hidden: true, readOnly: true}),
  ],
  validation: r => r.custom(doc => {
    const meta = currentMetadata((doc?.source as Source)?.url, doc?.youtube as Metadata)
    if (!(String(doc?.title ?? '').trim() || meta?.title)) return 'Wait for YouTube or supply a website title.'
    if (!(doc?.publishedAt || meta?.publishedAt)) return 'Wait for YouTube or supply a publication date.'
    return true
  }),
  preview: {
    select: {title: 'title', url: 'source.url', metadata: 'youtube', programme: 'programme.name', media: 'thumbnail'},
    prepare: ({title, url, metadata, programme, media}) => ({
      title: title || currentMetadata(url, metadata)?.title || url || 'New video',
      subtitle: programme || 'Standalone video', media,
    }),
  },
})
