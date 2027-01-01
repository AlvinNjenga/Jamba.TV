// Local preview only. Run from the repository root with node scripts/local-live.mjs.
import { createServer } from 'vite'
import { spawn } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'

const bundled = resolve('node_modules/jamba-local-tools/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe')
const ffmpeg = process.env.FFMPEG_PATH || (existsSync(bundled) ? bundled : 'ffmpeg')
let relay, directory, lastRequest = 0

function start() {
  if (relay) return
  directory = mkdtempSync(join(tmpdir(), 'jamba-preview-'))
  relay = spawn(ffmpeg, [
    '-nostdin', '-loglevel', 'warning', '-rw_timeout', '12000000',
    '-i', 'rtmp://de1.rtmp.meshcast.io/jambatvweb',
    '-map', '0:v:0', '-map', '0:a:0', '-c', 'copy',
    '-f', 'hls', '-hls_time', '2', '-hls_list_size', '6',
    '-hls_delete_threshold', '4', '-hls_flags', 'delete_segments+temp_file+omit_endlist',
    '-start_number', String(Math.floor(Date.now()/1000)), 'live.m3u8'
  ], { cwd: directory, windowsHide: true, stdio: 'inherit' })
  relay.on('error', console.error)
  relay.on('close', () => {
    relay = undefined
    rmSync(directory, { recursive: true, force: true, maxRetries: 3 })
  })
}

const server = await createServer({
  server: { host: '127.0.0.1', port: 4197, strictPort: true, cors: false },
  plugins: [{
    name: 'local-live',
    enforce: 'pre',
    load(id) {
      if (id.endsWith('/src/content/broadcast.ts'))
        return "export const broadcast = { kind: 'hls', source: '/preview/live.m3u8', demo: false }"
    },
    configureServer(vite) {
      vite.middlewares.use('/preview', async (req, res) => {
        const path = req.url.split('?')[0]
        const playlist = path === '/live.m3u8'
        if (!playlist && !/^\/live\d+\.ts$/.test(path)) return res.writeHead(404).end()
        lastRequest = Date.now()
        if (playlist) start()
        res.setHeader('Cache-Control', 'no-store')
        for (let i = 0; i < (playlist ? 60 : 1) && relay; i++) {
          try {
            const bytes = readFileSync(join(directory, path.slice(1)))
            // Avoid handing the browser an incomplete first live window.
            if (playlist && (bytes.toString().match(/^#EXTINF:/gm) || []).length < 3) {
              if (res.destroyed) return
              await wait(200)
              continue
            }
            res.setHeader('Content-Type', playlist ? 'application/vnd.apple.mpegurl' : 'video/mp2t')
            return res.end(bytes)
          } catch {
            if (res.destroyed) return
            await wait(200)
          }
        }
        res.writeHead(playlist ? 503 : 404).end()
      })
    }
  }]
})
await server.listen()
console.log('http://127.0.0.1:4197/live/')
setInterval(() => {
  if (Date.now() - lastRequest > 45000) relay?.kill()
}, 5000).unref()
process.on('exit', () => relay?.kill())
process.on('SIGINT', async () => { relay?.kill(); await server.close() })
