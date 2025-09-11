import type { User, Product, ApiResponse } from '@/types';
import type {
  LoginCredentials,
  RegisterData,
  AuthResponse,
  AuthUser,
} from '@/types/auth.type';

class ApiError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

// Get auth token from localStorage
const getAuthToken = (): string | null => {
  return localStorage.getItem('auth_token');
};

// Set auth token in localStorage
const setAuthToken = (token: string): void => {
  localStorage.setItem('auth_token', token);
};

// Remove auth token from localStorage
const removeAuthToken = (): void => {
  localStorage.removeItem('auth_token');
};

async function fetchApi<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getAuthToken();

  const defaultHeaders: HeadersInit = {
    'Content-Type': 'application/json',
  };

  if (token) {
    defaultHeaders.Authorization = `Bearer ${token}`;
  }

  const config: RequestInit = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  };

  const response = await fetch(
    `${import.meta.env.VITE_API_URL}${endpoint}`,
    config
  );

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new ApiError(
      errorData.message || `HTTP ${response.status}: ${response.statusText}`,
      response.status
    );
  }

  return response.json();
}

// Auth API
export const authApi = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const response = await fetchApi<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });

    if (response.success && response.data.token) {
      setAuthToken(response.data.token);
    }

    return response;
  },

  register: async (data: RegisterData): Promise<AuthResponse> => {
    const response = await fetchApi<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });

    if (response.success && response.data.token) {
      setAuthToken(response.data.token);
    }

    return response;
  },

  logout: async (): Promise<void> => {
    try {
      await fetchApi('/auth/logout', {
        method: 'POST',
      });
    } finally {
      removeAuthToken();
    }
  },

  getCurrentUser: async (): Promise<AuthUser> => {
    const response = await fetchApi<ApiResponse<AuthUser>>('/auth/me');
    return response.data!;
  },
};

// User API
export const userApi = {
  getAll: async (params?: {
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }): Promise<{ users: User[]; pagination: any }> => {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.sortBy) queryParams.append('sortBy', params.sortBy);
    if (params?.sortOrder) queryParams.append('sortOrder', params.sortOrder);

    const response = await fetchApi<ApiResponse<User[]> & { pagination: any }>(
      `/users?${queryParams.toString()}`
    );
    return {
      users: response.data!,
      pagination: response.pagination,
    };
  },

  getById: async (id: string): Promise<User> => {
    const response = await fetchApi<ApiResponse<User>>(`/users/${id}`);
    return response.data!;
  },

  create: async (
    userData: Omit<User, 'id' | 'created_at' | 'updated_at'>
  ): Promise<User> => {
    const response = await fetchApi<ApiResponse<User>>('/users', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
    return response.data!;
  },

  update: async (id: string, userData: Partial<User>): Promise<User> => {
    const response = await fetchApi<ApiResponse<User>>(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
    return response.data!;
  },

  delete: async (id: string): Promise<void> => {
    await fetchApi(`/users/${id}`, {
      method: 'DELETE',
    });
  },

  updatePassword: async (
    id: string,
    passwords: {
      current_password: string;
      new_password: string;
    }
  ): Promise<void> => {
    await fetchApi(`/users/${id}/password`, {
      method: 'PUT',
      body: JSON.stringify(passwords),
    });
  },
};

// Group API
export const groupApi = {
  getAll: async (): Promise<any[]> => {
    const response = await fetchApi<ApiResponse<any[]>>('/groups');
    return response.data!;
  },

  getById: async (id: string): Promise<any> => {
    const response = await fetchApi<ApiResponse<any>>(`/groups/${id}`);
    return response.data!;
  },

  create: async (groupData: {
    name: string;
    manager_id: string;
  }): Promise<any> => {
    const response = await fetchApi<ApiResponse<any>>('/groups', {
      method: 'POST',
      body: JSON.stringify(groupData),
    });
    return response.data!;
  },

  update: async (
    id: string,
    groupData: Partial<{ name: string; manager_id: string }>
  ): Promise<any> => {
    const response = await fetchApi<ApiResponse<any>>(`/groups/${id}`, {
      method: 'PUT',
      body: JSON.stringify(groupData),
    });
    return response.data!;
  },

  delete: async (id: string): Promise<void> => {
    await fetchApi(`/groups/${id}`, {
      method: 'DELETE',
    });
  },

  getTeams: async (id: string): Promise<any> => {
    const response = await fetchApi<ApiResponse<any>>(`/groups/${id}/teams`);
    return response.data!;
  },
};

// Team API
export const teamApi = {
  getAll: async (): Promise<any[]> => {
    const response = await fetchApi<ApiResponse<any[]>>('/teams');
    return response.data!;
  },

  getById: async (id: string): Promise<any> => {
    const response = await fetchApi<ApiResponse<any>>(`/teams/${id}`);
    return response.data!;
  },

  create: async (teamData: {
    name: string;
    group_id: string;
    supervisor_id: string;
  }): Promise<any> => {
    const response = await fetchApi<ApiResponse<any>>('/teams', {
      method: 'POST',
      body: JSON.stringify(teamData),
    });
    return response.data!;
  },

  update: async (
    id: string,
    teamData: Partial<{
      name: string;
      group_id: string;
      supervisor_id: string;
    }>
  ): Promise<any> => {
    const response = await fetchApi<ApiResponse<any>>(`/teams/${id}`, {
      method: 'PUT',
      body: JSON.stringify(teamData),
    });
    return response.data!;
  },

  delete: async (id: string): Promise<void> => {
    await fetchApi(`/teams/${id}`, {
      method: 'DELETE',
    });
  },

  getMembers: async (id: string): Promise<any> => {
    const response = await fetchApi<ApiResponse<any>>(`/teams/${id}/members`);
    return response.data!;
  },
};

// Product API (keeping for compatibility)
export const productApi = {
  getAll: async (): Promise<Product[]> => {
    const response = await fetchApi<ApiResponse<Product[]>>('/products');
    return response.data!;
  },

  getById: async (id: number): Promise<Product> => {
    const response = await fetchApi<ApiResponse<Product>>(`/products/${id}`);
    return response.data!;
  },
};

// Export utilities
export { getAuthToken, setAuthToken, removeAuthToken, ApiError };
