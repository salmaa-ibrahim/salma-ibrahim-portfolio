import { useEffect, useState } from 'react';
import { NavLink, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { api } from '../../services/api.js';
import Overview from './sections/Overview.jsx';
import PersonalInfo from './sections/PersonalInfo.jsx';
import About from './sections/About.jsx';
import Skills from './sections/Skills.jsx';
import Experience from './sections/Experience.jsx';
import Education from './sections/Education.jsx';
import Certificates from './sections/Certificates.jsx';
import Projects from './sections/Projects.jsx';
import Contact from './sections/Contact.jsx';
import '../../styles/admin.css';

// The sidebar menu: [url part, text]. The page for each one is chosen in the <Routes> below.
const MENU = [
  ['dashboard', 'Overview'],
  ['personal', 'Personal Info'],
  ['about', 'About'],
  ['skills', 'Skills'],
  ['experience', 'Experience'],
  ['education', 'Education'],
  ['certificates', 'Certificates'],
  ['projects', 'Projects'],
  ['contact', 'Contact'],
];

// The protected admin area: a sidebar plus the section you picked.
// The server checks the login on every /api/admin request. This page only redirects you to the login screen.
export default function Dashboard() {
  const navigate = useNavigate();
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    document.title = 'Admin dashboard';
    api('/auth/me').then(
      () => setSignedIn(true),
      () => navigate('/admin/login', { replace: true }),
    );
  }, [navigate]);

  async function signOut() {
    await api('/auth/logout', { method: 'POST' }).catch(() => {});
    navigate('/admin/login', { replace: true });
  }

  if (!signedIn) return <main className="admin-login"><p>Loading…</p></main>;

  return (
    <div className="admin-shell">
      <meta name="robots" content="noindex" />
      <aside className="admin-sidebar">
        <p className="admin-brand">Portfolio admin</p>
        <nav aria-label="Dashboard sections">
          {MENU.map(([path, label]) => (
            <NavLink key={path} to={`/admin/${path}`}>{label}</NavLink>
          ))}
        </nav>
        <div className="admin-sidebar-footer">
          <a href="/" target="_blank" rel="noopener noreferrer">View website ↗</a>
          <button type="button" className="secondary" onClick={signOut}>Sign out</button>
        </div>
      </aside>

      <main className="admin-main">
        <Routes>
          <Route path="dashboard" element={<Overview />} />
          <Route path="personal" element={<PersonalInfo />} />
          <Route path="about" element={<About />} />
          <Route path="skills" element={<Skills />} />
          <Route path="experience" element={<Experience />} />
          <Route path="education" element={<Education />} />
          <Route path="certificates" element={<Certificates />} />
          <Route path="projects" element={<Projects />} />
          <Route path="contact" element={<Contact />} />
          {/* /admin and any unknown address go to the Overview */}
          <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
        </Routes>
      </main>
    </div>
  );
}
