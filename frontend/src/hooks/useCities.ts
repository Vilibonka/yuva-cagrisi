import { useState, useEffect } from 'react';
import { cityService, City } from '@/services/cityService';

export function useCities() {
  const [cities, setCities] = useState<City[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    
    cityService.getCities()
      .then((data) => {
        if (active) {
          setCities(data);
        }
      })
      .catch((err) => {
        if (active) {
          setError('Şehir listesi yüklenemedi.');
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return { cities, loading, error };
}
