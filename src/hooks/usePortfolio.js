// import { useEffect, useState } from 'react';
// import { api } from '../services/api.js';

// // One shared request for the whole public site; Home and the layout reuse it.
// let request;
// const load = () => (request ??= api('/portfolio').catch((e) => { request = undefined; throw e; }));

// export function usePortfolio() {
//   const [state, setState] = useState({ status: 'loading' });
//   useEffect(() => {
//     let live = true;
//     load().then((data) => live && setState({ status: 'ok', data }), (e) => live && setState({ status: 'error', error: e.message }));
//     return () => { live = false; };
//   }, []);
//   return state;
// }



import { useEffect, useState } from 'react';
import { api } from '../services/api.js';

// Loads all public portfolio content once from the API (which reads it from the Neon database).
export function usePortfolio() {
  const [portfolio, setPortfolio] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/portfolio')
      .then(setPortfolio)
      .catch((err) => setError(err.message));
  }, []);

  return { portfolio, error };
}
