import { createServer } from 'vite'

const server = await createServer({
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})

try {
  const { sanity } = await server.ssrLoadModule('/src/content/sanity.ts')
  const count = await sanity.fetch('count(*)')
  if (!Number.isSafeInteger(count) || count < 0) {
    throw new Error('Expected a non-negative document count from Sanity')
  }
  const { projectId, dataset } = sanity.config()
  console.log(`Sanity ${projectId}/${dataset} returned ${count} published documents`)
} finally {
  await server.close()
}
