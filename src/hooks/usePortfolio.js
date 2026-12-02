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
