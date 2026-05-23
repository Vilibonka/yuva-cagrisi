import api from '@/api';

export interface PetPost {
  id: string;
  title: string;
  description: string;
  postType: 'FOUND_STRAY' | 'REHOME_OWNED_PET' | 'TEMP_HOME_NEEDED';
  city: string;
  isUrgent: boolean;
  status: 'ACTIVE' | 'PENDING' | 'ADOPTED' | 'CLOSED' | 'DRAFT';
  viewCount?: number;
  createdAt: string;
  pet?: {
    id?: string;
    name?: string;
    species: string;
    breed?: string;
    gender?: string;
    size?: string;
    estimatedAgeMonths?: number;
    healthSummary?: string;
  };
  images?: Array<{ id?: string; imageUrl: string; isPrimary: boolean }>;
  owner?: { id?: string; fullName: string; email: string; profileImageUrl?: string };
  adoptionRequests?: Array<{ id: string; status: string }>;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    hasNextPage: boolean;
    page: number;
    limit: number;
    total?: number;
  };
}

export const petPostService = {
  getPosts: async (params?: Record<string, string | number>): Promise<PaginatedResponse<PetPost>> => {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== '') {
          searchParams.append(key, val.toString());
        }
      });
    }
    const { data } = await api.get<PaginatedResponse<PetPost>>(`/pet-posts?${searchParams.toString()}`);
    return data;
  },

  getPostById: async (id: string, viewerId?: string): Promise<PetPost> => {
    const url = viewerId ? `/pet-posts/${id}?viewerId=${viewerId}` : `/pet-posts/${id}`;
    const { data } = await api.get<PetPost>(url);
    return data;
  },

  getMyPosts: async (): Promise<PetPost[]> => {
    const { data } = await api.get<PetPost[]>('/pet-posts/my');
    return data;
  },

  createPost: async (formData: FormData): Promise<PetPost> => {
    const { data } = await api.post<PetPost>('/pet-posts', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  updatePost: async (id: string, formData: FormData): Promise<PetPost> => {
    const { data } = await api.patch<PetPost>(`/pet-posts/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  deletePost: async (id: string): Promise<void> => {
    await api.delete(`/pet-posts/${id}`);
  },
};
