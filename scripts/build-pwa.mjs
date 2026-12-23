import { createHash } from 'node:crypto'
import { readFile, readdir, writeFile } from 'node:fs/promises'

const dist = new URL('../dist-pages/', import.meta.url)
const asset = path => new URL(path, dist)
const index = await readFile(asset('index.html'), 'utf8')
await writeFile(asset('index.html'), index.replace('</head>', '  <link rel="manifest" href="./manifest.webmanifest" />\n  </head>'))

const files = [
  'index.html', 'manifest.webmanifest',
  ...await readdir(asset('assets/')).then(names => names.map(name => `assets/${name}`)),
  ...await readdir(asset('icons/')).then(names => names.map(name => `icons/${name}`)),
  ...await readdir(asset('media/')).then(names =>
    names.filter(name => !name.endsWith('.mp4')).map(name => `media/${name}`)),
]
const hash = createHash('sha256')
for (const path of files) hash.update(path).update(await readFile(asset(path)))
const worker = await readFile(new URL('./service-worker.js', import.meta.url), 'utf8')
hash.update(worker)
await writeFile(asset('sw.js'), worker
  .replace('__CACHE_VERSION__', hash.digest('hex').slice(0, 12))
  .replace('__PRECACHE_FILES__', JSON.stringify(files)))
await writeFile(asset('.nojekyll'), '')
