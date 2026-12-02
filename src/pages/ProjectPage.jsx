import { useEffect, useState } from 'react';
import { Link, useOutletContext, useParams } from 'react-router-dom';
import { api } from '../services/api.js';
import { ErrorState, Loading } from '../components/Section.jsx';
import { ProjectImage } from '../components/Projects.jsx';

export default function ProjectPage() {
  const { slug } = useParams();
  const { portfolio } = useOutletContext();
  const profile = portfolio?.profile;
  const [state, setState] = useState({ status: 'loading' });

  useEffect(() => {
    let live = true;
    setState({ status: 'loading' });
    window.scrollTo(0, 0);
    api(`/projects/${encodeURIComponent(slug)}`).then(
      (p) => live && setState({ status: 'ok', p }),
      (e) => live && setState({ status: e.status === 404 ? 'missing' : 'error', error: e.message }),
    );
    return () => { live = false; };
  }, [slug]);

  // The tab title uses the name from the profile, so it follows what you set in the dashboard.
  useEffect(() => {
    if (state.status === 'ok') document.title = `${state.p.name} — ${profile?.full_name || 'Salma Ibrahim'}`;
  }, [state, profile?.full_name]);

  if (state.status === 'loading') return <Loading />;
  if (state.status === 'error') return <ErrorState message={state.error} />;
  if (state.status === 'missing') return <div className="wrap state"><p>This project does not exist.</p><Link to="/#projects">Back to projects</Link></div>;

  const { p } = state;
  const blocks = [['The challenge', p.challenge], ['My approach', p.approach], ['Outcome', p.outcome]].filter(([, v]) => v);
  return (
    <article className="wrap case">
      <Link to="/#projects" className="back">Back to projects</Link>
      <header>
        {p.client_project && <p className="badge">Real client project</p>}
        <h1>{p.name}</h1>
        <p className="lead">{p.category}</p>
        <p className="links">
          {p.live_url && <a className="project-btn" href={p.live_url} target="_blank" rel="noopener noreferrer">Live website</a>}
          {p.github_url && <a className="project-btn" href={p.github_url} target="_blank" rel="noopener noreferrer">GitHub repository</a>}
        </p>
      </header>
      <ProjectImage project={p} className="case-hero" />
      <div className="case-grid">
        <aside>
          {p.role && <><h2>My role</h2><p>{p.role}</p></>}
          {p.technologies.length > 0 && <><h2>Technologies</h2><p>{p.technologies.join(', ')}</p></>}
        </aside>
        <div>
          {p.full_description && <><h2>Overview</h2><p className="prose">{p.full_description}</p></>}
          {blocks.map(([t, v]) => (<div key={t}><h2>{t}</h2><p className="prose">{v}</p></div>))}
          {p.features.length > 0 && <><h2>Key features</h2><ul className="features">{p.features.map((f) => <li key={f}>{f}</li>)}</ul></>}
        </div>
      </div>
      {p.images.length > 0 && (
        <div className="gallery">
          {p.images.map((i) => (<figure key={i.id}><img src={i.url} alt={i.alt || `${p.name} screenshot`} loading="lazy" decoding="async" />{i.caption && <figcaption>{i.caption}</figcaption>}</figure>))}
        </div>
      )}
    </article>
  );
}
