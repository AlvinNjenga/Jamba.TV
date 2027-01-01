import {defineCliConfig} from 'sanity/cli'

export default defineCliConfig({
  api: {projectId: '53h034h5', dataset: 'production'},
  deployment: {appId: 'oe81r04ou7uitz87vvn5qo1u'},
  server: {hostname: 'localhost', port: 3333},
})
