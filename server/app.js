import express from 'express';
import { existsSync } from 'node:fs';
import path from 'node:path';

import { createApi } from './api.js';

export function createApp({ db, staticDir = path.join(process.cwd(), 'server/public') }) {
  const app = express();
  const api = createApi({ db });

  app.use(express.json({ limit: '16kb' }));

  app.get('/api/health', async (_request, response) => {
    const result = await api.health();
    response.status(result.status).json(result.body);
  });

  app.get('/api/messages', async (_request, response, next) => {
    try {
      const result = await api.listMessages();
      response.status(result.status).json(result.body);
    } catch (error) {
      next(error);
    }
  });

  app.post('/api/messages', async (request, response, next) => {
    try {
      const result = await api.createMessage(request.body);
      response.status(result.status).json(result.body);
    } catch (error) {
      next(error);
    }
  });

  if (existsSync(staticDir)) {
    app.use(express.static(staticDir));

    app.use((request, response, next) => {
      if (request.method !== 'GET' || request.path.startsWith('/api/')) {
        next();
        return;
      }

      response.sendFile(path.join(staticDir, 'index.html'));
    });
  }

  app.use((error, _request, response, _next) => {
    console.error(error);
    response.status(500).json({ error: 'Unexpected server error.' });
  });

  return app;
}
