import {defineField, defineType} from 'sanity'
import {programmeSlug} from './youtube'

export const programme = defineType({
  name: 'programme', type: 'document', title: 'Programme',
  fields: [
    defineField({name: 'name', type: 'string', title: 'Programme name', validation: r => r.required()}),
    defineField({name: 'slug', type: 'slug', options: {source: 'name', slugify: programmeSlug},
      description: 'Generate once. Changing this later breaks existing links.',
      validation: r => r.required().custom(v => !v?.current || /^[a-z0-9]+(-[a-z0-9]+)*$/.test(v.current) || 'Use lowercase letters, numbers and hyphens.')}),
    defineField({name: 'category', type: 'string', validation: r => r.required()}),
    defineField({name: 'description', type: 'text', rows: 4, validation: r => r.required()}),
    defineField({name: 'cover', type: 'image', title: 'Cover image', options: {hotspot: true},
      fields: [{name: 'alt', title: 'Describe the image for screen readers', type: 'string', validation: r => r.required()}],
      validation: r => r.required().assetRequired()}),
    defineField({name: 'displayOrder', type: 'number', description: 'Lower numbers appear first in the carousel.',
      validation: r => r.required().integer().min(1)}),
    defineField({name: 'showWatchLive', title: 'Show Watch Live button', type: 'boolean', initialValue: false}),
    defineField({name: 'active', type: 'boolean', initialValue: true, validation: r => r.required()}),
  ],
  preview: {
    select: {title: 'name', media: 'cover', category: 'category', active: 'active'},
    prepare: ({title, media, category, active}) => ({title, media, subtitle: active ? category : 'Inactive'}),
  },
})
