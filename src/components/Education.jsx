import Section, { Reveal } from './Section.jsx';
import Icon from './Icon.jsx';

export default function Education({ education }) {
  return (
    <Section id="education" title={['My', 'Education']} tone="beige">
      <Reveal className="edu-list" as="ul">
        {education.map((e, i) => (
          <li key={e.id} className="edu item" style={{ '--i': i }}>
            <span className="ico"><Icon name="graduation" size={24} /></span>
            <div>
              <h3>{e.institution}</h3>
              <p className="edu-degree">{[e.degree, e.field].filter(Boolean).join(' in ')}</p>
              <p className="meta">{e.start_date && `${e.start_date} – ${e.end_date || 'Present'}`}{e.grade && ` · ${e.grade}`}</p>
              {e.description && <p className="meta">{e.description}</p>}
            </div>
          </li>
        ))}
      </Reveal>
    </Section>
  );
}
