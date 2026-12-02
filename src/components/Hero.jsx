// import Icon from './Icon.jsx';

// export default function Hero({ profile, resume }) {
//   const { full_name, job_title, hero_text, photo_url, photo_alt, github_url, linkedin_url } = profile;
//   const title = (job_title || '').split('|')[0].trim();
//   return (
//     <section id="home" className="hero">
//       <div className="wrap hero-in">
//         <div className="hero-panel">
//           <h1 className="rise" style={{ '--d': '0ms' }}>{full_name}</h1>
//           <p className="hero-role rise" style={{ '--d': '90ms' }}>{title}</p>
//           {hero_text && <p className="hero-lead rise" style={{ '--d': '170ms' }}>{hero_text}</p>}
//           <div className="hero-actions rise" style={{ '--d': '250ms' }}>
//             <a className="btn light" href="#projects">Explore My Work <Icon name="arrow" size={16} /></a>
//             {resume ? (
//               <a className="btn outline-light" href="/api/resume/download" download>Look at My CV <Icon name="file" size={16} /></a>
//             ) : (
//               <span className="btn outline-light is-disabled" role="link" aria-disabled="true" title="The CV has not been uploaded yet (Admin → Resume)">Look at My CV <Icon name="file" size={16} /></span>
//             )}
//           </div>
//           <div className="hero-social rise" style={{ '--d': '320ms' }}>
//             {github_url && <a href={github_url} target="_blank" rel="noopener noreferrer" aria-label="GitHub"><Icon name="github" size={18} /></a>}
//             {linkedin_url && <a href={linkedin_url} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><Icon name="linkedin" size={18} /></a>}
//           </div>
//         </div>
//         {photo_url && (
//           <figure className="hero-photo rise" style={{ '--d': '140ms' }}>
//             <img src={photo_url} alt={photo_alt || full_name} width="600" height="750" fetchpriority="high" />
//           </figure>
//         )}
//       </div>
//     </section>
//   );
// }


import Icon from './Icon.jsx';

export default function Hero({ profile, resume }) {
  const { full_name, job_title, hero_text, photo_url, photo_alt, github_url, linkedin_url } = profile;
  const title = (job_title || '').split('|')[0].trim();
  return (
    <section id="home" className="hero">
      <div className="wrap hero-in">
        <div className="hero-panel">
          <h1 className="rise" style={{ '--d': '0ms' }}>{full_name}</h1>
          <p className="hero-role rise" style={{ '--d': '90ms' }}>{title}</p>
          {hero_text && <p className="hero-lead rise" style={{ '--d': '170ms' }}>{hero_text}</p>}
          <div className="hero-actions rise" style={{ '--d': '250ms' }}>
            <a className="btn light" href="#projects">Explore My Work <Icon name="arrow" size={16} /></a>
            {resume ? (
              <a className="btn outline-light" href="/api/resume/download" download>Look at My CV <Icon name="file" size={16} /></a>
            ) : (
              <span className="btn outline-light is-disabled" role="link" aria-disabled="true" title="The CV has not been uploaded yet (Admin → Resume)">Look at My CV <Icon name="file" size={16} /></span>
            )}
          </div>
          <div className="hero-social rise" style={{ '--d': '320ms' }}>
            {github_url && <a href={github_url} target="_blank" rel="noopener noreferrer" aria-label="GitHub"><Icon name="github" size={18} /><span className="social-label">GitHub</span></a>}
            {linkedin_url && <a href={linkedin_url} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><Icon name="linkedin" size={18} /><span className="social-label">LinkedIn</span></a>}
          </div>
        </div>
        {photo_url && (
          <figure className="hero-photo rise" style={{ '--d': '140ms' }}>
            <img src={photo_url} alt={photo_alt || full_name} width="600" height="750" fetchpriority="high" />
          </figure>
        )}
      </div>
    </section>
  );
}
