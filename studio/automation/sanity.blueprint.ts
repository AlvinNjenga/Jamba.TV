import {defineBlueprint, defineDocumentFunction, defineScheduledFunction, defineRobotToken} from '@sanity/blueprints'

export default defineBlueprint({
  resources: [
    defineDocumentFunction({
      name: 'youtube-import', src: './functions/youtube-import', timeout: 30,
      event: {
        resource: {type: 'dataset', id: '53h034h5.production'},
        on: ['create', 'update'], includeDrafts: true,
        filter: '_type == "video" && _id in path("drafts.**") && (delta::operation() == "create" || delta::changedAny(source))',
        projection: '{_id,source}',
      },
    }),
    defineRobotToken({
      name: 'refresh-editor', label: 'Jamba TV scheduled metadata refresh',
      memberships: [{resourceType: 'project', resourceId: '53h034h5', roleNames: ['editor']}],
    }),
    defineScheduledFunction({
      name: 'youtube-refresh', src: './functions/youtube-refresh', timeout: 120,
      event: {expression: '0 2 * * *'},
      robotToken: '$.resources.refresh-editor.token',
    }),
  ],
})
