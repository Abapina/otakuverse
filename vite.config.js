import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// In local dev, run the same handlers Vercel runs from api/*.js,
// so `npm run dev` is all you need (no Vercel CLI or login).
const API_ROUTES = ['news', 'story-image', 'push-key', 'push-subscribe', 'push-check', 'article', 'card'];

function vercelShim(req, res) {
  req.query = Object.fromEntries(new URL(req.originalUrl || req.url, 'http://localhost').searchParams);
  res.status = (code) => ((res.statusCode = code), res);
  res.json = (obj) => (res.setHeader('Content-Type', 'application/json'), res.end(JSON.stringify(obj)));
  res.send = (body) => res.end(body);
}

const localApi = {
  name: 'local-api',
  configureServer(server) {
    for (const name of API_ROUTES) {
      server.middlewares.use(`/api/${name}`, async (req, res) => {
        vercelShim(req, res);
        try {
          const { default: handler } = await server.ssrLoadModule(`/api/${name}.js`);
          await handler(req, res);
        } catch (err) {
          res.status(500).json({ error: String(err?.message || err) });
        }
      });
    }
  },
};

export default defineConfig(({ mode }) => {
  // Give the local API handlers the keys in .env.local (VAPID_*, CRON_SECRET, KV_*).
  Object.assign(process.env, loadEnv(mode, process.cwd(), ''));
  return {
    plugins: [react(), tailwindcss(), localApi],
    server: { port: 5182 },
  };
});
