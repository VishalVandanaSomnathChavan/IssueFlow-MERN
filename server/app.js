import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createIssueRouter } from './routes/issues.js';
import { ApiError } from './validation/issue.js';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export function createApp(repository, { healthy = () => true, serveClient = false } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));
  app.get('/api/health', (_req, res) => {
    const connected = healthy();
    res.status(connected ? 200 : 503).json({ status: connected ? 'ok' : 'unavailable', database: connected ? 'connected' : 'disconnected' });
  });
  app.use('/api/issues', (req, _res, next) => {
    if (!healthy()) return next(new ApiError(503, 'Database unavailable. Please retry.'));
    next();
  }, createIssueRouter(repository));
  app.use('/api', (_req, _res, next) => next(new ApiError(404, 'API route not found.')));
  if (serveClient) {
    app.use(express.static(path.join(root, 'dist')));
    app.get('/', (_req, res) => res.sendFile(path.join(root, 'dist', 'index.html')));
  }
  app.use((_req, _res, next) => next(new ApiError(404, 'Page not found.')));
  app.use((err, _req, res, _next) => {
    let status = err instanceof ApiError ? err.status : 500;
    let message = err instanceof ApiError ? err.message : 'Something went wrong. Please try again.';
    if (err.type === 'entity.parse.failed') { status = 400; message = 'Malformed JSON.'; }
    if (err.type === 'entity.too.large') { status = 413; message = 'Request is too large.'; }
    if (err.name === 'ValidationError') { status = 400; message = 'Invalid issue data.'; }
    if (err.name === 'MongoServerSelectionError' || err.name === 'MongoNetworkError' || err.name === 'MongooseServerSelectionError') { status = 503; message = 'Database unavailable. Please retry.'; }
    if (status >= 500) console.error('API error:', err.name, status);
    res.status(status).json({ error: { message, ...(err.fields ? { fields: err.fields } : {}) } });
  });
  return app;
}
