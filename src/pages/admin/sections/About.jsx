import { useEffect, useState } from 'react';
import { api } from '../../../services/api.js';
import { Message, TextArea, TextField, errorText } from '../AdminUI.jsx';

// The About text and the highlight lines shown next to it.
// The website shows each highlight with an icon, in the order below.
export default function About() {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ text: '', type: 'success' });

  useEffect(() => {
    api('/admin/profile')
      .then((p) => {
        const highlights = p?.about_highlights ?? [];
        setForm({
          bio: p?.bio ?? '',
          highlight1: highlights[0] ?? '',
          highlight2: highlights[1] ?? '',
          highlight3: highlights[2] ?? '',
          // Any highlights after the third are kept as they are.
          extraHighlights: highlights.slice(3),
        });
      })
      .catch((err) => setMessage({ text: errorText(err), type: 'error' }));
  }, []);

  const set = (key) => (value) => setForm({ ...form, [key]: value });

  async function save(event) {
    event.preventDefault();
    setSaving(true);
    setMessage({ text: '', type: 'success' });
    const highlights = [form.highlight1, form.highlight2, form.highlight3, ...form.extraHighlights]
      .map((text) => text.trim())
      .filter(Boolean);
    try {
      await api('/admin/profile', { method: 'PUT', body: { bio: form.bio, about_highlights: highlights } });
      setMessage({ text: 'Saved. Your About section is updated.', type: 'success' });
    } catch (err) {
      setMessage({ text: errorText(err), type: 'error' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <h1>About</h1>
      {!form && <Message text={message.text} type={message.type} />}
      {form && (
        <form className="admin-card" onSubmit={save}>
          <TextArea label="About text" value={form.bio} onChange={set('bio')} rows={7} hint="Up to 1500 characters." />
          <h2>Highlights</h2>
          <TextField label="Highlight 1" value={form.highlight1} onChange={set('highlight1')} />
          <TextField label="Highlight 2" value={form.highlight2} onChange={set('highlight2')} />
          <TextField label="Highlight 3" value={form.highlight3} onChange={set('highlight3')} />
          <Message text={message.text} type={message.type} />
          <button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
        </form>
      )}
    </>
  );
}
