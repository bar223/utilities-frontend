import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import { isIPv4 } from 'node:net'
import { fileURLToPath } from 'node:url'

const ip = process.argv[2]
if (!ip || !isIPv4(ip) || ip === '127.0.0.1') {
  throw new Error('Использование: npm run cert:lan -- <IPv4 Wi-Fi>')
}

const directory = fileURLToPath(new URL('../.lan-tls/', import.meta.url))
await mkdir(directory, { recursive: true })
const gitOpenSSL = 'C:/Program Files/Git/usr/bin/openssl.exe'
const openssl = process.env.UTILITIES_OPENSSL ?? (existsSync(gitOpenSSL) ? gitOpenSSL : 'openssl')
const run = args => execFileSync(openssl, args, { cwd: directory, stdio: 'inherit' })

if (!existsSync(new URL('../.lan-tls/ca.crt', import.meta.url))) {
  run(['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-sha256', '-days', '365',
    '-subj', '/CN=Utilities Lab 7 Local CA', '-keyout', 'ca.key', '-out', 'ca.crt',
    '-addext', 'basicConstraints=critical,CA:TRUE,pathlen:0',
    '-addext', 'keyUsage=critical,keyCertSign,cRLSign'])
}

await writeFile(new URL('../.lan-tls/lan.cnf', import.meta.url), `
basicConstraints=critical,CA:FALSE
keyUsage=critical,digitalSignature,keyEncipherment
extendedKeyUsage=serverAuth
subjectAltName=DNS:localhost,IP:127.0.0.1,IP:${ip}
`.trimStart())
run(['req', '-new', '-newkey', 'rsa:2048', '-nodes', '-subj', '/CN=Utilities LAN',
  '-keyout', 'lan.key', '-out', 'lan.csr'])
run(['x509', '-req', '-in', 'lan.csr', '-CA', 'ca.crt', '-CAkey', 'ca.key', '-CAcreateserial',
  '-days', '90', '-sha256', '-extfile', 'lan.cnf', '-out', 'lan.crt'])
console.log(`HTTPS: https://${ip}:3443/ · публичный корневой сертификат: .lan-tls/ca.crt`)
