import api from '@/api';

export interface AdminUser {
  id: string;
  fullName: string;
  email: string;
  isActive: boolean;
  role: string;
  createdAt: string;
}

export interface AdminPost {
  id: string;
  title: string;
  status: string;
  createdAt: string;
  pet: { name: string; species: string };
  owner: { fullName: string; email: string };
  city: { name: string };
}

export interface AdminReport {
  id: string;
  reason: string;
  description?: string;
  status: 'OPEN' | 'REVIEWED' | 'DISMISSED' | 'REMOVED';
  createdAt: string;
  post?: { id: string; title: string; status: string };
  reportedBy?: { id: string; fullName: string };
}

export interface CreateUserData {
  fullName: string;
  email: string;
  password?: string;
  role: string;
}

export const adminService = {
  getUsers: async (q?: string): Promise<AdminUser[]> => {
    const { data } = await api.get<AdminUser[]>('/admin/users', { params: q ? { q } : undefined });
    return data;
  },

  getPosts: async (q?: string): Promise<AdminPost[]> => {
    const { data } = await api.get<AdminPost[]>('/admin/posts', { params: q ? { q } : undefined });
    return data;
  },

  getReports: async (): Promise<AdminReport[]> => {
    const { data } = await api.get<AdminReport[]>('/admin/reports');
    return data;
  },

  createUser: async (userData: CreateUserData): Promise<AdminUser> => {
    const { data } = await api.post<AdminUser>('/admin/users', userData);
    return data;
  },

  toggleUserFreeze: async (userId: string): Promise<void> => {
    await api.patch(`/admin/users/${userId}/freeze`);
  },

  changeUserRole: async (userId: string, role: string): Promise<void> => {
    await api.patch(`/admin/users/${userId}/role`, { role });
  },

  dismissReport: async (reportId: string): Promise<void> => {
    await api.patch(`/admin/reports/${reportId}/dismiss`);
  },

  removePostByReport: async (reportId: string): Promise<void> => {
    await api.patch(`/admin/reports/${reportId}/remove-post`);
  },

  deletePostDirectly: async (postId: string): Promise<void> => {
    await api.delete(`/admin/posts/${postId}`);
  },
};
