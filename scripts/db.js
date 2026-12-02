import './env.js';
import { Pool, neonConfig } from '@neondatabase/serverless';
import ws from 'ws';

// Scripts use a WebSocket pool so migrations can run multi-statement SQL in one transaction.
neonConfig.webSocketConstructor = ws;

export function createPool() {
  if (!process.env.DATABASE_URL) {
    console.error('DATABASE_URL is not set. Copy .env.example to .env and fill it in.');
    process.exit(1);
  }
  return new Pool({ connectionString: process.env.DATABASE_URL });
}
