// Loads .env for local scripts. On Vercel/CI the variables already exist, so a missing file is fine.
try {
  process.loadEnvFile();
} catch {
  /* no .env file */
}
