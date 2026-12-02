import { useEffect, useState } from 'react';
import { api } from '../../../services/api.js';
import { Message, TextField, errorText } from '../AdminUI.jsx';

// Contact details shown in the “Let’s Connect” section, the hero icons and the footer.
export default function Contact() {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ text: '', type: 'success' });

  useEffect(() => {
    Promise.all([api('/admin/profile'), api('/admin/settings')])
      .then(([p, settings]) => setForm({
        location: p?.location ?? '',
        email: p?.email ?? '',
        phone: p?.phone ?? '',
        whatsapp: p?.whatsapp ?? '',
        linkedin_url: p?.linkedin_url ?? '',
        github_url: p?.github_url ?? '',
        contact_cta: settings?.contact_cta ?? '',
      }))
      .catch((err) => setMessage({ text: errorText(err), type: 'error' }));
  }, []);

  const set = (key) => (value) => setForm({ ...form, [key]: value });

  async function save(event) {
    event.preventDefault();
    setSaving(true);
    setMessage({ text: '', type: 'success' });
    const { contact_cta, ...profileFields } = form;
    try {
      await api('/admin/profile', { method: 'PUT', body: profileFields });
      await api('/admin/settings', { method: 'PUT', body: { contact_cta } });
      setMessage({ text: 'Saved. Your contact details are updated.', type: 'success' });
    } catch (err) {
      setMessage({ text: errorText(err), type: 'error' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <h1>Contact</h1>
      {!form && <Message text={message.text} type={message.type} />}
      {form && (
        <form className="admin-card" onSubmit={save}>
          <TextField label="Intro sentence" value={form.contact_cta} onChange={set('contact_cta')} hint="Shown under “Let’s Connect”." />
          <TextField label="Location" value={form.location} onChange={set('location')} />
          <TextField label="Email" type="email" value={form.email} onChange={set('email')} />
          <TextField label="Phone" value={form.phone} onChange={set('phone')} placeholder="+20 1xx xxx xxxx" />
          <TextField label="WhatsApp" value={form.whatsapp} onChange={set('whatsapp')} hint="Numbers starting with 0 are treated as Egyptian (+20) for the WhatsApp link." />
          <TextField label="LinkedIn link" value={form.linkedin_url} onChange={set('linkedin_url')} placeholder="https://www.linkedin.com/in/..." />
          <TextField label="GitHub link" value={form.github_url} onChange={set('github_url')} placeholder="https://github.com/..." />
          <Message text={message.text} type={message.type} />
          <button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
        </form>
      )}
    </>
  );
}
