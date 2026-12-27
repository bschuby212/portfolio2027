/* Serves dist/ the way Vercel does: clean addresses, compression, range requests, the headers in vercel.json and a real 404.
   `vite preview` does none of that, so a blocked script or a missing redirect would go unnoticed there.
   node qa/scripts/serve.mjs [port] [dist folder] */
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync, createReadStream } from 'node:fs';
import { brotliCompressSync, gzipSync, constants } from 'node:zlib';
import { extname, resolve, join } from 'node:path';

const root = resolve(import.meta.dirname, '../..');
const port = +(process.argv[2] || 5301), dist = resolve(process.argv[3] || `${root}/dist`);
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.mp3': 'audio/mpeg', '.pdf': 'application/pdf', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.json': 'application/json' };
const packed = new Map();
const pack = (file, how) => {
  const key = `${how}:${file}:${statSync(file).mtimeMs}`;
  if (!packed.has(key)) { const raw = readFileSync(file); packed.set(key, how === 'br' ? brotliCompressSync(raw, { params: { [constants.BROTLI_PARAM_QUALITY]: 5 } }) : gzipSync(raw)); }
  return packed.get(key);
};

createServer((req, res) => {
  const config = JSON.parse(readFileSync(`${root}/vercel.json`, 'utf8'));
  const url = new URL(req.url, 'http://x');
  const path = decodeURIComponent(url.pathname);
  const go = (to) => { res.writeHead(308, { Location: to + url.search }); res.end(); };
  const rule = (config.redirects || []).find((r) => new RegExp(`^${r.source}$`).test(path));
  if (rule) return go(rule.destination);
  if (/\.html$/.test(path)) return go(path.replace(/(\/index)?\.html$/, '') || '/');
  if (path.length > 1 && path.endsWith('/')) return go(path.slice(0, -1));
  for (const h of config.headers || []) if (!h.has && new RegExp(`^${h.source}$`).test(path)) h.headers.forEach(({ key, value }) => res.setHeader(key, value));

  let status = 200;
  let file = [join(dist, path), join(dist, `${path}.html`), join(dist, path, 'index.html')].find((f) => f.startsWith(dist) && existsSync(f) && statSync(f).isFile());
  if (!file) { status = 404; file = join(dist, '404.html'); if (!existsSync(file)) { res.writeHead(404); return res.end(); } }
  const ext = extname(file), size = statSync(file).size, etag = `"${size}-${statSync(file).mtimeMs}"`;
  res.setHeader('Content-Type', TYPES[ext] || 'application/octet-stream');
  res.setHeader('ETag', etag);
  if (path.startsWith('/assets/')) res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  else if (!res.hasHeader('Cache-Control')) res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
  if (status === 200 && req.headers['if-none-match'] === etag) { res.writeHead(304); return res.end(); }

  if (/\.(html|css|js|svg|xml|txt|json)$/.test(file)) {
    const how = /\bbr\b/.test(req.headers['accept-encoding'] || '') ? 'br' : /gzip/.test(req.headers['accept-encoding'] || '') ? 'gzip' : null;
    const body = how ? pack(file, how) : readFileSync(file);
    if (how) res.setHeader('Content-Encoding', how);
    res.writeHead(status, { 'Content-Length': body.length, Vary: 'Accept-Encoding' });
    return res.end(req.method === 'HEAD' ? undefined : body);
  }
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
  if (range) {
    const from = range[1] ? +range[1] : size - +range[2], to = range[1] && range[2] ? Math.min(+range[2], size - 1) : size - 1;
    res.writeHead(206, { 'Content-Range': `bytes ${from}-${to}/${size}`, 'Content-Length': to - from + 1, 'Accept-Ranges': 'bytes' });
    return createReadStream(file, { start: from, end: to }).pipe(res);
  }
  res.writeHead(status, { 'Content-Length': size, 'Accept-Ranges': 'bytes' });
  if (req.method === 'HEAD') return res.end();
  createReadStream(file).pipe(res);
}).listen(port, () => console.log(`http://localhost:${port} → ${dist}`));
