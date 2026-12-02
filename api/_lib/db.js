import { neon } from '@neondatabase/serverless';
import { HttpError } from './http.js';

let sql;

// Every query is parameterized ($1, $2, ...). Never build SQL from user input.
export function query(text, params = []) {
  if (!sql) {
    const databaseUrl =
      process.env.DATABASE_URL ||
      process.env.POSTGRES_URL ||
      process.env.NEON_DATABASE_URL ||
      process.env.POSTGRES_URL_NON_POOLING;
    if (!databaseUrl) throw new HttpError(500, 'The server is not configured (DATABASE_URL).');
    sql = neon(databaseUrl);
  }
  return sql.query(text, params);
}
