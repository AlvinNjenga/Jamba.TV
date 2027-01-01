import {defineField, defineType} from 'sanity'

export const homepage = defineType({
  name: 'homepage', title: 'Homepage', type: 'document',
  fields: [
    defineField({name: 'automatic', type: 'boolean', title: 'Automatically show the latest four videos',
      initialValue: false, description: 'The newest video leads. Switch off to restore your manual selections.'}),
    defineField({name: 'featuredVideo', title: 'Main video', type: 'reference', to: [{type: 'video'}],
      hidden: ({document}) => !!document?.automatic,
      validation: r => r.custom((value, {document}) => document?.automatic || value?._ref ? true : 'Select a main video.')}),
    defineField({name: 'supportingVideos', type: 'array', of: [{type: 'reference', to: [{type: 'video'}]}],
      description: 'Choose three videos and drag them into display order.',
      hidden: ({document}) => !!document?.automatic,
      validation: r => r.custom((value, {document}) => {
        if (document?.automatic) return true
        const ids = (value as {_ref?: string}[] | undefined)?.map(item => item._ref) ?? []
        if (ids.length !== 3 || ids.some(id => !id)) return 'Select exactly three videos.'
        const main = document?.featuredVideo as {_ref?: string} | undefined
        return new Set(ids).size === 3 && !ids.includes(main?._ref) || 'Choose different videos for each position.'
      })}),
  ],
  preview: {prepare: () => ({title: 'Homepage'})},
})
