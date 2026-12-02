import { useState } from 'react';
import { api } from '../../../services/api.js';
import { Checkbox, ItemRow, Message, SelectField, TextField, errorText, swapOrder, useAdminList } from '../AdminUI.jsx';

const CATEGORIES = ['Frontend', 'Tools', 'Other', 'Soft Skills'];
const EMPTY = { name: '', category: 'Frontend', is_published: true };

export default function Skills() {
  const { items: skills, error, refresh } = useAdminList('/admin/skills');
  const [editing, setEditing] = useState(null); // null = form closed, EMPTY = new skill, a skill = editing it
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

  // Skills are shown in groups, so "up" and "down" move a skill inside its own category.
  function neighbour(skill, direction) {
    const group = skills.filter((s) => s.category === skill.category);
    return group[group.indexOf(skill) + direction];
  }

  const categoriesInUse = [...new Set([...CATEGORIES, ...(skills || []).map((s) => s.category)])];

  return (
    <>
      <h1>Skills</h1>
      <Message text={error || message} type="error" />
      {editing ? (
        <SkillForm
          skill={editing}
          onCancel={() => setEditing(null)}
          onSaved={() => { setEditing(null); refresh(); }}
        />
      ) : (
        <button type="button" className="add-button" onClick={() => setEditing(EMPTY)}>+ Add skill</button>
      )}
      {skills && categoriesInUse.map((category) => {
        const group = skills.filter((s) => s.category === category);
        if (!group.length) return null;
        return (
          <div className="admin-card" key={category}>
            <h2>{category}</h2>
            <ul className="item-list">
              {group.map((skill) => (
                <ItemRow
                  key={skill.id}
                  title={skill.name}
                  badges={skill.is_published ? [] : ['Hidden']}
                  isVisible={skill.is_published}
                  onUp={neighbour(skill, -1) && (() => run(() => swapOrder('skills', skills, skill, neighbour(skill, -1))))}
                  onDown={neighbour(skill, 1) && (() => run(() => swapOrder('skills', skills, skill, neighbour(skill, 1))))}
                  onToggleVisible={() => run(() => api(`/admin/skills/${skill.id}`, { method: 'PATCH', body: { is_published: !skill.is_published } }))}
                  onEdit={() => setEditing(skill)}
                  onDelete={() => window.confirm(`Delete “${skill.name}”?`) && run(() => api(`/admin/skills/${skill.id}`, { method: 'DELETE' }))}
                />
              ))}
            </ul>
          </div>
        );
      })}
    </>
  );
}

function SkillForm({ skill, onCancel, onSaved }) {
  const [form, setForm] = useState({ name: skill.name, category: skill.category, is_published: skill.is_published });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const set = (key) => (value) => setForm({ ...form, [key]: value });
  const categories = CATEGORIES.includes(form.category) ? CATEGORIES : [...CATEGORIES, form.category];

  async function save(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (skill.id) await api(`/admin/skills/${skill.id}`, { method: 'PATCH', body: form });
      else await api('/admin/skills', { method: 'POST', body: form });
      onSaved();
    } catch (err) {
      setError(errorText(err));
      setSaving(false);
    }
  }

  return (
    <form className="admin-card" onSubmit={save}>
      <h2>{skill.id ? 'Edit skill' : 'New skill'}</h2>
      <TextField label="Skill name" value={form.name} onChange={set('name')} required />
      <SelectField label="Category" value={form.category} onChange={set('category')} options={categories} />
      <Checkbox label="Show on the website" checked={form.is_published} onChange={set('is_published')} />
      <Message text={error} type="error" />
      <div className="row">
        <button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save skill'}</button>
        <button type="button" className="secondary" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
