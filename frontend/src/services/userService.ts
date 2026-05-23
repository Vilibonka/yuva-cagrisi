import api from '@/api';
import { AuthUser } from '@/lib/auth';

export interface SavedPostSummary {
  id: string;
  postId: string;
  createdAt: string;
  post: {
    id: string;
    title: string;
    city?: string | { name?: string | null } | null;
    pet?: { species?: string };
    images?: Array<{ imageUrl: string; isPrimary?: boolean }>;
  };
}

export interface ToggleSaveResponse {
  saved: boolean;
}

export const userService = {
  updateProfile: async (profileData: Partial<AuthUser>): Promise<AuthUser> => {
    const { data } = await api.patch<AuthUser>('/users/me', profileData);
    return data;
  },

  updateAvatar: async (formData: FormData): Promise<AuthUser> => {
    const { data } = await api.patch<AuthUser>('/users/me/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  getSavedPosts: async (): Promise<SavedPostSummary[]> => {
    const { data } = await api.get<SavedPostSummary[]>('/users/me/saved-posts');
    return data;
  },

  toggleSavePost: async (postId: string): Promise<ToggleSaveResponse> => {
    const { data } = await api.post<ToggleSaveResponse>(`/users/me/saved-posts/${postId}`);
    return data;
  },
};
