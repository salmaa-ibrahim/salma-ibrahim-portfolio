// import Icon from './Icon.jsx';
// import { Reveal } from './Section.jsx';

// // Edit these three highlights here (or ask for them to become admin-managed).
// const HIGHLIGHTS = [
//   ['code', 'React.js & Modern Front-End Development'],
//   ['laptop', 'Responsive Websites & User-Focused Interfaces'],
//   ['rocket', 'Real Client Projects & Production Experience'],
// ];

// export default function About({ profile }) {
//   const title = (profile.job_title || '').split('|')[0].trim();
//   const first = (profile.full_name || '').split(' ')[0];
//   return (
//     <section id="about" className="section tone-cream about" aria-labelledby="about-h">
//       <div className="wrap about-in">
//         <Reveal className="about-copy">
//           <span className="about-rule" aria-hidden="true" />
//           <h2 id="about-h"><i>Meet</i> {first}</h2>
//           <p className="about-title">{title}</p>
//           {profile.bio && <p className="about-bio">{profile.bio}</p>}
//           <a className="btn" href="#skills">See my skills <Icon name="arrow" size={16} /></a>
//         </Reveal>
//         <Reveal className="about-list" as="ol">
//           {HIGHLIGHTS.map(([icon, text], i) => (
//             <li key={text} className="item" style={{ '--i': i }}>
//               <b>{String(i + 1).padStart(2, '0')}</b>
//               <span className="ico"><Icon name={icon} size={22} /></span>
//               <span>{text}</span>
//             </li>
//           ))}
//         </Reveal>
//       </div>
//     </section>
//   );
// }




import Icon from './Icon.jsx';
import { Reveal } from './Section.jsx';

// The three highlight texts come from the database (profile.about_highlights). Icons are chosen by position.
const HIGHLIGHT_ICONS = ['code', 'laptop', 'rocket'];

export default function About({ profile }) {
  const jobTitle = (profile.job_title || '').split('|')[0].trim();
  const firstName = (profile.full_name || '').split(' ')[0];
  const highlights = profile.about_highlights || [];

  return (
    <section id="about" className="section tone-cream about" aria-labelledby="about-h">
      <div className="wrap about-in">
        <Reveal className="about-copy">
          <span className="about-rule" aria-hidden="true" />
          <h2 id="about-h"><i>Meet</i> {firstName}</h2>
          <p className="about-title">{jobTitle}</p>
          {profile.bio && <p className="about-bio">{profile.bio}</p>}
          <a className="btn" href="#skills">See my skills <Icon name="arrow" size={16} /></a>
        </Reveal>
        {highlights.length > 0 && (
          <Reveal className="about-list" as="ol">
            {highlights.map((text, index) => (
              <li key={text} className="item" style={{ '--i': index }}>
                <b>{String(index + 1).padStart(2, '0')}</b>
                <span className="ico"><Icon name={HIGHLIGHT_ICONS[index % HIGHLIGHT_ICONS.length]} size={22} /></span>
                <span>{text}</span>
              </li>
            ))}
          </Reveal>
        )}
      </div>
    </section>
  );
}
