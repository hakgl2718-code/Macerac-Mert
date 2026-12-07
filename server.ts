import fs from 'node:fs';
import path from 'node:path';
import express from 'express';

const PORT = Number(process.env.PORT || 3000);
const IS_DEV = process.argv.includes('--dev') || process.env.NODE_ENV === 'development';

async function startServer() {
  const app = express();
  app.disable('x-powered-by');

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  const distDir = path.resolve(process.cwd(), 'dist');
  const distIndex = path.join(distDir, 'index.html');

  if (IS_DEV || !fs.existsSync(distIndex)) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(distIndex);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Hatay Server] Listening on http://0.0.0.0:${PORT} (${IS_DEV ? 'dev' : 'prod'})`);
  });
}

startServer().catch((err) => {
  console.error('[Hatay Server] Failed to start:', err);
  process.exit(1);
});
