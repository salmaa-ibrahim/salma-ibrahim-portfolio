import { useEffect, useState } from 'react';
import { api, uploadFile } from '../../services/api.js';

// Small building blocks shared by every dashboard section.
// Keeping them here means each section file only has to describe its own fields.

// ---------- Form fields ----------

export function TextField({ label, value, onChange, hint, type = 'text', required = false, placeholder }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input type={type} value={value ?? ''} required={required} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      {hint && <small>{hint}</small>}
    </label>
  );
}

export function TextArea({ label, value, onChange, hint, rows = 4 }) {
  return (
    <label className="field">
      <span>{label}</span>
      <textarea rows={rows} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
      {hint && <small>{hint}</small>}
    </label>
  );
}

export function SelectField({ label, value, onChange, options }) {
  return (
    <label className="field">
      <span>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
    </label>
  );
}

export function Checkbox({ label, checked, onChange, hint }) {
  return (
    <label className="check">
      <input type="checkbox" checked={Boolean(checked)} onChange={(e) => onChange(e.target.checked)} />
      <span>{label}{hint && <small>{hint}</small>}</span>
    </label>
  );
}

// ---------- Images ----------

const MAX_IMAGE_SIZE = 4_000_000; // the server accepts up to about 4 MB

// Shows the current image and lets you upload a new one. Calls onChange(newUrl), or onChange('') to remove it.
export function ImageField({ label, value, onChange, hint }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  async function chooseFile(event) {
    const file = event.target.files[0];
    event.target.value = ''; // lets you pick the same file again later
    if (!file) return;
    if (file.size > MAX_IMAGE_SIZE) {
      setError('This image is larger than 4 MB. Please choose a smaller one (JPG, PNG or WebP).');
      return;
    }
    setUploading(true);
    setError('');
    try {
      const media = await uploadFile(file, 'image');
      onChange(media.url);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="field">
      <span>{label}</span>
      {value ? <img className="image-preview" src={value} alt="Current" /> : <div className="image-empty">No image yet</div>}
      <div className="row">
        <label className="button-like">
          {uploading ? 'Uploading…' : value ? 'Change image' : 'Upload image'}
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={chooseFile} disabled={uploading} hidden />
        </label>
        {value && <button type="button" className="secondary" onClick={() => onChange('')}>Remove</button>}
      </div>
      {hint && <small>{hint}</small>}
      {error && <p className="admin-error">{error}</p>}
    </div>
  );
}

// ---------- Messages ----------

export function Message({ text, type = 'success' }) {
  if (!text) return null;
  return <p className={type === 'error' ? 'admin-error' : 'admin-success'} role={type === 'error' ? 'alert' : 'status'}>{text}</p>;
}

// Turns an API error into one readable sentence, including which field was wrong.
export function errorText(err) {
  const fields = err.fields ? Object.entries(err.fields).map(([name, text]) => `${name}: ${text}`) : [];
  return [err.message, ...fields].join(' — ');
}

// ---------- Lists (Skills, Experience, ...) ----------

// Loads a list from the API. Call refresh() after you change something to load it again.
export function useAdminList(path) {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);

  useEffect(() => {
    api(path).then(setItems).catch((err) => setError(errorText(err)));
  }, [path, version]);

  return { items, error, refresh: () => setVersion((v) => v + 1) };
}

// Swaps two items in the display order. `resource` is the API name, e.g. 'skills'.
export async function swapOrder(resource, allItems, itemA, itemB) {
  const ids = allItems.map((item) => item.id);
  const a = ids.indexOf(itemA.id);
  const b = ids.indexOf(itemB.id);
  [ids[a], ids[b]] = [ids[b], ids[a]];
  await api(`/admin/${resource}/reorder`, { method: 'POST', body: { ids } });
}

// One line in a list: title, small text, badges and the action buttons.
// Pass onUp / onDown as undefined to hide that arrow (first / last item).
export function ItemRow({ image, title, subtitle, badges = [], isVisible, onUp, onDown, onToggleVisible, onEdit, onDelete }) {
  return (
    <li className={`item-row${isVisible === false ? ' is-hidden' : ''}`}>
      {image && <img className="item-thumb" src={image} alt="" />}
      <div className="item-text">
        <strong>{title}</strong>
        {subtitle && <span>{subtitle}</span>}
        <span className="badges">{badges.map((badge) => <em key={badge}>{badge}</em>)}</span>
      </div>
      <div className="item-actions">
        <button type="button" className="secondary" onClick={onUp} disabled={!onUp} aria-label="Move up">↑</button>
        <button type="button" className="secondary" onClick={onDown} disabled={!onDown} aria-label="Move down">↓</button>
        {onToggleVisible && <button type="button" className="secondary" onClick={onToggleVisible}>{isVisible ? 'Hide' : 'Show'}</button>}
        <button type="button" onClick={onEdit}>Edit</button>
        <button type="button" className="danger" onClick={onDelete}>Delete</button>
      </div>
    </li>
  );
}

// ---------- Text helpers ----------

// "one per line" textarea  <->  array
export const linesToArray = (text) => text.split('\n').map((line) => line.trim()).filter(Boolean);
export const arrayToLines = (array) => (array || []).join('\n');

// "React, Vite, CSS" input  <->  array
export const commaToArray = (text) => text.split(',').map((part) => part.trim()).filter(Boolean);
export const arrayToComma = (array) => (array || []).join(', ');
