import { defineConfig } from 'vite';
import { readdirSync } from 'node:fs';

const inside = (dir) => readdirSync(dir, { recursive: true }).filter((f) => f.endsWith('.html')).map((f) => `${dir}/${f}`);
const pages = ['index.html', 'about.html', 'why-im-looking.html', ...inside('work'), ...inside('live')];

/** Runs the functions in /api during `npm run dev`. On Vercel they deploy by themselves. */
const api = {
  name: 'local-api',
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      const m = req.url.match(/^\/api\/([a-z-]+)(?:\?|$)/);
      if (!m) return next();
      try {
        const { GET } = await server.ssrLoadModule(`/api/${m[1]}.ts`);
        const r = await GET(new Request(new URL(req.url, 'http://localhost')));
        res.statusCode = r.status;
        r.headers.forEach((v, k) => res.setHeader(k, v));
        res.end(await r.text());
      } catch (e) { next(e); }
    });
  },
};

export default defineConfig({
  plugins: [api],
  build: { rollupOptions: { input: pages }, chunkSizeWarningLimit: 700 },
});
