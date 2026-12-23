import { readFile } from 'node:fs/promises'
import { preview } from 'vite'

const directory = new URL('../.lan-tls/', import.meta.url)
const [key, cert] = await Promise.all(['lan.key', 'lan.crt'].map(name => readFile(new URL(name, directory))))
const server = await preview({
  preview: { host: '0.0.0.0', port: 3443, strictPort: true, https: { key, cert } },
})
server.printUrls()
