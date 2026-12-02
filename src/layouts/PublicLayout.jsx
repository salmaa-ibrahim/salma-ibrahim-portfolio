// import { Outlet } from 'react-router-dom';
// import Navbar from '../components/Navbar.jsx';
// import Footer from '../components/Footer.jsx';
// import { usePortfolio } from '../hooks/usePortfolio.js';

// export default function PublicLayout() {
//   const { data } = usePortfolio();
//   return (
//     <>
//       <a className="skip" href="#main">Skip to content</a>
//       <Navbar resume={data?.resume} />
//       <main id="main"><Outlet context={{ portfolio: data }} /></main>
//       <Footer profile={data?.profile} resume={data?.resume} />
//     </>
//   );
// }



import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import { usePortfolio } from '../hooks/usePortfolio.js';

// The layout loads the content once and shares it with the page through the Outlet.
export default function PublicLayout() {
  const { portfolio, error } = usePortfolio();
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Navbar resume={portfolio?.resume} profile={portfolio?.profile} />
      <main id="main"><Outlet context={{ portfolio, error }} /></main>
      <Footer profile={portfolio?.profile} resume={portfolio?.resume} />
    </>
  );
}
