// import { useEffect } from 'react';
// import { useLocation } from 'react-router-dom';
// import { usePortfolio } from '../hooks/usePortfolio.js';
// import { ErrorState, Loading } from '../components/Section.jsx';
// import Hero from '../components/Hero.jsx';
// import About from '../components/About.jsx';
// import Skills from '../components/Skills.jsx';
// import Experience from '../components/Experience.jsx';
// import Projects from '../components/Projects.jsx';
// import Education from '../components/Education.jsx';
// import Certificates from '../components/Certificates.jsx';
// import Contact from '../components/Contact.jsx';

// export default function Home() {
//   const state = usePortfolio();
//   const { hash } = useLocation();
//   const ready = state.status === 'ok';

//   useEffect(() => {
//     if (ready && hash) document.getElementById(hash.slice(1))?.scrollIntoView();
//   }, [ready, hash]);

//   useEffect(() => {
//     if (ready && state.data.settings.site_title) document.title = state.data.settings.site_title;
//   }, [ready, state.data]);

//   if (state.status === 'loading') return <Loading />;
//   if (state.status === 'error') return <ErrorState message={state.error} />;

//   const { profile, skills, experiences, education, certifications, projects, settings, resume } = state.data;
//   if (!profile) return <ErrorState message="No profile has been set up yet." />;
//   return (
//     <>
//       <Hero profile={profile} resume={resume} />
//       <About profile={profile} />
//       {skills.length > 0 && <Skills skills={skills} />}
//       {experiences.length > 0 && <Experience experiences={experiences} />}
//       {education.length > 0 && <Education education={education} />}
//       {certifications.length > 0 && <Certificates certifications={certifications} />}
//       {projects.length > 0 && <Projects projects={projects} />}
//       <Contact profile={profile} settings={settings} />
//     </>
//   );
// }



import { useEffect } from 'react';
import { useLocation, useOutletContext } from 'react-router-dom';
import { ErrorState, Loading } from '../components/Section.jsx';
import Hero from '../components/Hero.jsx';
import About from '../components/About.jsx';
import Skills from '../components/Skills.jsx';
import Experience from '../components/Experience.jsx';
import Projects from '../components/Projects.jsx';
import Education from '../components/Education.jsx';
import Certificates from '../components/Certificates.jsx';
import Contact from '../components/Contact.jsx';

export default function Home() {
  const { portfolio, error } = useOutletContext();
  const { hash } = useLocation();

  // When the page is opened with a link like /#about, scroll to that section once the content is ready.
  useEffect(() => {
    if (portfolio && hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [portfolio, hash]);

  useEffect(() => {
    if (portfolio?.settings.site_title) document.title = portfolio.settings.site_title;
  }, [portfolio]);

  if (error) return <ErrorState message={error} />;
  if (!portfolio) return <Loading />;

  const { profile, skills, experiences, education, certifications, projects, settings, resume } = portfolio;
  if (!profile) return <ErrorState message="No profile has been set up yet." />;
  return (
    <>
      <Hero profile={profile} resume={resume} />
      <About profile={profile} />
      {skills.length > 0 && <Skills skills={skills} />}
      {experiences.length > 0 && <Experience experiences={experiences} />}
      {education.length > 0 && <Education education={education} />}
      {certifications.length > 0 && <Certificates certifications={certifications} />}
      {projects.length > 0 && <Projects projects={projects} />}
      <Contact profile={profile} settings={settings} />
    </>
  );
}
