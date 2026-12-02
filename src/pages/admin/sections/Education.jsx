import { useState } from 'react';
import { api } from '../../../services/api.js';
import { Checkbox, ItemRow, Message, TextArea, TextField, errorText, swapOrder, useAdminList } from '../AdminUI.jsx';

const EMPTY = { institution: '', degree: '', field: '', start_date: '', end_date: '', grade: '', description: '', is_published: true };

export default function Education() {
  const { items: education, error, refresh } = useAdminList('/admin/education');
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
      <h1>Education</h1>
      <Message text={error || message} type="error" />
      {editing ? (
        <EducationForm education={editing} onCancel={() => setEditing(null)} onSaved={() => { setEditing(null); refresh(); }} />
      ) : (
        <button type="button" className="add-button" onClick={() => setEditing(EMPTY)}>+ Add education</button>
      )}
      {education && (
        <ul className="item-list admin-card">
          {education.map((item, index) => (
            <ItemRow
              key={item.id}
              title={item.institution}
              subtitle={[item.degree, item.field].filter(Boolean).join(' in ')}
              badges={item.is_published ? [] : ['Hidden']}
              isVisible={item.is_published}
              onUp={index > 0 ? () => run(() => swapOrder('education', education, item, education[index - 1])) : undefined}
              onDown={index < education.length - 1 ? () => run(() => swapOrder('education', education, item, education[index + 1])) : undefined}
              onToggleVisible={() => run(() => api(`/admin/education/${item.id}`, { method: 'PATCH', body: { is_published: !item.is_published } }))}
              onEdit={() => setEditing(item)}
              onDelete={() => window.confirm(`Delete “${item.institution}”?`) && run(() => api(`/admin/education/${item.id}`, { method: 'DELETE' }))}
            />
          ))}
        </ul>
      )}
    </>
  );
}

function EducationForm({ education, onCancel, onSaved }) {
  const [form, setForm] = useState({
    institution: education.institution,
    degree: education.degree ?? '',
    field: education.field ?? '',
    start_date: education.start_date ?? '',
    end_date: education.end_date ?? '',
    grade: education.grade ?? '',
    description: education.description ?? '',
    is_published: education.is_published,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const set = (key) => (value) => setForm({ ...form, [key]: value });

  async function save(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (education.id) await api(`/admin/education/${education.id}`, { method: 'PATCH', body: form });
      else await api('/admin/education', { method: 'POST', body: form });
      onSaved();
    } catch (err) {
      setError(errorText(err));
      setSaving(false);
    }
  }

  return (
    <form className="admin-card" onSubmit={save}>
      <h2>{education.id ? 'Edit education' : 'New education'}</h2>
      <TextField label="Institution" value={form.institution} onChange={set('institution')} required />
      <TextField label="Degree / program" value={form.degree} onChange={set('degree')} placeholder="Bachelor's Degree" />
      <TextField label="Department" value={form.field} onChange={set('field')} placeholder="Computer Engineering" hint="Shown as “Degree in Department”." />
      <div className="two-cols">
        <TextField label="Start year" value={form.start_date} onChange={set('start_date')} hint="The website shows the years only when a start year is filled in." />
        <TextField label="Graduation year" value={form.end_date} onChange={set('end_date')} />
      </div>
      <TextField label="Grade" value={form.grade} onChange={set('grade')} />
      <TextArea label="Description" value={form.description} onChange={set('description')} rows={3} />
      <Checkbox label="Show on the website" checked={form.is_published} onChange={set('is_published')} />
      <Message text={error} type="error" />
      <div className="row">
        <button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save education'}</button>
        <button type="button" className="secondary" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
