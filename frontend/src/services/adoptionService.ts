import api from '@/api';

export type RequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';

export interface StatusHistoryItem {
  id: number;
  oldStatus: RequestStatus | null;
  newStatus: RequestStatus;
  changedAt: string;
  note?: string | null;
  changedBy?: { fullName: string } | null;
}

export interface AdoptionRequest {
  id: string;
  postId: string;
  status: RequestStatus;
  message: string;
  housingType?: string;
  hasOtherPets: boolean;
  hasChildren: boolean;
  contactPhone?: string;
  experienceWithPets?: string;
  whyAdopt?: string;
  createdAt: string;
  reviewedAt?: string;
  post?: {
    id: string;
    title: string;
    city?: string | { name?: string | null } | null;
    images?: Array<{ imageUrl: string; isPrimary: boolean }>;
  };
  applicant?: {
    id?: string;
    fullName: string;
    email: string;
    contactPhone?: string;
  };
  statusHistory?: StatusHistoryItem[];
}

export interface SendRequestData {
  postId: string;
  message: string;
  housingType: string;
  hasOtherPets: boolean;
  hasChildren: boolean;
  experienceWithPets: string;
  whyAdopt: string;
  contactPhone: string;
}

export const adoptionService = {
  getMyRequests: async (params?: Record<string, string | number>): Promise<AdoptionRequest[]> => {
    const { data } = await api.get<AdoptionRequest[]>('/adoption-requests/my', { params });
    return data;
  },

  getPostRequests: async (postId: string | number): Promise<AdoptionRequest[]> => {
    const { data } = await api.get<AdoptionRequest[]>(`/pet-posts/${postId}/adoption-requests`);
    return data;
  },

  sendRequest: async (requestData: SendRequestData): Promise<AdoptionRequest> => {
    const { data } = await api.post<AdoptionRequest>('/adoption-requests', requestData);
    return data;
  },

  updateRequestStatus: async (
    requestId: string | number,
    status: RequestStatus,
    note?: string
  ): Promise<AdoptionRequest> => {
    const { data } = await api.patch<AdoptionRequest>(`/adoption-requests/${requestId}/status`, {
      status,
      note,
    });
    return data;
  },
};
