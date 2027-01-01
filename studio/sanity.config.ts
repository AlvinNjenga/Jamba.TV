import {visionTool} from '@sanity/vision'
import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {schemaTypes} from './schemaTypes'

export default defineConfig({
  name: 'default',
  title: 'Jamba TV',
  projectId: '53h034h5',
  dataset: 'production',
  plugins: [structureTool({
    structure: S => S.list().title('Jamba TV').items([
      S.listItem().title('Homepage').id('homepage').child(
        S.document().schemaType('homepage').documentId('homepage').title('Homepage')),
      S.documentTypeListItem('programme').title('Programmes').child(
        S.documentTypeList('programme').title('Programmes')
          .defaultOrdering([{field: 'displayOrder', direction: 'asc'}])),
      S.listItem().title('Videos').child(S.list().title('Videos').items([
        S.documentTypeListItem('video').title('All videos'),
        S.listItem().title('By programme').child(
          S.documentTypeList('programme').title('By programme').child(id =>
            S.documentList().title('Programme videos').schemaType('video')
              .filter('_type == "video" && programme._ref == $id').params({id}))),
        S.listItem().title('Standalone videos').child(
          S.documentList().title('Standalone videos').schemaType('video')
            .filter('_type == "video" && !defined(programme)')),
      ])),
    ]),
  }), visionTool()],
  schema: {types: schemaTypes, templates: prev => prev.filter(t => t.schemaType !== 'homepage')},
  document: {
    actions: (prev, {schemaType}) => schemaType === 'homepage'
      ? prev.filter(item => ['publish', 'discardChanges', 'restore'].includes(item.action ?? ''))
      : prev,
  },
})
