import { defineConfig } from 'vite';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const root = import.meta.dirname;
const PAGES = `${root}/pages`;
const PARTIALS = `${root}/src/components/partials`;
const pages = readdirSync(PAGES).filter((f) => f.endsWith('.html'));

/** `<!-- include:footer -->` in a page is replaced with src/components/partials/footer.html */
const include = (html) => html.replace(/<!-- include:([\w-]+) -->/g, (_, name) => include(readFileSync(`${PARTIALS}/${name}.html`, 'utf8').trim()));
const partials = {
  name: 'partials',
  configureServer(server) { server.watcher.add(PARTIALS); },
  handleHotUpdate({ file, server }) { if (file.startsWith(PARTIALS)) server.ws.send({ type: 'full-reload' }); },
  transformIndexHtml: { order: 'pre', handler: include },
};

/** The real address: canonical link, share card URLs, sitemap.xml and robots.txt. */
const SITE = 'https://blakeschubert.com';
const UNLISTED = ['404', 'test', 'inspect'];
/** Pages that show the same thing as another one point search engines there. */
const SAME_AS = { inspect: 'glyph' };
const seo = {
  name: 'seo',
  transformIndexHtml: { order: 'pre', handler(html, { filename }) {
    const name = filename.split('/').pop().replace('.html', '');
    if (name === '404') return html;
    const url = `${SITE}/${name === 'index' ? '' : SAME_AS[name] || name}`;
    return html
      .replace('property="og:image" content="/', `property="og:image" content="${SITE}/`)
      .replace('</head>', `  <link rel="canonical" href="${url}">\n  <meta property="og:url" content="${url}">\n</head>`);
  } },
  generateBundle() {
    const urls = pages.map((f) => f.replace('.html', '')).filter((n) => !UNLISTED.includes(n))
      .map((n) => `<url><loc>${SITE}/${n === 'index' ? '' : n}</loc></url>`);
    this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n` });
    this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n` });
  },
};

/** /about serves about.html, the same addresses as blakeschubert.com. On Vercel, vercel.json does this. */
const cleanUrls = (dir) => (server) => {
  server.middlewares.use((req, _res, next) => {
    const [path, query] = req.url.split('?');
    if (/^\/[\w-]+$/.test(path) && existsSync(`${dir}${path}.html`)) req.url = `${path}.html${query ? `?${query}` : ''}`;
    next();
  });
};
const routes = { name: 'clean-urls', configureServer: cleanUrls(PAGES), configurePreviewServer: cleanUrls(`${root}/dist`) };

/** Runs the functions in /api during `npm run dev`. On Vercel they deploy by themselves. */
const api = {
  name: 'local-api',
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      const m = req.url.match(/^\/api\/([a-z-]+)(?:\?|$)/);
      if (!m) return next();
      try {
        const { GET } = await server.ssrLoadModule(`${root}/api/${m[1]}.ts`);
        const r = await GET(new Request(new URL(req.url, 'http://localhost')));
        res.statusCode = r.status;
        r.headers.forEach((v, k) => res.setHeader(k, v));
        res.end(await r.text());
      } catch (e) { next(e); }
    });
  },
};

export default defineConfig({
  root: PAGES,
  publicDir: `${root}/public`,
  resolve: { alias: { '/src': `${root}/src` } },
  server: { fs: { allow: [root] } },
  plugins: [partials, seo, routes, api],
  build: {
    outDir: `${root}/dist`,
    emptyOutDir: true,
    rollupOptions: { input: pages.map((f) => resolve(PAGES, f)) },
  },
});
