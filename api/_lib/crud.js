import { query } from './db.js';
import { HttpError } from './http.js';
import { deleteFileIfUnused } from './files.js';
import * as schemas from './schemas.js';

// Table and column names below come from this fixed config and from validated schema keys, never from request input.
export const RESOURCES = {
  skills: { table: 'skills', schema: schemas.skills, files: [] },
  experiences: { table: 'experiences', schema: schemas.experiences, files: [] },
  education: { table: 'education', schema: schemas.education, files: [] },
  certifications: { table: 'certifications', schema: schemas.certifications, files: ['image_url'] },
  'social-links': { table: 'social_links', schema: schemas.socialLinks, files: [] },
  projects: { table: 'projects', schema: schemas.projects, files: ['main_image_url'] },
};

const SAFE_NAME = /^[a-z_]+$/;
const defined = (data) => Object.keys(data).filter((k) => data[k] !== undefined && SAFE_NAME.test(k));

export async function listRows(table, { publishedOnly = false } = {}) {
  const where = publishedOnly ? 'WHERE is_published' : '';
  return query(`SELECT * FROM ${table} ${where} ORDER BY display_order, id`);
}

export async function getRow(table, id) {
  const [row] = await query(`SELECT * FROM ${table} WHERE id = $1`, [id]);
  return row ?? null;
}

export async function insertRow(table, data, { ordered = true } = {}) {
  const keys = defined(data);
  const cols = [...keys];
  const vals = keys.map((_, i) => `$${i + 1}`);
  if (ordered && !keys.includes('display_order')) {
    cols.push('display_order');
    vals.push(`COALESCE((SELECT MAX(display_order) + 1 FROM ${table}), 0)`);
  }
  const [row] = await query(
    `INSERT INTO ${table} (${cols.join(', ')}) VALUES (${vals.join(', ')}) RETURNING *`,
    keys.map((k) => data[k]),
  );
  return row;
}

export async function updateRow(table, id, data) {
  const keys = defined(data);
  if (!keys.length) return getRow(table, id);
  const sets = keys.map((k, i) => `${k} = $${i + 1}`);
  const [row] = await query(
    `UPDATE ${table} SET ${sets.join(', ')}, updated_at = now() WHERE id = $${keys.length + 1} RETURNING *`,
    [...keys.map((k) => data[k]), id],
  );
  return row ?? null;
}

export async function reorderRows(table, ids) {
  await query(
    `UPDATE ${table} t SET display_order = v.ord - 1, updated_at = now()
     FROM unnest($1::int[]) WITH ORDINALITY AS v(id, ord) WHERE t.id = v.id`,
    [ids],
  );
}

export async function createItem(cfg, input) {
  return insertRow(cfg.table, cfg.schema.create.parse(input));
}

export async function updateItem(cfg, id, input) {
  const data = cfg.schema.update.parse(input);
  const before = cfg.files.length ? await getRow(cfg.table, id) : null;
  const row = await updateRow(cfg.table, id, data);
  if (!row) throw new HttpError(404, 'Not found.');
  // If a file was replaced or removed, delete the old one unless something else still uses it.
  for (const field of cfg.files) {
    if (before && data[field] !== undefined && before[field] !== row[field]) await deleteFileIfUnused(before[field]);
  }
  return row;
}

export async function deleteItem(cfg, id) {
  const row = await getRow(cfg.table, id);
  if (!row) throw new HttpError(404, 'Not found.');
  await query(`DELETE FROM ${cfg.table} WHERE id = $1`, [id]);
  for (const field of cfg.files) await deleteFileIfUnused(row[field]);
}
