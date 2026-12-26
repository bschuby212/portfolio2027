import { defineConfig } from 'vite';
import { readdirSync } from 'node:fs';

const work = readdirSync('work', { recursive: true }).filter((f) => f.endsWith('.html')).map((f) => `work/${f}`);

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
  build: { rollupOptions: { input: ['index.html', ...work] }, chunkSizeWarningLimit: 700 },
});
