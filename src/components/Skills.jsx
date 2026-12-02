import Section, { Reveal } from './Section.jsx';
import Icon from './Icon.jsx';

const ORDER = ['Frontend', 'Tools', 'Other', 'Soft Skills'];
const ICONS = { Frontend: 'code', Tools: 'tools', Other: 'cube', 'Soft Skills': 'users' };

export default function Skills({ skills }) {
  const groups = skills.reduce((acc, s) => ((acc[s.category] ??= []).push(s), acc), {});
  const names = Object.keys(groups).sort((a, b) => (ORDER.indexOf(a) + 1 || 99) - (ORDER.indexOf(b) + 1 || 99));
  return (
    <Section id="skills" title={['My', 'Skills']} tone="beige">
      <Reveal className="skill-grid">
        {names.map((category, g) => (
          <div key={category} className="skill-card item" style={{ '--i': g }}>
            <span className="ico"><Icon name={ICONS[category] || 'cube'} size={22} /></span>
            <h3>{category}</h3>
            <ul>{groups[category].map((s) => <li key={s.id} title={s.description || undefined}>{s.name}</li>)}</ul>
          </div>
        ))}
      </Reveal>
    </Section>
  );
}
