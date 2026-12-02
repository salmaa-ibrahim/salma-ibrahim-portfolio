// Local API server: runs the exact same handler Vercel runs in production. Vite proxies /api to it.
import '../scripts/env.js';
import http from 'node:http';
import handler from '../api/[...path].js';

const port = Number(process.env.API_PORT) || 3001;
http.createServer((req, res) => handler(req, res)).listen(port, () => {
  console.log(`API listening on http://localhost:${port}`);
});
