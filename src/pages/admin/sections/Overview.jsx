import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../../services/api.js';
import { Message, errorText } from '../AdminUI.jsx';

// Each card links to the section that edits it.
const CARDS = [
  ['projects', 'Projects', 'projects'],
  ['skills', 'Skills', 'skills'],
  ['experiences', 'Experience', 'experience'],
  ['education', 'Education', 'education'],
  ['certifications', 'Certificates', 'certificates'],
];

export default function Overview() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/admin/stats').then(setStats).catch((err) => setError(errorText(err)));
  }, []);

  return (
    <>
      <h1>Overview</h1>
      <p className="admin-note">Everything you change here is saved to the database and appears on your public portfolio.</p>
      <Message text={error} type="error" />
      {stats && (
        <>
          <div className="admin-stats">
            {CARDS.map(([countKey, label, page]) => (
              <Link key={countKey} to={`/admin/${page}`} className="admin-card stat">
                <strong>{stats.counts[countKey]}</strong>
                <span>{label}</span>
              </Link>
            ))}
          </div>
          <div className="admin-card">
            <h2>Recently updated</h2>
            <ul className="plain-list">
              {stats.recent.map((item, index) => <li key={index}><b>{item.type}</b>: {item.title}</li>)}
            </ul>
          </div>
        </>
      )}
    </>
  );
}
