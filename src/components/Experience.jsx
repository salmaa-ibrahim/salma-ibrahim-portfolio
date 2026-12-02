import Section, { Reveal } from './Section.jsx';
import Icon from './Icon.jsx';

export default function Experience({ experiences }) {
  return (
    <Section id="experience" title={['My', 'Experience']}>
      <div className="exp-list">
        {experiences.map((e) => (
          <Reveal key={e.id} className="exp">
            <header className="exp-head">
              <span className="ico"><Icon name="briefcase" size={22} /></span>
              <div>
                <h3>{e.position}</h3>
                <p className="meta">{e.company}{e.start_date && `, ${e.start_date} – ${e.is_current ? 'Present' : e.end_date || ''}`}</p>
              </div>
            </header>
            {e.description && <p className="exp-desc">{e.description}</p>}
            {e.highlights.length > 0 && (
              <ol className="milestones">
                {e.highlights.slice(0, 3).map((h, i) => (
                  <li key={h} className="item" style={{ '--i': i }}>
                    <span className="dot" aria-hidden="true" />
                    <b>{String(i + 1).padStart(2, '0')}</b>
                    <p>{h}</p>
                  </li>
                ))}
              </ol>
            )}
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
