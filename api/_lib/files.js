import { put, del } from '@vercel/blob';
import { query } from './db.js';
import { HttpError, readBody, send } from './http.js';

const MAX_UPLOAD_BYTES = 4_000_000; // Vercel Functions accept request bodies up to 4.5 MB

// Types are decided from the file's first bytes, never from the browser's claim or the file name.
function detectType(buf) {
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { kind: 'image', type: 'image/jpeg', ext: 'jpg' };
  if (buf.length > 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { kind: 'image', type: 'image/png', ext: 'png' };
  if (buf.length > 12 && buf.subarray(0, 4).toString('latin1') === 'RIFF' && buf.subarray(8, 12).toString('latin1') === 'WEBP') return { kind: 'image', type: 'image/webp', ext: 'webp' };
  if (buf.length > 5 && buf.subarray(0, 5).toString('latin1') === '%PDF-') return { kind: 'pdf', type: 'application/pdf', ext: 'pdf' };
  return null;
}

const slugify = (name) =>
  name
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'file';

export const isBlobUrl = (url) => {
  try {
    return new URL(url).hostname.endsWith('.public.blob.vercel-storage.com');
  } catch {
    return false;
  }
};

export async function handleUpload(req, res, searchParams) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) throw new HttpError(500, 'File storage is not configured (BLOB_READ_WRITE_TOKEN).');
  const wanted = searchParams.get('kind');
  if (wanted !== 'image' && wanted !== 'pdf') throw new HttpError(400, 'kind must be "image" or "pdf".');

  const buf = await readBody(req, MAX_UPLOAD_BYTES);
  if (!buf.length) throw new HttpError(400, 'No file received.');
  const detected = detectType(buf);
  if (!detected || detected.kind !== wanted) {
    throw new HttpError(415, wanted === 'image' ? 'Only JPG, PNG or WebP images are allowed.' : 'Only PDF files are allowed.');
  }

  const filename = (searchParams.get('filename') || 'file').slice(0, 200);
  const alt = (searchParams.get('alt') || '').slice(0, 200) || null;
  const blob = await put(`uploads/${wanted}/${slugify(filename)}.${detected.ext}`, buf, {
    access: 'public',
    contentType: detected.type,
    addRandomSuffix: true,
  });
  const [media] = await query(
    `INSERT INTO media (url, pathname, filename, content_type, size_bytes, alt_text)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
    [blob.url, blob.pathname, filename, detected.type, buf.length, alt],
  );
  send(res, 201, media);
}

export async function isFileInUse(url) {
  const [row] = await query(
    `SELECT (
       EXISTS (SELECT 1 FROM profiles WHERE photo_url = $1)
       OR EXISTS (SELECT 1 FROM certifications WHERE image_url = $1)
       OR EXISTS (SELECT 1 FROM projects WHERE main_image_url = $1)
       OR EXISTS (SELECT 1 FROM project_images WHERE url = $1)
       OR EXISTS (SELECT 1 FROM resume WHERE file_url = $1)
     ) AS used`,
    [url],
  );
  return row.used;
}

// Removes an uploaded file from storage and the Media Library, but only if no content still points at it.
export async function deleteFileIfUnused(url) {
  if (!url || !isBlobUrl(url)) return;
  if (await isFileInUse(url)) return;
  try {
    await del(url);
  } catch (err) {
    console.error('Blob delete failed:', err.message);
  }
  await query('DELETE FROM media WHERE url = $1', [url]);
}
