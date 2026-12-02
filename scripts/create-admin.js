import bcrypt from 'bcryptjs';
import { createPool } from './db.js';

const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD || '';

if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  console.error('Set ADMIN_EMAIL to a valid email address.');
  process.exit(1);
}
if (password.length < 12) {
  console.error('Set ADMIN_PASSWORD to at least 12 characters.');
  process.exit(1);
}

const pool = createPool();
try {
  const hash = await bcrypt.hash(password, 12);
  await pool.query(
    `INSERT INTO admin_users (email, password_hash) VALUES ($1, $2)
     ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash`,
    [email, hash],
  );
  console.log(`Admin user ready: ${email}`);
  console.log('Now remove ADMIN_PASSWORD from your .env file.');
} catch (err) {
  console.error('Could not create admin:', err.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
