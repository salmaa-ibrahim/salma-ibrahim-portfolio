import { query } from './db.js';
import { HttpError } from './http.js';
import { deleteFileIfUnused } from './files.js';
import { insertRow, updateRow } from './crud.js';
import { projects as schema } from './schemas.js';

const SELECT = `
  SELECT p.*,
    COALESCE((SELECT json_agg(t.name ORDER BY t.display_order, t.id)
              FROM project_technologies t WHERE t.project_id = p.id), '[]'::json) AS technologies,
    COALESCE((SELECT json_agg(json_build_object('id', i.id, 'url', i.url, 'alt', i.alt, 'caption', i.caption)
                              ORDER BY i.display_order, i.id)
              FROM project_images i WHERE i.project_id = p.id), '[]'::json) AS images
  FROM projects p`;

export const listProjects = ({ publishedOnly }) =>
  query(`${SELECT} ${publishedOnly ? 'WHERE p.is_published' : ''} ORDER BY p.display_order, p.id`);

export async function getProjectBySlug(slug) {
  const [row] = await query(`${SELECT} WHERE p.slug = $1 AND p.is_published`, [slug]);
  return row ?? null;
}

export async function getProjectById(id) {
  const [row] = await query(`${SELECT} WHERE p.id = $1`, [id]);
  return row ?? null;
}

async function setTechnologies(projectId, names) {
  await query(
    `WITH del AS (DELETE FROM project_technologies WHERE project_id = $1::int)
     INSERT INTO project_technologies (project_id, name, display_order)
     SELECT $1::int, n.name, (n.ord - 1)::int FROM unnest($2::text[]) WITH ORDINALITY AS n(name, ord)`,
    [projectId, names],
  );
}

async function setImages(projectId, images) {
  await query(
    `WITH del AS (DELETE FROM project_images WHERE project_id = $1::int)
     INSERT INTO project_images (project_id, url, alt, caption, display_order)
     SELECT $1::int, i.url, NULLIF(i.alt, ''), NULLIF(i.caption, ''), (i.ord - 1)::int
     FROM unnest($2::text[], $3::text[], $4::text[]) WITH ORDINALITY AS i(url, alt, caption, ord)`,
    [projectId, images.map((i) => i.url), images.map((i) => i.alt ?? ''), images.map((i) => i.caption ?? '')],
  );
}

export async function createProject(input) {
  const { technologies, images, ...fields } = schema.create.parse(input);
  const row = await insertRow('projects', fields);
  if (technologies?.length) await setTechnologies(row.id, technologies);
  if (images?.length) await setImages(row.id, images);
  return getProjectById(row.id);
}

export async function updateProject(id, input) {
  const { technologies, images, ...fields } = schema.update.parse(input);
  const before = await getProjectById(id);
  if (!before) throw new HttpError(404, 'Not found.');
  await updateRow('projects', id, fields);
  if (technologies) await setTechnologies(id, technologies);
  if (images) await setImages(id, images);

  const after = await getProjectById(id);
  const oldFiles = [before.main_image_url, ...before.images.map((i) => i.url)];
  const newFiles = new Set([after.main_image_url, ...after.images.map((i) => i.url)]);
  for (const url of oldFiles) if (url && !newFiles.has(url)) await deleteFileIfUnused(url);
  return after;
}

export async function deleteProject(id) {
  const row = await getProjectById(id);
  if (!row) throw new HttpError(404, 'Not found.');
  await query('DELETE FROM projects WHERE id = $1', [id]); // images and technologies cascade
  for (const url of [row.main_image_url, ...row.images.map((i) => i.url)]) await deleteFileIfUnused(url);
}
