import { useRef, useState } from 'react';
import Section, { Reveal } from './Section.jsx';
import Icon from './Icon.jsx';

export default function Certificates({ certifications }) {
  const dialog = useRef(null);
  const [open, setOpen] = useState(null);
  const show = (c) => { setOpen(c); dialog.current?.showModal(); };

  return (
    <Section id="certifications" title={['Certificates', '& Courses']}>
      <Reveal className="cert-grid" as="ul">
        {certifications.map((c, i) => (
          <li key={c.id} className="item" style={{ '--i': i }}>
            <button className="cert" onClick={() => show(c)} aria-label={`View certificate: ${c.title}`}>
              {c.image_url && <span className="cert-thumb"><img src={c.image_url} alt="" width="480" height="340" loading="lazy" decoding="async" /></span>}
              <span className="cert-title">{c.title}</span>
              <span className="cert-meta">{[c.organization, c.issued_date].filter(Boolean).join(' · ')}</span>
            </button>
          </li>
        ))}
      </Reveal>
      <dialog ref={dialog} className="modal" onClose={() => setOpen(null)} onClick={(e) => e.target === dialog.current && dialog.current.close()}>
        {open && (
          <>
            <button className="close" onClick={() => dialog.current.close()} aria-label="Close">Close</button>
            <h3>{open.title}</h3>
            <p className="meta">{[open.organization, open.issued_date].filter(Boolean).join(' · ')}</p>
            {open.image_url && <img src={open.image_url} alt={open.image_alt || open.title} />}
            {open.certificate_url && <p><a href={open.certificate_url} target="_blank" rel="noopener noreferrer">Verify certificate <Icon name="external" size={14} /></a></p>}
          </>
        )}
      </dialog>
    </Section>
  );
}
