// import { Link } from 'react-router-dom';
// import Section, { Reveal } from './Section.jsx';
// import Icon from './Icon.jsx';

// export function ProjectImage({ project, className }) {
//   return project.main_image_url ? (
//     <img className={className} src={project.main_image_url} alt={project.main_image_alt || `${project.name} website screenshot`} width="1280" height="800" loading="lazy" decoding="async" />
//   ) : (
//     <div className={`${className} img-empty`} role="img" aria-label={`${project.name} (screenshot not added yet)`}><span>{project.name}</span></div>
//   );
// }

// export const hasCaseStudy = (p) => Boolean(p.full_description || p.challenge || p.approach || p.outcome || p.features?.length || p.images?.length);

// export default function Projects({ projects }) {
//   const featured = projects.filter((p) => p.is_featured);
//   const list = featured.length ? featured : projects;
//   return (
//     <Section id="projects" title={['My', 'Projects']} tone="beige">
//       <div className="showcases">
//         {list.map((p, i) => {
//           const study = hasCaseStudy(p);
//           return (
//             <article key={p.id} className={`showcase${i % 2 ? ' flip' : ''}`}>
//               <Reveal type="img" className="showcase-img">
//                 <ProjectImage project={p} className="shot" />
//               </Reveal>
//               <Reveal className="showcase-body">
//                 <p className="showcase-kicker"><b>{String(i + 1).padStart(2, '0')}</b><span>{p.client_project ? 'Client project' : p.category}</span></p>
//                 <h3>{p.name}</h3>
//                 {p.short_description && <p className="showcase-desc">{p.short_description}</p>}
//                 <p className="showcase-meta">{[p.role, p.client_project && p.category].filter(Boolean).join(' · ')}</p>
//                 {p.technologies.length > 0 && <ul className="showcase-tech">{p.technologies.slice(0, 7).map((t) => <li key={t}>{t}</li>)}</ul>}
//                 <div className="showcase-actions">
//                   {p.live_url && <a className="btn light" href={p.live_url} target="_blank" rel="noopener noreferrer">Live Demo <Icon name="arrow" size={16} /></a>}
//                   {p.github_url && <a className="btn outline-light" href={p.github_url} target="_blank" rel="noopener noreferrer"><Icon name="github" size={16} /> GitHub</a>}
//                   {study && <Link className="btn outline-light" to={`/projects/${p.slug}`}><Icon name="file" size={16} /> View Case Study</Link>}
//                 </div>
//               </Reveal>
//             </article>
//           );
//         })}
//       </div>
//     </Section>
//   );
// }





import { Link } from 'react-router-dom';
import Section, { Reveal } from './Section.jsx';
import Icon from './Icon.jsx';

export function ProjectImage({ project, className }) {
  return project.main_image_url ? (
    <img className={className} src={project.main_image_url} alt={project.main_image_alt || `${project.name} website screenshot`} width="1280" height="800" loading="lazy" decoding="async" />
  ) : (
    <div className={`${className} img-empty`} role="img" aria-label={`${project.name} (screenshot not added yet)`}><span>{project.name}</span></div>
  );
}

export const hasCaseStudy = (p) => Boolean(p.full_description || p.challenge || p.approach || p.outcome || p.features?.length || p.images?.length);

export default function Projects({ projects }) {
  const featured = projects.filter((p) => p.is_featured);
  const list = featured.length ? featured : projects;
  return (
    <Section id="projects" title={['My', 'Projects']} tone="beige">
      <div className="showcases">
        {list.map((p, i) => {
          // A case study is either an external link set in the dashboard, or the built-in page /projects/:slug.
          const study = hasCaseStudy(p);
          return (
            <article key={p.id} className={`showcase${i % 2 ? ' flip' : ''}`}>
              <Reveal type="img" className="showcase-img">
                <ProjectImage project={p} className="shot" />
              </Reveal>
              <Reveal className="showcase-body">
                <p className="showcase-kicker"><b>{String(i + 1).padStart(2, '0')}</b><span>{p.client_project ? 'Client project' : p.category}</span></p>
                <h3>{p.name}</h3>
                {p.short_description && <p className="showcase-desc">{p.short_description}</p>}
                <p className="showcase-meta">{[p.role, p.client_project && p.category].filter(Boolean).join(' · ')}</p>
                {p.technologies.length > 0 && <ul className="showcase-tech">{p.technologies.slice(0, 7).map((t) => <li key={t}>{t}</li>)}</ul>}
                <div className="showcase-actions">
                  {p.live_url && <a className="btn light" href={p.live_url} target="_blank" rel="noopener noreferrer">Live Demo <Icon name="arrow" size={16} /></a>}
                  {p.github_url && <a className="btn outline-light" href={p.github_url} target="_blank" rel="noopener noreferrer"><Icon name="github" size={16} /> GitHub</a>}
                  {p.case_study_url && <a className="btn outline-light" href={p.case_study_url} target="_blank" rel="noopener noreferrer"><Icon name="file" size={16} /> View Case Study</a>}
                  {!p.case_study_url && study && <Link className="btn outline-light" to={`/projects/${p.slug}`}><Icon name="file" size={16} /> View Case Study</Link>}
                </div>
              </Reveal>
            </article>
          );
        })}
      </div>
    </Section>
  );
}
