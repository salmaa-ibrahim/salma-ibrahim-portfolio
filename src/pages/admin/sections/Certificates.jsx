import { useState } from 'react';
import { api } from '../../../services/api.js';
import { Checkbox, ImageField, ItemRow, Message, TextField, errorText, swapOrder, useAdminList } from '../AdminUI.jsx';

const EMPTY = { title: '', organization: '', issued_date: '', image_url: '', image_alt: '', certificate_url: '', is_published: true };

export default function Certificates() {
  const { items: certificates, error, refresh } = useAdminList('/admin/certifications');
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState('');

  async function run(action) {
    setMessage('');
    try {
      await action();
      refresh();
    } catch (err) {
      setMessage(errorText(err));
    }
  }

  return (
    <>
      <h1>Certificates</h1>
      <Message text={error || message} type="error" />
      {editing ? (
        <CertificateForm certificate={editing} onCancel={() => setEditing(null)} onSaved={() => { setEditing(null); refresh(); }} />
      ) : (
        <button type="button" className="add-button" onClick={() => setEditing(EMPTY)}>+ Add certificate</button>
      )}
      {certificates && (
        <ul className="item-list admin-card">
          {certificates.map((item, index) => (
            <ItemRow
              key={item.id}
              image={item.image_url}
              title={item.title}
              subtitle={[item.organization, item.issued_date].filter(Boolean).join(' · ')}
              badges={item.is_published ? [] : ['Hidden']}
              isVisible={item.is_published}
              onUp={index > 0 ? () => run(() => swapOrder('certifications', certificates, item, certificates[index - 1])) : undefined}
              onDown={index < certificates.length - 1 ? () => run(() => swapOrder('certifications', certificates, item, certificates[index + 1])) : undefined}
              onToggleVisible={() => run(() => api(`/admin/certifications/${item.id}`, { method: 'PATCH', body: { is_published: !item.is_published } }))}
              onEdit={() => setEditing(item)}
              onDelete={() => window.confirm(`Delete “${item.title}”?`) && run(() => api(`/admin/certifications/${item.id}`, { method: 'DELETE' }))}
            />
          ))}
        </ul>
      )}
    </>
  );
}

function CertificateForm({ certificate, onCancel, onSaved }) {
  const [form, setForm] = useState({
    title: certificate.title,
    organization: certificate.organization ?? '',
    issued_date: certificate.issued_date ?? '',
    image_url: certificate.image_url ?? '',
    image_alt: certificate.image_alt ?? '',
    certificate_url: certificate.certificate_url ?? '',
    is_published: certificate.is_published,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const set = (key) => (value) => setForm({ ...form, [key]: value });

  async function save(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (certificate.id) await api(`/admin/certifications/${certificate.id}`, { method: 'PATCH', body: form });
      else await api('/admin/certifications', { method: 'POST', body: form });
      onSaved();
    } catch (err) {
      setError(errorText(err));
      setSaving(false);
    }
  }

  return (
    <form className="admin-card" onSubmit={save}>
      <h2>{certificate.id ? 'Edit certificate' : 'New certificate'}</h2>
      <TextField label="Certificate / course name" value={form.title} onChange={set('title')} required />
      <TextField label="Organization" value={form.organization} onChange={set('organization')} />
      <TextField label="Year" value={form.issued_date} onChange={set('issued_date')} placeholder="2024" />
      <ImageField label="Certificate image" value={form.image_url} onChange={set('image_url')} hint="JPG, PNG or WebP, up to 4 MB." />
      <TextField label="Image description (for accessibility)" value={form.image_alt} onChange={set('image_alt')} />
      <TextField label="Certificate link (optional)" value={form.certificate_url} onChange={set('certificate_url')} placeholder="https://..." />
      <Checkbox label="Show on the website" checked={form.is_published} onChange={set('is_published')} />
      <Message text={error} type="error" />
      <div className="row">
        <button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save certificate'}</button>
        <button type="button" className="secondary" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
