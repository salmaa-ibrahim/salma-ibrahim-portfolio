import { useState } from 'react';
import { api } from '../../../services/api.js';
import { Checkbox, ItemRow, Message, TextArea, TextField, arrayToLines, errorText, linesToArray, swapOrder, useAdminList } from '../AdminUI.jsx';

const EMPTY = { position: '', company: '', start_date: '', end_date: '', is_current: false, description: '', highlights: [], is_published: true };

export default function Experience() {
  const { items: experiences, error, refresh } = useAdminList('/admin/experiences');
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
      <h1>Experience</h1>
      <Message text={error || message} type="error" />
      {editing ? (
        <ExperienceForm experience={editing} onCancel={() => setEditing(null)} onSaved={() => { setEditing(null); refresh(); }} />
      ) : (
        <button type="button" className="add-button" onClick={() => setEditing(EMPTY)}>+ Add experience</button>
      )}
      {experiences && (
        <ul className="item-list admin-card">
          {experiences.map((item, index) => (
            <ItemRow
              key={item.id}
              title={item.position}
              subtitle={`${item.company}${item.start_date ? ` · ${item.start_date} – ${item.is_current ? 'Present' : item.end_date || ''}` : ''}`}
              badges={[item.is_current && 'Current', !item.is_published && 'Hidden'].filter(Boolean)}
              isVisible={item.is_published}
              onUp={index > 0 ? () => run(() => swapOrder('experiences', experiences, item, experiences[index - 1])) : undefined}
              onDown={index < experiences.length - 1 ? () => run(() => swapOrder('experiences', experiences, item, experiences[index + 1])) : undefined}
              onToggleVisible={() => run(() => api(`/admin/experiences/${item.id}`, { method: 'PATCH', body: { is_published: !item.is_published } }))}
              onEdit={() => setEditing(item)}
              onDelete={() => window.confirm(`Delete “${item.position}”?`) && run(() => api(`/admin/experiences/${item.id}`, { method: 'DELETE' }))}
            />
          ))}
        </ul>
      )}
    </>
  );
}

function ExperienceForm({ experience, onCancel, onSaved }) {
  const [form, setForm] = useState({
    position: experience.position,
    company: experience.company,
    start_date: experience.start_date ?? '',
    end_date: experience.end_date ?? '',
    is_current: experience.is_current,
    description: experience.description ?? '',
    highlightsText: arrayToLines(experience.highlights),
    is_published: experience.is_published,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const set = (key) => (value) => setForm({ ...form, [key]: value });

  async function save(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    const { highlightsText, ...rest } = form;
    const body = { ...rest, highlights: linesToArray(highlightsText) };
    try {
      if (experience.id) await api(`/admin/experiences/${experience.id}`, { method: 'PATCH', body });
      else await api('/admin/experiences', { method: 'POST', body });
      onSaved();
    } catch (err) {
      setError(errorText(err));
      setSaving(false);
    }
  }

  return (
    <form className="admin-card" onSubmit={save}>
      <h2>{experience.id ? 'Edit experience' : 'New experience'}</h2>
      <TextField label="Position" value={form.position} onChange={set('position')} required />
      <TextField label="Company / client" value={form.company} onChange={set('company')} required />
      <div className="two-cols">
        <TextField label="Start date" value={form.start_date} onChange={set('start_date')} placeholder="2024" hint="Free text, e.g. “2024” or “Jan 2024”." />
        <TextField label="End date" value={form.end_date} onChange={set('end_date')} placeholder="2025" />
      </div>
      <Checkbox label="I currently work here" checked={form.is_current} onChange={set('is_current')} hint="The website shows “Present” instead of the end date." />
      <TextArea label="Description" value={form.description} onChange={set('description')} rows={4} />
      <TextArea label="Highlights" value={form.highlightsText} onChange={set('highlightsText')} rows={5} hint="One per line. The website shows the first 3." />
      <Checkbox label="Show on the website" checked={form.is_published} onChange={set('is_published')} />
      <Message text={error} type="error" />
      <div className="row">
        <button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save experience'}</button>
        <button type="button" className="secondary" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
