import Icon from './Icon.jsx';
import { Reveal } from './Section.jsx';

export const waLink = (n) => {
  const d = n.replace(/\D/g, '');
  return `https://wa.me/${d.startsWith('0') ? `20${d.slice(1)}` : d}`;
};

export default function Contact({ profile, settings }) {
  const rows = [
    profile.location && ['pin', 'Location', profile.location],
    profile.phone && ['phone', 'Mobile', profile.phone, `tel:${profile.phone.replace(/[^\d+]/g, '')}`],
    profile.whatsapp && ['whatsapp', 'WhatsApp', profile.whatsapp, waLink(profile.whatsapp)],
    profile.email && ['mail', 'Email', profile.email.replace('@', '@\u200b'), `mailto:${profile.email}`],
    profile.linkedin_url && ['linkedin', 'LinkedIn', 'Salma Ibrahim', profile.linkedin_url],
    profile.github_url && ['github', 'GitHub', 'salmaa-ibrahim', profile.github_url],
  ].filter(Boolean);
  return (
    <section id="contact" className="section tone-cream" aria-labelledby="contact-h">
      <div className="wrap">
        <Reveal className="connect">
          <div className="connect-intro">
            <h2 id="contact-h"><i>Let’s</i> Connect</h2>
            <p>{settings.contact_cta || 'Have a project in mind? Let’s talk!'}</p>
          </div>
          <ul className="connect-list">
            {rows.map(([icon, label, text, href], i) => {
              const external = href && !/^(mailto|tel):/.test(href);
              const body = (<><span className="ico"><Icon name={icon} size={20} /></span><span className="c-label">{label}</span><span className="c-text">{text}</span></>);
              return (
                <li key={label} className="item" style={{ '--i': i }}>
                  {href ? <a href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{body}</a> : <div className="static">{body}</div>}
                </li>
              );
            })}
          </ul>
          {profile.email && <a className="connect-go" href={`mailto:${profile.email}`} aria-label="Send me an email"><Icon name="arrow" size={28} /></a>}
        </Reveal>
      </div>
    </section>
  );
}
