import { copyFile, mkdir } from 'node:fs/promises'

const output = new URL('../dist/', import.meta.url)
const entry = new URL('index.html', output)
const routes = [
  'homepage-1',
  'homepage-2',
  'live',
  'programmes/thingoini-cia-njera',
  'programmes/kirema',
  'programmes/wendo-express',
  'programmes/diaspora-atia',
  'programmes/makihanika',
]

await Promise.all(routes.map(async (route) => {
  const directory = new URL(`${route}/`, output)
  await mkdir(directory, { recursive: true })
  await copyFile(entry, new URL('index.html', directory))
}))
await copyFile(entry, new URL('404.html', output))
