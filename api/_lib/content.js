import { query } from './db.js';
import { HttpError } from './http.js';
import { deleteFileIfUnused, isFileInUse } from './files.js';
import { getRow, insertRow, listRows, updateRow } from './crud.js';
import { listProjects } from './projects.js';
import * as schemas from './schemas.js';

// ---------- Profile (single row, id = 1) ----------
export async function getProfile() {
  return (await getRow('profiles', 1)) ?? null;
}

export async function saveProfile(input) {
  const before = await getProfile();
  if (!before) return insertRow('profiles', { id: 1, ...schemas.profile.create.parse(input) }, { ordered: false });
  const data = schemas.profile.update.parse(input);
  const row = await updateRow('profiles', 1, data);
  // A replaced photo is removed from storage unless something else still uses it.
  if (data.photo_url !== undefined && before.photo_url !== row.photo_url) await deleteFileIfUnused(before.photo_url);
  return row;
}

// ---------- Settings (key/value) ----------
export async function getSettings() {
  const rows = await query('SELECT key, value FROM settings');
  return Object.fromEntries(rows.map((r) => [r.key, r.value]));
}

export async function saveSettings(input) {
  const data = schemas.settings.parse(input);
  for (const [key, value] of Object.entries(data)) {
    if (value === undefined) continue;
    await query(
      `INSERT INTO settings (key, value) VALUES ($1, $2::jsonb)
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`,
      [key, JSON.stringify(value)],
    );
  }
  return getSettings();
}

// ---------- Resume ----------
export async function getActiveResume() {
  const [row] = await query('SELECT id, file_url, file_name, size_bytes, uploaded_at FROM resume WHERE is_active LIMIT 1');
  return row ?? null;
}

export const listResumes = () => query('SELECT * FROM resume ORDER BY uploaded_at DESC, id DESC');

// Makes an already-uploaded PDF (from the Media Library) the active CV. Older CVs stay stored but inactive.
export async function activateResume(input) {
  const { media_id } = schemas.resumeCreate.parse(input);
  const [media] = await query('SELECT * FROM media WHERE id = $1', [media_id]);
  if (!media) throw new HttpError(404, 'File not found.');
  if (media.content_type !== 'application/pdf') throw new HttpError(400, 'The CV must be a PDF file.');
  await query('UPDATE resume SET is_active = false WHERE is_active');
  const [row] = await query(
    'INSERT INTO resume (media_id, file_url, file_name, size_bytes, is_active) VALUES ($1, $2, $3, $4, true) RETURNING *',
    [media.id, media.url, media.filename, media.size_bytes],
  );
  return row;
}

export async function deleteResume(id) {
  const [row] = await query('DELETE FROM resume WHERE id = $1 RETURNING file_url', [id]);
  if (!row) throw new HttpError(404, 'Not found.');
  await deleteFileIfUnused(row.file_url);
}

// ---------- Media library ----------
export const listMedia = () => query('SELECT * FROM media ORDER BY created_at DESC, id DESC');

export async function deleteMedia(id) {
  const [row] = await query('SELECT * FROM media WHERE id = $1', [id]);
  if (!row) throw new HttpError(404, 'Not found.');
  if (await isFileInUse(row.url)) throw new HttpError(409, 'This file is still used on the portfolio. Replace or remove it there first.');
  await deleteFileIfUnused(row.url);
}

// ---------- Aggregates ----------
export async function getPortfolio() {
  const [profile, skills, experiences, education, certifications, projects, socialLinks, settings, resume] = await Promise.all([
    getProfile(),
    listRows('skills', { publishedOnly: true }),
    listRows('experiences', { publishedOnly: true }),
    listRows('education', { publishedOnly: true }),
    listRows('certifications', { publishedOnly: true }),
    listProjects({ publishedOnly: true }),
    listRows('social_links', { publishedOnly: true }),
    getSettings(),
    getActiveResume(),
  ]);
  return { profile, skills, experiences, education, certifications, projects, socialLinks, settings, resume };
}

export async function getStats() {
  const [counts] = await query(
    `SELECT (SELECT count(*)::int FROM projects) AS projects,
            (SELECT count(*)::int FROM skills) AS skills,
            (SELECT count(*)::int FROM experiences) AS experiences,
            (SELECT count(*)::int FROM education) AS education,
            (SELECT count(*)::int FROM certifications) AS certifications`,
  );
  const recent = await query(
    `SELECT * FROM (
       SELECT 'project' AS type, name AS title, updated_at FROM projects
       UNION ALL SELECT 'skill', name, updated_at FROM skills
       UNION ALL SELECT 'experience', position, updated_at FROM experiences
       UNION ALL SELECT 'education', institution, updated_at FROM education
       UNION ALL SELECT 'certification', title, updated_at FROM certifications
     ) r ORDER BY updated_at DESC LIMIT 8`,
  );
  return { counts, recent };
}
