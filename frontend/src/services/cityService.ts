import api from '@/api';

export interface City {
  id: string;
  name: string;
}

export const cityService = {
  getCities: async (): Promise<City[]> => {
    const { data } = await api.get<City[]>('/cities');
    return data;
  },
};
