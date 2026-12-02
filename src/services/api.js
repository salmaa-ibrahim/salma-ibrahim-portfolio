// Same-origin API client. No URLs or secrets are hardcoded.
export class ApiError extends Error {
  constructor(message, status, fields) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

async function parse(res) {
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(body.error || 'Something went wrong', res.status, body.fields);
  return body;
}

export async function api(path, { method = 'GET', body } = {}) {
  const res = await fetch(`/api${path}`, {
    method,
    credentials: 'same-origin',
    headers: {
      'X-Requested-With': 'portfolio',
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  return parse(res);
}

// kind: 'image' | 'pdf'. Sends the raw file; the server validates it by content, not by name.
export async function uploadFile(file, kind, altText = '') {
  const qs = new URLSearchParams({ kind, filename: file.name, alt: altText });
  const res = await fetch(`/api/admin/upload?${qs}`, {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'X-Requested-With': 'portfolio' },
    body: file,
  });
  return parse(res);
}
