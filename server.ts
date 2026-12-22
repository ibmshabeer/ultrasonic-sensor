import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const CHANNEL_ID = (process.env.THINGSPEAK_CHANNEL_ID || '3626927').replace(/[^0-9]/g, '');
const READ_API_KEY = (process.env.THINGSPEAK_READ_API_KEY || '').trim();
const isProduction = process.env.NODE_ENV === 'production';

async function startServer(): Promise<void> {
  const app = express();
  app.disable('x-powered-by');

  // Server-side ThingSpeak proxy keeps the Read API key out of browser code.
  app.get('/api/thingspeak', async (req: Request, res: Response) => {
    const rawResults = Number(req.query.results);
    const results = Number.isInteger(rawResults)
      ? Math.min(100, Math.max(1, rawResults))
      : 20;

    if (!CHANNEL_ID) {
      res.status(500).json({ error: 'ThingSpeak channel ID is not configured.' });
      return;
    }

    const params = new URLSearchParams({ results: String(results) });
    if (READ_API_KEY) {
      params.set('api_key', READ_API_KEY);
    }

    const targetUrl = `https://api.thingspeak.com/channels/${CHANNEL_ID}/feeds.json?${params.toString()}`;

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const upstream = await fetch(targetUrl, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        cache: 'no-store',
        signal: controller.signal,
      }).finally(() => clearTimeout(timeoutId));

      res.setHeader('Cache-Control', 'no-store');

      if (upstream.status === 400 || upstream.status === 401 || upstream.status === 403) {
        res.status(upstream.status).json({
          error:
            'Channel access denied. Verify THINGSPEAK_READ_API_KEY in server environment secrets.',
        });
        return;
      }

      if (upstream.status === 404) {
        res.status(404).json({
          error: `ThingSpeak channel ${CHANNEL_ID} was not found.`,
        });
        return;
      }

      if (!upstream.ok) {
        res.status(502).json({
          error: `ThingSpeak returned HTTP ${upstream.status}.`,
        });
        return;
      }

      const data: unknown = await upstream.json();
      if (typeof data === 'number' || !data || typeof data !== 'object') {
        res.status(403).json({
          error:
            'ThingSpeak denied access to channel data. Confirm THINGSPEAK_READ_API_KEY is valid.',
        });
        return;
      }

      res.status(200).json(data);
    } catch (error) {
      const isTimeout = error instanceof Error && error.name === 'AbortError';
      res.status(isTimeout ? 504 : 502).json({
        error: isTimeout
          ? 'Timed out while waiting for ThingSpeak response.'
          : 'Unable to reach ThingSpeak from the server. Check network connectivity.',
      });
    }
  });

  if (isProduction) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);

    app.get('*', async (req: Request, res: Response, next) => {
      try {
        const templatePath = path.resolve(__dirname, 'index.html');
        const rawHtml = fs.readFileSync(templatePath, 'utf-8');
        const html = await vite.transformIndexHtml(req.originalUrl, rawHtml);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
      } catch (err) {
        next(err);
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Ultrasonic dashboard server running on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
