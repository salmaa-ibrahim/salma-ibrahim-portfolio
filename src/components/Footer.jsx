import Icon from './Icon.jsx';
import { waLink } from './Contact.jsx';

export default function Footer({ profile }) {
  return (
    <footer className="foot">
      <div className="wrap foot-in">
        <span>© {new Date().getFullYear()} {profile?.full_name || 'Salma Ibrahim'}. All rights reserved.</span>
        <div className="foot-social">
          {profile?.linkedin_url && <a href={profile.linkedin_url} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><Icon name="linkedin" size={22} /></a>}
          {profile?.github_url && <a href={profile.github_url} target="_blank" rel="noopener noreferrer" aria-label="GitHub"><Icon name="github" size={22} /></a>}
          {profile?.whatsapp && <a href={waLink(profile.whatsapp)} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp"><Icon name="whatsapp" size={22} /></a>}
        </div>
      </div>
    </footer>
  );
}
