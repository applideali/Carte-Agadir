import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'
export function start(root, port, redirects) {
// redirects : Map chemin exact -> cible (regles 307 lues depuis config/shortlinks.json).
// Rejoue les regles de vercel.json pour les tests locaux : ce serveur n'est PAS Vercel,
// le 307 reel est verifie a la main sur le deploiement.
const types = { '.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.woff2':'font/woff2','.ico':'image/x-icon','.svg':'image/svg+xml','.txt':'text/plain','.pmtiles':'application/octet-stream' }
const cache = new Map()
function resolve(p) {
  p = decodeURIComponent(p.split('?')[0])
  for (const c of [p, p + '.html', path.join(p, 'index.html')]) {
    const f = path.join(root, c)
    if (f.startsWith(root) && fs.existsSync(f) && fs.statSync(f).isFile()) return f
  }
}
return http.createServer((req, res) => {
  const pathname = decodeURIComponent((req.url || '/').split('?')[0])
  const target = redirects?.get(pathname)
  if (target) { res.writeHead(307, { location: target }); return res.end() }
  const f = resolve(req.url === '/' ? '/index.html' : req.url)
  if (!f) { const nf = path.join(root, '404.html'); if (fs.existsSync(nf)) { res.writeHead(404, { 'content-type': 'text/html; charset=utf-8' }); return res.end(fs.readFileSync(nf)) } res.writeHead(404); return res.end('nf') }
  const ext = path.extname(f); const ct = types[ext] || 'application/octet-stream'
  const st = fs.statSync(f)
  const h = { 'content-type': ct, 'accept-ranges': 'bytes', 'cache-control': 'public, max-age=31536000, immutable' }
  if (ext === '.html') h['cache-control'] = 'public, max-age=0, must-revalidate'
  if (ext === '.pmtiles') {
    const m = /bytes=(\d+)-(\d*)/.exec(req.headers.range || '')
    if (m) {
      const s = +m[1], e = m[2] ? +m[2] : st.size - 1
      res.writeHead(206, { ...h, 'content-range': `bytes ${s}-${e}/${st.size}`, 'content-length': e - s + 1 })
      return fs.createReadStream(f, { start: s, end: e }).pipe(res)
    }
    res.writeHead(200, { ...h, 'content-length': st.size }); return fs.createReadStream(f).pipe(res)
  }
  const compressible = ['.html','.js','.mjs','.css','.json','.svg','.txt'].includes(ext)
  if (compressible && /\bbr\b/.test(req.headers['accept-encoding'] || '')) {
    if (!cache.has(f)) cache.set(f, zlib.brotliCompressSync(fs.readFileSync(f)))
    const b = cache.get(f); res.writeHead(200, { ...h, 'content-encoding': 'br', 'content-length': b.length }); return res.end(b)
  }
  res.writeHead(200, { ...h, 'content-length': st.size }); fs.createReadStream(f).pipe(res)
}).listen(port)
}
