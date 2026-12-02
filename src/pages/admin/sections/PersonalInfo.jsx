import { useEffect, useState } from 'react';
import { api, uploadFile } from '../../../services/api.js';
import { ImageField, Message, TextArea, TextField, errorText, useAdminList } from '../AdminUI.jsx';

// Name, job title, hero text, profile photo and the CV (PDF).
export default function PersonalInfo() {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ text: '', type: 'success' });

  useEffect(() => {
    api('/admin/profile')
      .then((p) => setForm({
        full_name: p?.full_name ?? '',
        job_title: p?.job_title ?? '',
        hero_text: p?.hero_text ?? '',
        photo_url: p?.photo_url ?? '',
        photo_alt: p?.photo_alt ?? '',
      }))
      .catch((err) => setMessage({ text: errorText(err), type: 'error' }));
  }, []);

  const set = (key) => (value) => setForm({ ...form, [key]: value });

  async function save(event) {
    event.preventDefault();
    setSaving(true);
    setMessage({ text: '', type: 'success' });
    try {
      await api('/admin/profile', { method: 'PUT', body: form });
      setMessage({ text: 'Saved. Your public portfolio now shows the new information.', type: 'success' });
    } catch (err) {
      setMessage({ text: errorText(err), type: 'error' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <h1>Personal Info</h1>
      {!form && <Message text={message.text} type={message.type} />}
      {form && (
        <form className="admin-card" onSubmit={save}>
          <TextField label="Full name" value={form.full_name} onChange={set('full_name')} required />
          <TextField label="Job title" value={form.job_title} onChange={set('job_title')} required hint="Only the text before a “|” is shown on the website." />
          <TextArea label="Hero description" value={form.hero_text} onChange={set('hero_text')} rows={3} hint="The short sentence under your name at the top of the website." />
          <ImageField label="Profile photo" value={form.photo_url} onChange={set('photo_url')} hint="JPG, PNG or WebP, up to 4 MB. Portrait photos (about 4:5) look best." />
          <TextField label="Photo description (for accessibility)" value={form.photo_alt} onChange={set('photo_alt')} />
          <Message text={message.text} type={message.type} />
          <button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
        </form>
      )}
      <CvUpload />
    </>
  );
}

// The CV is a PDF. The newest upload becomes the one visitors download.
function CvUpload() {
  const { items: resumes, refresh } = useAdminList('/admin/resume');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState({ text: '', type: 'success' });
  const current = resumes?.find((r) => r.is_active);

  async function chooseFile(event) {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file) return;
    if (file.size > 4_000_000) {
      setMessage({ text: 'This PDF is larger than 4 MB. Please compress it first.', type: 'error' });
      return;
    }
    setBusy(true);
    setMessage({ text: '', type: 'success' });
    try {
      const media = await uploadFile(file, 'pdf');
      await api('/admin/resume', { method: 'POST', body: { media_id: media.id } });
      setMessage({ text: 'New CV uploaded. The “Look at My CV” button now downloads it.', type: 'success' });
      refresh();
    } catch (err) {
      setMessage({ text: errorText(err), type: 'error' });
    } finally {
      setBusy(false);
    }
  }

  async function removeCv() {
    if (!window.confirm('Remove the CV? The CV button on the website will be disabled.')) return;
    try {
      await api(`/admin/resume/${current.id}`, { method: 'DELETE' });
      refresh();
    } catch (err) {
      setMessage({ text: errorText(err), type: 'error' });
    }
  }

  return (
    <div className="admin-card">
      <h2>CV (PDF)</h2>
      {current ? <p>Current CV: <a href={current.file_url} target="_blank" rel="noopener noreferrer">{current.file_name || 'Open CV'}</a></p> : <p className="admin-note">No CV uploaded yet.</p>}
      <div className="row">
        <label className="button-like">
          {busy ? 'Uploading…' : current ? 'Upload a new CV' : 'Upload CV'}
          <input type="file" accept="application/pdf" onChange={chooseFile} disabled={busy} hidden />
        </label>
        {current && <button type="button" className="danger" onClick={removeCv}>Remove CV</button>}
      </div>
      <Message text={message.text} type={message.type} />
    </div>
  );
}
